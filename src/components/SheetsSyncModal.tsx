import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, FileSpreadsheet, LogOut, RefreshCw, Plus, 
  ExternalLink, Check, Loader2, ShieldCheck, Database, Info, 
  AlertTriangle, Calendar, Clock, Lock, Unlock, Settings, Power, CalendarCheck,
  Mail, MailCheck, Send
} from 'lucide-react';
import { 
  initAuth, googleSignIn, logout, listSpreadsheets, 
  createSpreadsheet, readSheetValues, appendBookingToSheet 
} from '../lib/sheetsService';
import {
  listCalendars,
  getBusySlotsFromCalendar,
  GoogleCalendar,
  BlockedSlot,
  ensureSaloonBookingsCalendar
} from '../lib/calendarService';
import { Booking } from '../types';
import { listSentBookingEmails, sendBookingEmail, GmailMessage } from '../lib/gmailService';

interface SheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SheetsSyncModal: React.FC<SheetsSyncModalProps> = ({ isOpen, onClose }) => {
  // Session / Auth States
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isIframe, setIsIframe] = useState(false);

  // Tab State: 'sheets' or 'calendar' or 'gmail'
  const [activeTab, setActiveTab] = useState<'sheets' | 'calendar' | 'gmail'>('sheets');

  // --- Google Sheets States ---
  const [spreadsheets, setSpreadsheets] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedSheetId, setSelectedSheetId] = useState('');
  const [selectedSheetName, setSelectedSheetName] = useState('');
  const [selectedSheetUrl, setSelectedSheetUrl] = useState('');
  const [newSheetTitle, setNewSheetTitle] = useState('Alex Saloon Appointments');
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [autoSync, setAutoSync] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({ current: 0, total: 0 });
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [localBookings, setLocalBookings] = useState<Booking[]>([]);

  // --- Google Calendar & Availability States ---
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState('primary');
  const [calendarAutoSync, setCalendarAutoSync] = useState(false);
  const [isLoadingCalendars, setIsLoadingCalendars] = useState(false);
  const [calendarMessage, setCalendarMessage] = useState<string | null>(null);
  const [calendarDate, setCalendarDate] = useState<string>(''); // YYYY-MM-DD, defaults to today
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [calendarBusySlots, setCalendarBusySlots] = useState<string[]>([]);
  const [isLoadingBusySlots, setIsLoadingBusySlots] = useState(false);

  // --- Gmail Notification States ---
  const [gmailAutoSend, setGmailAutoSend] = useState(true);
  const [sentEmails, setSentEmails] = useState<GmailMessage[]>([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [gmailMessage, setGmailMessage] = useState<string | null>(null);
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [isSendingTest, setIsSendingTest] = useState(false);

  const TIME_SLOTS = [
    "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", 
    "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", 
    "9:00 PM", "10:00 PM"
  ];

  // Initialize today's date for availability manager
  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    setCalendarDate(`${year}-${month}-${day}`);

    if (typeof window !== 'undefined') {
      setIsIframe(window.self !== window.top);
    }
  }, []);

  // Initial Auth & load config
  useEffect(() => {
    if (isOpen) {
      // 1. Initialize auth
      initAuth(
        (authenticatedUser, accessToken) => {
          setUser(authenticatedUser);
          setToken(accessToken);
          setNeedsAuth(false);
          loadUserSpreadsheets(accessToken);
          loadUserCalendars(accessToken);
        },
        () => {
          setUser(null);
          setToken(null);
          setNeedsAuth(true);
        }
      );

      // 2. Load cached spreadsheet & local bookings
      const cachedId = localStorage.getItem('alex_saloon_spreadsheet_id') || '';
      const cachedName = localStorage.getItem('alex_saloon_spreadsheet_name') || '';
      const cachedUrl = localStorage.getItem('alex_saloon_spreadsheet_url') || '';
      const cachedAutoSync = localStorage.getItem('alex_saloon_autosync') === 'true';

      setSelectedSheetId(cachedId);
      setSelectedSheetName(cachedName);
      setSelectedSheetUrl(cachedUrl);
      setAutoSync(cachedAutoSync);

      // 3. Load Calendar settings & manual blocks
      const cachedCalId = localStorage.getItem('alex_saloon_calendar_id') || 'primary';
      const cachedCalAutoSync = localStorage.getItem('alex_saloon_calendar_autosync') === 'true';
      const storedBlocks = localStorage.getItem('alex_saloon_blocked_slots');
      
      setSelectedCalendarId(cachedCalId);
      setCalendarAutoSync(cachedCalAutoSync);
      
      if (storedBlocks) {
        try {
          setBlockedSlots(JSON.parse(storedBlocks));
        } catch (e) {
          console.error("Failed to parse blocked slots", e);
        }
      }

      // 4. Load Gmail settings
      const cachedGmailAutoSend = localStorage.getItem('alex_saloon_gmail_autosend') !== 'false';
      setGmailAutoSend(cachedGmailAutoSend);

      loadLocalBookings();
    }
  }, [isOpen]);

  // Reload busy slots whenever calendarDate or selectedCalendarId changes, or when token becomes available
  useEffect(() => {
    if (token && selectedCalendarId && calendarDate) {
      loadCalendarBusySlots(token, selectedCalendarId, calendarDate);
    }
  }, [token, selectedCalendarId, calendarDate]);

  // Load Gmail sent emails on tab focus
  useEffect(() => {
    if (activeTab === 'gmail' && token) {
      loadSentEmailsList(token);
    }
  }, [activeTab, token]);

  const loadSentEmailsList = async (accessToken: string) => {
    setIsLoadingEmails(true);
    setGmailMessage(null);
    try {
      const list = await listSentBookingEmails(accessToken);
      setSentEmails(list);
    } catch (err: any) {
      console.error('Failed to load sent booking emails:', err);
      const is401 = err?.message?.includes('401') || err?.message?.includes('UNAUTHENTICATED') || err?.status === 401;
      if (is401) {
        handleLogout();
        setGmailMessage("Your Google session has expired or is invalid. Please sign in with Google again to re-authenticate.");
      } else {
        setGmailMessage(`Failed to load email log: ${err.message || err}`);
      }
    } finally {
      setIsLoadingEmails(false);
    }
  };

  const handleToggleGmailAutoSend = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setGmailAutoSend(checked);
    localStorage.setItem('alex_saloon_gmail_autosend', checked ? 'true' : 'false');
  };

  const handleSendTestEmail = async () => {
    if (!token) return;
    const emailToUse = testEmailAddress.trim() || user?.email || '';
    if (!emailToUse) {
      setGmailMessage('Please enter a valid email address to send a test message.');
      return;
    }
    
    setIsSendingTest(true);
    setGmailMessage(null);
    
    const testBooking: Booking = {
      id: 'test-booking',
      serviceId: 'cut-styling',
      serviceName: 'Royal Haircut & Sculpting (Test Run)',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-'),
      time: '2:00 PM',
      name: user?.displayName || 'Royal Patron',
      phone: '+1 (555) 019-9999',
      email: emailToUse,
      price: 150,
      duration: '45 mins',
      createdAt: new Date().toISOString()
    };
    
    try {
      const success = await sendBookingEmail(token, testBooking);
      if (success) {
        setGmailMessage(`Successfully sent a premium test booking confirmation email to ${emailToUse}!`);
        await loadSentEmailsList(token);
      } else {
        setGmailMessage('Failed to send the test email. Please ensure your token contains the necessary Gmail permissions.');
      }
    } catch (err: any) {
      console.error('Test email sending failure:', err);
      setGmailMessage(`Error sending test email: ${err.message || err}`);
    } finally {
      setIsSendingTest(false);
    }
  };

  const loadLocalBookings = () => {
    const stored = localStorage.getItem('alex_saloon_bookings');
    if (stored) {
      try {
        setLocalBookings(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse local bookings", e);
      }
    }
  };

  const loadUserSpreadsheets = async (accessToken: string) => {
    setIsLoadingSheets(true);
    try {
      const list = await listSpreadsheets(accessToken);
      setSpreadsheets(list);
    } catch (err: any) {
      console.error('Failed to load spreadsheets from Google Drive:', err);
      const is401 = err?.message?.includes('401') || err?.message?.includes('UNAUTHENTICATED') || err?.status === 401;
      if (is401) {
        handleLogout();
        setSyncMessage("Your Google session has expired or is invalid. Please sign in with Google again to re-authenticate.");
      } else if (err?.message?.includes('403') || err?.message?.includes('insufficient') || err?.message?.includes('Permission')) {
        setSyncMessage("API Warning: Insufficient authentication scopes. Please logout, then click 'Sign in with Google' again and check all scope boxes to allow Drive/Spreadsheets access.");
      } else {
        setSyncMessage(`Failed to load spreadsheets: ${err?.message || err}`);
      }
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const loadUserCalendars = async (accessToken: string) => {
    setIsLoadingCalendars(true);
    try {
      // Auto-ensure the "Saloon bookings" calendar exists or gets created
      const autoCalId = await ensureSaloonBookingsCalendar(accessToken);
      setSelectedCalendarId(autoCalId);
      
      const list = await listCalendars(accessToken);
      setCalendars(list);
    } catch (err: any) {
      console.error('Failed to load calendars:', err);
      const is401 = err?.message?.includes('401') || err?.message?.includes('UNAUTHENTICATED') || err?.status === 401;
      if (is401) {
        handleLogout();
        setCalendarMessage("Your Google session has expired or is invalid. Please sign in with Google again to re-authenticate.");
      } else if (err?.message?.includes('403') || err?.message?.includes('insufficient') || err?.message?.includes('Permission')) {
        setCalendarMessage("API Warning: Insufficient authentication scopes. Your Google Account is connected, but lacks Calendar permissions. Please click the 'Logout' button above, then sign in again and be sure to check the box for 'See, edit, share, and permanently delete all the calendars you can access using Google Calendar' to grant access.");
      } else {
        setCalendarMessage(`Failed to load calendars: ${err?.message || err}`);
      }
    } finally {
      setIsLoadingCalendars(false);
    }
  };

  const loadCalendarBusySlots = async (accessToken: string, calendarId: string, dateStr: string) => {
    setIsLoadingBusySlots(true);
    try {
      const busy = await getBusySlotsFromCalendar(accessToken, calendarId, dateStr, TIME_SLOTS);
      setCalendarBusySlots(busy);
    } catch (err: any) {
      console.error('Failed to load busy slots:', err);
      const is401 = err?.message?.includes('401') || err?.message?.includes('UNAUTHENTICATED') || err?.status === 401;
      if (is401) {
        handleLogout();
        setCalendarMessage("Your Google session has expired or is invalid. Please sign in with Google again to re-authenticate.");
      } else if (err?.message?.includes('403') || err?.message?.includes('insufficient') || err?.message?.includes('Permission')) {
        setCalendarMessage("API Warning: Insufficient authentication scopes. Please click 'Logout' above, then sign in again and grant Google Calendar permissions.");
      }
    } finally {
      setIsLoadingBusySlots(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setSyncMessage(null);
    setCalendarMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await Promise.all([
          loadUserSpreadsheets(result.accessToken),
          loadUserCalendars(result.accessToken)
        ]);
      }
    } catch (err: any) {
      console.error('Sign in failed:', err);
      if (err?.code === 'auth/popup-closed-by-user' || err?.message?.includes('popup-closed-by-user')) {
        setSyncMessage('The auth popup was closed before completion. Browser security blocks popups inside embedded preview frames. Please click the "Open in new tab" icon at the top-right of your preview panel to authenticate.');
      } else {
        setSyncMessage('Sign-in failed. Please verify popup blocker settings.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      setSpreadsheets([]);
      setCalendars([]);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // --- Spreadsheet Actions ---
  const handleSelectSpreadsheet = (id: string) => {
    if (!id) {
      setSelectedSheetId('');
      setSelectedSheetName('');
      setSelectedSheetUrl('');
      localStorage.removeItem('alex_saloon_spreadsheet_id');
      localStorage.removeItem('alex_saloon_spreadsheet_name');
      localStorage.removeItem('alex_saloon_spreadsheet_url');
      return;
    }

    const found = spreadsheets.find(s => s.id === id);
    if (found) {
      setSelectedSheetId(id);
      setSelectedSheetName(found.name);
      const url = `https://docs.google.com/spreadsheets/d/${id}/edit`;
      setSelectedSheetUrl(url);

      localStorage.setItem('alex_saloon_spreadsheet_id', id);
      localStorage.setItem('alex_saloon_spreadsheet_name', found.name);
      localStorage.setItem('alex_saloon_spreadsheet_url', url);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!token || !newSheetTitle.trim()) return;
    setIsCreatingSheet(true);
    setSyncMessage(null);
    try {
      const result = await createSpreadsheet(token, newSheetTitle.trim());
      setSelectedSheetId(result.id);
      setSelectedSheetName(newSheetTitle.trim());
      setSelectedSheetUrl(result.url);

      localStorage.setItem('alex_saloon_spreadsheet_id', result.id);
      localStorage.setItem('alex_saloon_spreadsheet_name', newSheetTitle.trim());
      localStorage.setItem('alex_saloon_spreadsheet_url', result.url);

      await loadUserSpreadsheets(token);
      setSyncMessage('Successfully created new Google Spreadsheet!');
    } catch (err) {
      console.error('Error creating new sheet:', err);
      setSyncMessage('Failed to create new spreadsheet.');
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleToggleAutoSync = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setAutoSync(checked);
    localStorage.setItem('alex_saloon_autosync', checked ? 'true' : 'false');
  };

  const handleSyncAllBookings = async () => {
    if (!token || !selectedSheetId) {
      setSyncMessage('Please connect your account and select a Spreadsheet first.');
      return;
    }

    if (localBookings.length === 0) {
      setSyncMessage('No bookings found to sync.');
      return;
    }

    setIsSyncing(true);
    setSyncMessage(null);
    setSyncProgress({ current: 0, total: localBookings.length });

    try {
      let existingIds: Set<string> = new Set();
      try {
        const rows = await readSheetValues(token, selectedSheetId);
        if (rows && rows.length > 1) {
          rows.slice(1).forEach(row => {
            if (row[0]) existingIds.add(row[0]);
          });
        }
      } catch (e) {
        console.warn('Could not verify existing bookings. Syncing safely.');
      }

      let syncCount = 0;
      let skipCount = 0;

      for (let i = 0; i < localBookings.length; i++) {
        const booking = localBookings[i];
        setSyncProgress({ current: i + 1, total: localBookings.length });

        if (existingIds.has(booking.id)) {
          skipCount++;
          continue;
        }

        const success = await appendBookingToSheet(token, selectedSheetId, booking);
        if (success) {
          syncCount++;
        }
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      if (syncCount > 0) {
        setSyncMessage(`Synced ${syncCount} booking(s) successfully! ${skipCount > 0 ? `(${skipCount} already existed in sheet)` : ''}`);
      } else {
        setSyncMessage(`All bookings are already synchronized with your Google Sheet! (${skipCount} items checked)`);
      }
    } catch (err) {
      console.error('Failed to sync all bookings:', err);
      setSyncMessage('An error occurred during sync. Check spreadsheet access permissions.');
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Calendar Actions ---
  const handleSelectCalendar = (id: string) => {
    setSelectedCalendarId(id);
    localStorage.setItem('alex_saloon_calendar_id', id);
    setCalendarMessage(`Switched active calendar. Fetching availability status...`);
    setTimeout(() => setCalendarMessage(null), 3000);
  };

  const handleToggleCalendarAutoSync = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setCalendarAutoSync(checked);
    localStorage.setItem('alex_saloon_calendar_autosync', checked ? 'true' : 'false');
  };

  // Toggle blocking/unblocking of a slot for the selected date
  const handleToggleSlotBlock = (slot: string) => {
    // Check if this slot is already locally blocked
    const isBlocked = blockedSlots.some(s => s.date === calendarDate && s.time === slot);
    let updated: BlockedSlot[];

    if (isBlocked) {
      // Unblock it
      updated = blockedSlots.filter(s => !(s.date === calendarDate && s.time === slot));
    } else {
      // Block it
      updated = [...blockedSlots, { date: calendarDate, time: slot }];
    }

    setBlockedSlots(updated);
    localStorage.setItem('alex_saloon_blocked_slots', JSON.stringify(updated));
  };

  // Block all slots for the selected date
  const handleBlockEntireDay = () => {
    // Filter out existing blocks for this day to avoid duplicates
    const otherDays = blockedSlots.filter(s => s.date !== calendarDate);
    // Create blocks for all time slots
    const dayBlocks = TIME_SLOTS.map(slot => ({ date: calendarDate, time: slot }));
    const updated = [...otherDays, ...dayBlocks];
    setBlockedSlots(updated);
    localStorage.setItem('alex_saloon_blocked_slots', JSON.stringify(updated));
    setCalendarMessage(`Salon marked CLOSED for ${calendarDate}. All slots blocked.`);
    setTimeout(() => setCalendarMessage(null), 3000);
  };

  // Clear all blocks for the selected date
  const handleUnblockEntireDay = () => {
    const updated = blockedSlots.filter(s => s.date !== calendarDate);
    setBlockedSlots(updated);
    localStorage.setItem('alex_saloon_blocked_slots', JSON.stringify(updated));
    setCalendarMessage(`Salon marked OPEN for ${calendarDate}. All manual blocks cleared.`);
    setTimeout(() => setCalendarMessage(null), 3000);
  };

  // Helper to determine slot block status
  const isSlotLocallyBlocked = (slot: string) => {
    return blockedSlots.some(s => s.date === calendarDate && s.time === slot);
  };

  const isSlotGoogleBusy = (slot: string) => {
    return calendarBusySlots.includes(slot);
  };

  const getSlotLocalBooking = (slot: string) => {
    return localBookings.find(b => b.date === calendarDate && b.time === slot);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-black/85 backdrop-blur-md">
        
        {/* Background Click Shield to close */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Main Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg bg-luxury-gray border border-gold/20 shadow-2xl z-110 overflow-hidden"
        >
          {/* Subtle gold bounding frame */}
          <div className="absolute inset-2 border border-gold/5 pointer-events-none" />

          {/* Close trigger button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-luxury-black border border-white/10 hover:border-gold/50 flex items-center justify-center text-white hover:text-gold transition-colors z-120 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 md:p-8">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
              <Database className="w-4.5 h-4.5 text-gold" />
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold font-bold">Google Workspace Sync</span>
            </div>
            <h3 className="text-xl md:text-2xl font-display font-medium text-white mb-5 uppercase tracking-wide">
              Integration & <span className="italic font-light text-gold">Availability Console</span>
            </h3>

            {needsAuth ? (
              /* --- STATE 1: SIGN IN REQUIRED --- */
              <div className="flex flex-col items-center justify-center py-6 text-center">
                {isIframe && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 text-left text-xs text-amber-200/95 leading-relaxed max-w-sm flex gap-3 items-start">
                    <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white uppercase tracking-wider font-mono text-[10px] mb-1">Embedded Frame Constraints</strong>
                      Browser security blocks Google authentication popups inside embedded preview frames. Please click the <strong className="text-gold font-semibold">"Open in new tab"</strong> icon at the top-right of the preview pane to sign in.
                    </div>
                  </div>
                )}

                <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center mb-4">
                  <Database className="w-8 h-8 text-gold" />
                </div>
                <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-2">
                  Connect Your Google Workspace
                </h4>
                <p className="text-xs text-gray-400 font-light max-w-sm mb-6 leading-relaxed">
                  Export bookings to Google Sheets and connect Google Calendar to block real-time busy slots, customize available hours, and prevent double bookings.
                </p>

                {/* Google Sign-in Button */}
                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="gsi-material-button w-full sm:w-auto relative cursor-pointer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'white',
                    color: '#1f1f1f',
                    border: '1px solid #747775',
                    borderRadius: '0px',
                    padding: '0 16px',
                    height: '44px',
                    minWidth: '220px',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: '500',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  {isLoggingIn ? (
                    <div className="flex items-center gap-2 text-luxury-black font-semibold">
                      <Loader2 className="w-4 h-4 animate-spin text-gold" />
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    <div className="gsi-material-button-content-wrapper flex items-center justify-center gap-3">
                      <div className="gsi-material-button-icon flex items-center">
                        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: '20px', height: '20px' }}>
                          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                          <path fill="none" d="M0 0h48v48H0z"></path>
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents text-sm font-semibold tracking-wide">Sign in with Google</span>
                    </div>
                  )}
                </button>

                <div className="mt-6 flex gap-2 items-center bg-white/5 border border-white/5 p-3 text-[11px] text-gray-400 font-light max-w-xs text-left">
                  <ShieldCheck className="w-5 h-5 text-gold flex-shrink-0" />
                  <span>Your credentials are secured directly by Google OAuth services and never stored on our servers.</span>
                </div>
              </div>
            ) : (
              /* --- STATE 2: AUTHENTICATED & READY --- */
              <div className="flex flex-col gap-5">
                
                {/* User Info Header */}
                <div className="flex justify-between items-center bg-luxury-black/50 border border-white/5 p-3 text-xs">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-mono uppercase text-gold tracking-widest">Connected Operator</span>
                    <span className="text-white font-medium">{user?.displayName || 'Saloon Manager'}</span>
                    <span className="text-gray-400 font-mono text-[10px] mt-0.5">{user?.email}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 bg-transparent border border-white/10 hover:border-red-500/50 text-gray-400 hover:text-red-400 transition-colors cursor-pointer rounded-none text-[10px] uppercase font-mono tracking-wider flex items-center gap-1"
                    title="Sign Out"
                  >
                    <LogOut className="w-3 h-3" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>

                {/* Tab selector */}
                <div className="flex border-b border-white/10">
                  <button
                    onClick={() => setActiveTab('sheets')}
                    className={`flex-1 py-3 text-center text-xs uppercase tracking-widest font-medium font-mono border-b-2 transition-all ${
                      activeTab === 'sheets' 
                        ? 'border-gold text-gold bg-gold/5' 
                        : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Ledger Sheets</span>
                      <span className="sm:hidden">Sheets</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('calendar')}
                    className={`flex-1 py-3 text-center text-xs uppercase tracking-widest font-medium font-mono border-b-2 transition-all ${
                      activeTab === 'calendar' 
                        ? 'border-gold text-gold bg-gold/5' 
                        : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Calendar Slots</span>
                      <span className="sm:hidden">Calendar</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('gmail')}
                    className={`flex-1 py-3 text-center text-xs uppercase tracking-widest font-medium font-mono border-b-2 transition-all ${
                      activeTab === 'gmail' 
                        ? 'border-gold text-gold bg-gold/5' 
                        : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Gmail Alerts</span>
                      <span className="sm:hidden">Gmail</span>
                    </div>
                  </button>
                </div>

                {/* Tab contents */}
                {activeTab === 'sheets' ? (
                  /* --- GOOGLE SHEETS TAB --- */
                  <div className="flex flex-col gap-4 animate-fadeIn">
                    {/* Spreadsheet Selection */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Target Spreadsheet</label>
                      {isLoadingSheets ? (
                        <div className="py-2.5 flex items-center justify-center gap-2 border border-white/5 bg-luxury-black/20 text-xs font-mono text-gray-400">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-gold" />
                          <span>Polling Drive Spreadsheets...</span>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <select
                            value={selectedSheetId}
                            onChange={(e) => handleSelectSpreadsheet(e.target.value)}
                            className="flex-grow bg-luxury-black border border-white/10 focus:border-gold p-2.5 text-xs text-white focus:outline-none rounded-none font-mono tracking-wide"
                          >
                            <option value="">-- Create or Select a Spreadsheet --</option>
                            {spreadsheets.map((sheet) => (
                              <option key={sheet.id} value={sheet.id}>
                                {sheet.name}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => token && loadUserSpreadsheets(token)}
                            className="p-2.5 bg-luxury-black border border-white/10 hover:border-gold text-white hover:text-gold transition-all duration-300 rounded-none cursor-pointer"
                            title="Reload List"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Create Spreadsheet Drawer */}
                    <div className="bg-luxury-black/30 border border-white/5 p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gold block mb-1.5">Create New Ledger Sheet</span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newSheetTitle}
                          onChange={(e) => setNewSheetTitle(e.target.value)}
                          placeholder="e.g., Alex Saloon Appointments"
                          className="flex-grow bg-luxury-black border border-white/10 focus:border-gold py-1.5 px-3 text-xs text-white focus:outline-none rounded-none font-light"
                        />
                        <button
                          onClick={handleCreateNewSheet}
                          disabled={isCreatingSheet || !newSheetTitle.trim()}
                          className="bg-gold hover:bg-gold/90 text-luxury-black py-1.5 px-3.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer flex items-center gap-1.5 disabled:opacity-45"
                        >
                          {isCreatingSheet ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Plus className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                          <span>Create</span>
                        </button>
                      </div>
                    </div>

                    {/* Connection Status Indicator */}
                    {selectedSheetId && (
                      <div className="p-3 bg-gold/5 border border-gold/20 flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-mono uppercase text-gold tracking-widest">Active Sink</span>
                            <span className="text-xs font-semibold text-white tracking-wide">{selectedSheetName}</span>
                          </div>
                          <a
                            href={selectedSheetUrl}
                            target="_blank"
                            referrerPolicy="no-referrer"
                            className="text-[10px] font-mono text-gold hover:text-white flex items-center gap-1 bg-luxury-black border border-gold/10 py-1 px-2 hover:border-white transition-all"
                          >
                            <span>Open Sheet</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        {/* Auto Sync Toggle */}
                        <div className="flex items-center gap-3 border-t border-gold/10 pt-2.5 mt-1">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={autoSync}
                              onChange={handleToggleAutoSync}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-luxury-black border border-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-luxury-black after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white peer-checked:after:bg-luxury-black after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gold peer-checked:border-gold"></div>
                            <span className="ml-3 text-[10px] font-mono uppercase tracking-widest text-gray-400">
                              Auto-sync bookings in real-time
                            </span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Booking status & Action Center */}
                    <div className="flex flex-col gap-2.5 mt-1 border-t border-white/5 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-light text-gray-400">Local ledger count:</span>
                        <span className="font-semibold text-white font-mono">{localBookings.length} appointments</span>
                      </div>

                      {isSyncing ? (
                        <div className="bg-luxury-black/60 border border-gold/10 p-3">
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="text-xs font-mono text-gold animate-pulse">Syncing chronological database...</span>
                            <span className="text-xs font-mono text-white">{syncProgress.current} / {syncProgress.total}</span>
                          </div>
                          <div className="w-full bg-luxury-black h-1 rounded-none overflow-hidden">
                            <div 
                              className="bg-gold h-full transition-all duration-300"
                              style={{ width: `${(syncProgress.current / syncProgress.total) * 100}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={handleSyncAllBookings}
                          disabled={!selectedSheetId || localBookings.length === 0}
                          className="w-full py-3 bg-transparent border border-gold hover:bg-gold text-white hover:text-luxury-black text-xs font-mono font-semibold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white disabled:cursor-not-allowed shadow-[0_0_15px_rgba(212,175,55,0.05)] hover:shadow-[0_0_25px_rgba(212,175,55,0.2)]"
                        >
                          Sync All Local Bookings to Sheet
                        </button>
                      )}
                    </div>
                  </div>
                ) : activeTab === 'calendar' ? (
                  /* --- GOOGLE CALENDAR TAB --- */
                  <div className="flex flex-col gap-4 animate-fadeIn">
                    
                    {/* Calendar Selection Dropdown */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Salon Google Calendar</label>
                      {isLoadingCalendars ? (
                        <div className="py-2.5 flex items-center justify-center gap-2 border border-white/5 bg-luxury-black/20 text-xs font-mono text-gray-400">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-gold" />
                          <span>Fetching calendar channels...</span>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <select
                            value={selectedCalendarId}
                            onChange={(e) => handleSelectCalendar(e.target.value)}
                            className="flex-grow bg-luxury-black border border-white/10 focus:border-gold p-2.5 text-xs text-white focus:outline-none rounded-none font-mono tracking-wide"
                          >
                            <option value="primary">Primary Google Calendar (Default)</option>
                            {calendars.map((cal) => (
                              <option key={cal.id} value={cal.id}>
                                {cal.summary} {cal.primary ? '(Primary)' : ''}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => token && loadUserCalendars(token)}
                            className="p-2.5 bg-luxury-black border border-white/10 hover:border-gold text-white hover:text-gold transition-all duration-300 rounded-none cursor-pointer"
                            title="Refresh Calendars"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Auto-Sync and Google Calendar Connection Options */}
                    <div className="p-3.5 bg-luxury-black/40 border border-white/5 flex flex-col gap-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gold block">Real-Time Calendar Automation</span>
                      
                      <div className="flex items-center gap-3">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={calendarAutoSync}
                            onChange={handleToggleCalendarAutoSync}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-luxury-black border border-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-luxury-black after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white peer-checked:after:bg-luxury-black after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gold peer-checked:border-gold"></div>
                          <span className="ml-3 text-[10px] font-mono uppercase tracking-widest text-gray-400">
                            Auto-create calendar event on booking
                          </span>
                        </label>
                      </div>
                    </div>

                     {/* Availability / Slot Management Dashboard */}
                    <div className="border border-white/5 bg-luxury-black/20 p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3 mb-2">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-gold">Custom Availability Manager</span>
                          <span className="text-xs text-gray-400 font-light mt-0.5">Toggle blocks or inspect occupied slots</span>
                        </div>
                        {/* Date selection for custom hours */}
                        <input
                          type="date"
                          value={calendarDate}
                          onChange={(e) => setCalendarDate(e.target.value)}
                          className="bg-luxury-black border border-white/10 text-white text-xs p-1.5 focus:border-gold focus:outline-none rounded-none font-mono"
                        />
                      </div>

                      {/* Day Action Buttons */}
                      <div className="flex gap-2 mb-4 justify-start sm:justify-end text-[9px] font-mono uppercase tracking-wider">
                        <button
                          onClick={handleBlockEntireDay}
                          className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/70 text-amber-400 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Close Salon (Block All)</span>
                        </button>
                        <button
                          onClick={handleUnblockEntireDay}
                          className="px-2.5 py-1.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 hover:border-green-500/70 text-green-400 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Unlock className="w-3 h-3" />
                          <span>Open Salon (Clear Blocks)</span>
                        </button>
                      </div>

                      {/* Loading indicators */}
                      {isLoadingBusySlots ? (
                        <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-gray-400 font-mono">
                          <Loader2 className="w-6 h-6 animate-spin text-gold mb-2" />
                          <span>Checking Google Calendar busy states...</span>
                        </div>
                      ) : (
                        /* Slot List */
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                          {TIME_SLOTS.map((slot) => {
                            const isGCalBusy = isSlotGoogleBusy(slot);
                            const isLocalBlocked = isSlotLocallyBlocked(slot);
                            const localBooking = getSlotLocalBooking(slot);
                            
                            // Check if calendar Date is a Friday
                            let isFriday = false;
                            if (calendarDate) {
                              const [y, m, d] = calendarDate.split('-').map(num => parseInt(num, 10));
                              isFriday = new Date(y, m - 1, d).getDay() === 5;
                            }

                            // Determine display status and color
                            let statusText = 'Available';
                            let statusColor = 'text-green-400 border-green-500/20 bg-green-500/5';
                            let canToggle = true;

                            if (isFriday) {
                              statusText = 'Salon Closed (Friday)';
                              statusColor = 'text-red-400 border-red-500/20 bg-red-500/5';
                              canToggle = false;
                            } else if (localBooking) {
                              statusText = `Booked: ${localBooking.name.split(' ')[0]}`;
                              statusColor = 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5';
                              canToggle = false;
                            } else if (isGCalBusy) {
                              statusText = 'Busy (Google Cal)';
                              statusColor = 'text-red-400 border-red-500/20 bg-red-500/5';
                              canToggle = false;
                            } else if (isLocalBlocked) {
                              statusText = 'Manually Blocked';
                              statusColor = 'text-amber-400 border-amber-500/25 bg-amber-500/5';
                            }

                            return (
                              <div 
                                key={slot}
                                className={`p-2.5 border flex items-center justify-between text-xs transition-colors ${
                                  isFriday || isLocalBlocked || isGCalBusy || localBooking
                                    ? 'border-white/5 bg-luxury-black/40' 
                                    : 'border-white/10 hover:border-gold/30 bg-luxury-black/10'
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-mono text-white font-medium flex items-center gap-1.5">
                                    <Clock className="w-3 h-3 text-gold" />
                                    {slot}
                                  </span>
                                  <span className={`text-[9px] font-mono mt-0.5 px-1 py-0.5 border ${statusColor} inline-block w-fit`}>
                                    {statusText}
                                  </span>
                                </div>

                                {canToggle && (
                                  <button
                                    onClick={() => handleToggleSlotBlock(slot)}
                                    className={`p-1.5 border transition-all cursor-pointer ${
                                      isLocalBlocked
                                        ? 'border-amber-500/40 text-amber-400 hover:border-green-500/40 hover:text-green-400 bg-amber-500/5'
                                        : 'border-white/10 text-gray-400 hover:border-amber-500/40 hover:text-amber-400'
                                    }`}
                                    title={isLocalBlocked ? "Unlock Slot" : "Block Slot"}
                                  >
                                    {isLocalBlocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  /* --- GMAIL NOTIFICATIONS TAB --- */
                  <div className="flex flex-col gap-4 animate-fadeIn">
                    
                    {/* Auto-Send Toggle and explanation */}
                    <div className="p-3.5 bg-luxury-black/40 border border-white/5 flex flex-col gap-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gold block">Gmail Dispatch Settings</span>
                      
                      <div className="flex items-center gap-3">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={gmailAutoSend}
                            onChange={handleToggleGmailAutoSend}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-luxury-black border border-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-luxury-black after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white peer-checked:after:bg-luxury-black after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gold peer-checked:border-gold"></div>
                          <span className="ml-3 text-[10px] font-mono uppercase tracking-widest text-gray-400">
                            Auto-send confirmation email on booking
                          </span>
                        </label>
                      </div>
                      <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                        When enabled, customers will immediately receive an elegantly-styled HTML confirmation outlining their reservation, treatment, and pricing directly from your professional inbox.
                      </p>
                    </div>

                    {/* Test Email Dispatcher */}
                    <div className="bg-luxury-black/20 border border-white/5 p-4 flex flex-col gap-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gold block">Send Premium Test Email</span>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={testEmailAddress}
                          onChange={(e) => setTestEmailAddress(e.target.value)}
                          placeholder={user?.email || "Enter test recipient email"}
                          className="flex-grow bg-luxury-black border border-white/10 focus:border-gold py-2 px-3 text-xs text-white focus:outline-none rounded-none font-mono"
                        />
                        <button
                          onClick={handleSendTestEmail}
                          disabled={isSendingTest}
                          className="bg-gold hover:bg-gold/90 text-luxury-black py-2 px-4 text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer flex items-center gap-1.5 disabled:opacity-45"
                        >
                          {isSendingTest ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Test</span>
                        </button>
                      </div>
                    </div>

                    {/* Sent Confirmation Email logs */}
                    <div className="border border-white/5 bg-luxury-black/10 p-4">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gold block mb-3">Live Dispatch Logs (Gmail Sent Box)</span>
                      
                      {isLoadingEmails ? (
                        <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-gray-400 font-mono">
                          <Loader2 className="w-5 h-5 animate-spin text-gold" />
                          <span>Scanning sent mailbox...</span>
                        </div>
                      ) : sentEmails.length === 0 ? (
                        <div className="py-8 text-center text-xs text-gray-500 font-light border border-white/5 border-dashed">
                          No dispatched booking confirmation emails found in your sent folder.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                          {sentEmails.map((email) => (
                            <div key={email.id} className="p-2.5 border border-white/5 bg-luxury-black/30 flex flex-col gap-1">
                              <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                                <span className="text-white font-medium">To: {email.to}</span>
                                <span>{email.date}</span>
                              </div>
                              <span className="text-xs text-gold font-medium truncate">{email.subject}</span>
                              <p className="text-[11px] text-gray-400 font-light line-clamp-1">{email.snippet}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* Notification/Feedback Messages */}
            {(activeTab === 'sheets' ? syncMessage : activeTab === 'calendar' ? calendarMessage : gmailMessage) && (
              <div className="mt-5 p-3.5 border border-white/5 bg-luxury-black/40 flex gap-2 items-start text-xs font-light text-gray-300">
                <Info className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>{activeTab === 'sheets' ? syncMessage : activeTab === 'calendar' ? calendarMessage : gmailMessage}</span>
              </div>
            )}

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
