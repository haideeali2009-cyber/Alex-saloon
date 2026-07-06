import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, FileSpreadsheet, LogOut, RefreshCw, Plus, 
  ExternalLink, Check, Loader2, ShieldCheck, Database, Info
} from 'lucide-react';
import { 
  initAuth, googleSignIn, logout, listSpreadsheets, 
  createSpreadsheet, appendBookingToSheet, readSheetValues 
} from '../lib/sheetsService';
import { User } from 'firebase/auth';
import { Booking } from '../types';

interface SheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SheetsSyncModal: React.FC<SheetsSyncModalProps> = ({ isOpen, onClose }) => {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Spreadsheet selection/management state
  const [spreadsheets, setSpreadsheets] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string>('');
  const [selectedSheetName, setSelectedSheetName] = useState<string>('');
  const [selectedSheetUrl, setSelectedSheetUrl] = useState<string>('');
  const [newSheetTitle, setNewSheetTitle] = useState('Alex Saloon Appointments');
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);

  // Sync state
  const [localBookings, setLocalBookings] = useState<Booking[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({ current: 0, total: 0 });
  const [autoSync, setAutoSync] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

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
        },
        () => {
          setUser(null);
          setToken(null);
          setNeedsAuth(true);
        }
      );

      // 2. Load cached spreadsheet selection & local bookings
      const cachedId = localStorage.getItem('alex_saloon_spreadsheet_id') || '';
      const cachedName = localStorage.getItem('alex_saloon_spreadsheet_name') || '';
      const cachedUrl = localStorage.getItem('alex_saloon_spreadsheet_url') || '';
      const cachedAutoSync = localStorage.getItem('alex_saloon_autosync') === 'true';

      setSelectedSheetId(cachedId);
      setSelectedSheetName(cachedName);
      setSelectedSheetUrl(cachedUrl);
      setAutoSync(cachedAutoSync);

      loadLocalBookings();
    }
  }, [isOpen]);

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
    } catch (err) {
      console.error('Failed to load spreadsheets from Google Drive:', err);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setSyncMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await loadUserSpreadsheets(result.accessToken);
      }
    } catch (err) {
      console.error('Sign in failed:', err);
      setSyncMessage('Sign-in failed. Please verify popup blocker settings.');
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
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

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

      // Reload spreadsheets to list the new one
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
      // Step A: Fetch existing synced booking IDs from the spreadsheet to avoid duplicates
      let existingIds: Set<string> = new Set();
      try {
        const rows = await readSheetValues(token, selectedSheetId);
        if (rows && rows.length > 1) {
          // Exclude header row and grab column 0 (Booking ID)
          rows.slice(1).forEach(row => {
            if (row[0]) existingIds.add(row[0]);
          });
        }
      } catch (e) {
        console.warn('Could not verify existing bookings. Proceeding with duplicate safeguards.');
      }

      // Step B: Loop and sync each missing booking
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
        
        // Brief spacing delay to avoid rate-limiting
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

          <div className="p-8">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="w-4.5 h-4.5 text-gold" />
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold font-bold">Google Sheets Integration</span>
            </div>
            <h3 className="text-xl md:text-2xl font-display font-medium text-white mb-6 uppercase tracking-wide">
              Booking <span className="italic font-light text-gold">Ledger Sync</span>
            </h3>

            {needsAuth ? (
              /* --- STATE 1: SIGN IN REQUIRED --- */
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center mb-4">
                  <Database className="w-8 h-8 text-gold" />
                </div>
                <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-2">
                  Connect Your Google Account
                </h4>
                <p className="text-xs text-gray-400 font-light max-w-sm mb-6 leading-relaxed">
                  Export, coordinate, and back up all client appointments in real-time. This integrates directly with your secure Google Sheets dashboard.
                </p>

                {/* Google Sign-in Button following Workspace design guidelines */}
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
                    borderRadius: '0px', // Matches Alex Saloon non-rounded design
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
                  <span>Your Google credentials are secured directly by Google OAuth services and never stored by our systems.</span>
                </div>
              </div>
            ) : (
              /* --- STATE 2: AUTHENTICATED & READY --- */
              <div className="flex flex-col gap-6">
                
                {/* User Info Header */}
                <div className="flex justify-between items-center bg-luxury-black/50 border border-white/5 p-4">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-mono uppercase text-gold tracking-widest">Sovereign Session</span>
                    <span className="text-sm font-semibold text-white">{user?.displayName || 'Saloon Manager'}</span>
                    <span className="text-xs text-gray-400 font-light font-mono mt-0.5">{user?.email}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 bg-transparent border border-white/10 hover:border-red-500/50 text-gray-400 hover:text-red-400 transition-colors cursor-pointer rounded-none"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>

                {/* Spreadsheet Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Target Spreadsheet</label>
                  
                  {isLoadingSheets ? (
                    <div className="py-3 flex items-center justify-center gap-2 border border-white/5 bg-luxury-black/20 text-xs font-mono text-gray-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-gold" />
                      <span>Polling Drive Spreadsheets...</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        value={selectedSheetId}
                        onChange={(e) => handleSelectSpreadsheet(e.target.value)}
                        className="flex-grow bg-luxury-black border border-white/10 focus:border-gold p-3 text-xs text-white focus:outline-none rounded-none font-mono tracking-wide"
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
                        className="p-3 bg-luxury-black border border-white/10 hover:border-gold text-white hover:text-gold transition-all duration-300 rounded-none cursor-pointer"
                        title="Reload List"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Create Spreadsheet Drawer */}
                <div className="bg-luxury-black/30 border border-white/5 p-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold block mb-2">Create New Ledger Sheet</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSheetTitle}
                      onChange={(e) => setNewSheetTitle(e.target.value)}
                      placeholder="e.g., Alex Saloon Appointments"
                      className="flex-grow bg-luxury-black border border-white/10 focus:border-gold py-2 px-3 text-xs text-white focus:outline-none rounded-none font-light"
                    />
                    <button
                      onClick={handleCreateNewSheet}
                      disabled={isCreatingSheet || !newSheetTitle.trim()}
                      className="bg-gold hover:bg-gold/90 text-luxury-black py-2 px-4 text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer flex items-center gap-1.5"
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
                  <div className="p-4 bg-gold/5 border border-gold/20 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-mono uppercase text-gold tracking-widest">Active Sink</span>
                        <span className="text-xs font-semibold text-white tracking-wide">{selectedSheetName}</span>
                      </div>
                      <a
                        href={selectedSheetUrl}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="text-xs font-mono text-gold hover:text-white flex items-center gap-1 bg-luxury-black border border-gold/10 py-1 px-2 hover:border-white transition-all"
                      >
                        <span>Open Sheet</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {/* Auto Sync Toggle */}
                    <div className="flex items-center gap-3 border-t border-gold/10 pt-3 mt-1">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoSync}
                          onChange={handleToggleAutoSync}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-luxury-black border border-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-luxury-black after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white peer-checked:after:bg-luxury-black after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gold peer-checked:border-gold"></div>
                        <span className="ml-3 text-[10px] font-mono uppercase tracking-widest text-gray-400">
                          Auto-sync in real-time
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Booking status & Action Center */}
                <div className="flex flex-col gap-3 mt-2 border-t border-white/5 pt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-light text-gray-400">Local ledger count:</span>
                    <span className="font-semibold text-white font-mono">{localBookings.length} appointments</span>
                  </div>

                  {isSyncing ? (
                    <div className="bg-luxury-black/60 border border-gold/10 p-4">
                      <div className="flex justify-between items-center mb-2">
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
                      className="w-full py-3.5 bg-transparent border border-gold hover:bg-gold text-white hover:text-luxury-black text-xs font-mono font-semibold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white disabled:cursor-not-allowed shadow-[0_0_15px_rgba(212,175,55,0.05)] hover:shadow-[0_0_25px_rgba(212,175,55,0.2)]"
                    >
                      Sync All Local Bookings to Sheet
                    </button>
                  )}
                </div>

              </div>
            )}

            {/* Notification/Feedback Messages */}
            {syncMessage && (
              <div className="mt-6 p-4 border border-white/5 bg-luxury-black/40 flex gap-2 items-start text-xs font-light text-gray-300">
                <Info className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>{syncMessage}</span>
              </div>
            )}

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
