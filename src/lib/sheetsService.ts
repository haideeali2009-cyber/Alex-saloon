import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Booking } from '../types';

// Initialize Firebase App if not already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Provider setup
export const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/calendar');
provider.addScope('https://www.googleapis.com/auth/gmail.send');
provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
provider.setCustomParameters({ prompt: 'consent' });

// Flags & token caches
let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener. Call this on app load.
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  // Load token from sessionStorage temporarily if page was refreshed, but keep primary cache in memory
  const savedToken = sessionStorage.getItem('alex_saloon_sheets_token');
  if (savedToken) {
    cachedAccessToken = savedToken;
  }

  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        sessionStorage.removeItem('alex_saloon_sheets_token');
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      sessionStorage.removeItem('alex_saloon_sheets_token');
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Must be called from a button click or user interaction
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Google OAuth credential.');
    }

    cachedAccessToken = credential.accessToken;
    sessionStorage.setItem('alex_saloon_sheets_token', cachedAccessToken);
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  sessionStorage.removeItem('alex_saloon_sheets_token');
};

// --- Google Drive & Sheets API Operations ---

// 1. List user's spreadsheets in Google Drive
export const listSpreadsheets = async (token: string): Promise<Array<{ id: string; name: string }>> => {
  try {
    const q = encodeURIComponent("mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
    const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=50`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Drive API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
  } catch (err) {
    console.error('Failed to list spreadsheets:', err);
    throw err;
  }
};

// 2. Create a brand new Google Spreadsheet with structured headers
export const createSpreadsheet = async (token: string, title: string): Promise<{ id: string; url: string }> => {
  try {
    const url = 'https://sheets.googleapis.com/v4/spreadsheets';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        properties: {
          title: title
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Sheets API error while creating sheet: ${response.status} ${response.statusText}`);
    }

    const sheetData = await response.json();
    const spreadsheetId = sheetData.spreadsheetId;
    const spreadsheetUrl = sheetData.spreadsheetUrl;

    // Initialize the sheet with a beautiful header row
    await initializeHeaders(token, spreadsheetId);

    return { id: spreadsheetId, url: spreadsheetUrl };
  } catch (err) {
    console.error('Failed to create spreadsheet:', err);
    throw err;
  }
};

// 3. Initialize Spreadsheet headers
const initializeHeaders = async (token: string, spreadsheetId: string): Promise<void> => {
  const range = 'Sheet1!A1:I1';
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`;
  
  const headers = [
    [
      "Booking ID", 
      "Customer Name", 
      "Phone", 
      "Email", 
      "Service Name", 
      "Date", 
      "Time Slot", 
      "Price Paid ($)", 
      "Created At"
    ]
  ];

  await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      values: headers
    })
  });
};

// 4. Append a single booking to a given Google Spreadsheet
export const appendBookingToSheet = async (
  token: string, 
  spreadsheetId: string, 
  booking: Booking
): Promise<boolean> => {
  try {
    const range = 'Sheet1!A2';
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`;
    
    const row = [
      [
        booking.id,
        booking.name,
        booking.phone,
        booking.email,
        booking.serviceName,
        booking.date,
        booking.time,
        booking.price,
        booking.createdAt
      ]
    ];

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        values: row
      })
    });

    if (!response.ok) {
      console.warn(`Could not append booking. Attempting to fetch sheet name list to bypass Sheet1 restriction...`);
      // Fallback: fetch list of sheets and append to first one
      const sheets = await getSheetsInSpreadsheet(token, spreadsheetId);
      if (sheets.length > 0) {
        const fallbackRange = `'${sheets[0]}'!A2`;
        const fallbackUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${fallbackRange}:append?valueInputOption=USER_ENTERED`;
        const fbResponse = await fetch(fallbackUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ values: row })
        });
        return fbResponse.ok;
      }
      return false;
    }

    return true;
  } catch (err) {
    console.error('Failed to append booking:', err);
    return false;
  }
};

// 5. Get individual sheet (tab) names inside a spreadsheet (for robust fallback sheet selection)
export const getSheetsInSpreadsheet = async (token: string, spreadsheetId: string): Promise<string[]> => {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) return [];
    const data = await response.json();
    return (data.sheets || []).map((s: any) => s.properties?.title || '').filter(Boolean);
  } catch (err) {
    console.error('Error fetching sheet list:', err);
    return [];
  }
};

// 6. Read rows from Google Sheet to verify sync state
export const readSheetValues = async (token: string, spreadsheetId: string, range = 'Sheet1!A1:I100'): Promise<string[][]> => {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      // Try fetching sheet tab titles and reading from first one
      const sheets = await getSheetsInSpreadsheet(token, spreadsheetId);
      if (sheets.length > 0) {
        const fallbackRange = `'${sheets[0]}'!A1:I100`;
        const fallbackUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(fallbackRange)}`;
        const fbResponse = await fetch(fallbackUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (fbResponse.ok) {
          const fbData = await fbResponse.json();
          return fbData.values || [];
        }
      }
      throw new Error(`Sheets API read error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.values || [];
  } catch (err) {
    console.error('Failed to read sheet values:', err);
    throw err;
  }
};
