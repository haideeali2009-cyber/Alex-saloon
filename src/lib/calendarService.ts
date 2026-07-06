import { Booking } from '../types';

// Interface for Google Calendar List entry
export interface GoogleCalendar {
  id: string;
  summary: string;
  description?: string;
  primary?: boolean;
  timeZone?: string;
}

// Interface for a blocked slot or config
export interface BlockedSlot {
  date: string; // YYYY-MM-DD
  time: string; // "9:00 AM" etc.
}

// Convert a human slot time (e.g., "9:00 AM" or "2:00 PM") and a date string (YYYY-MM-DD) to a local Date object
export const slotToDateRange = (dateStr: string, timeStr: string): { start: Date; end: Date } => {
  // Parse timeStr: "9:00 AM" -> hour=9, min=0; "12:00 PM" -> hour=12, min=0; "2:00 PM" -> hour=14, min=0
  const [time, modifier] = timeStr.split(' ');
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  if (modifier === 'PM' && hours < 12) {
    hours += 12;
  }
  if (modifier === 'AM' && hours === 12) {
    hours = 0;
  }

  const [year, month, day] = dateStr.split('-').map(num => parseInt(num, 10));
  
  // Create local date
  const start = new Date(year, month - 1, day, hours, minutes, 0, 0);
  const end = new Date(year, month - 1, day, hours + 1, minutes, 0, 0); // Default to 1 hour slots
  
  return { start, end };
};

// 1. List the user's Google Calendars
export const listCalendars = async (token: string): Promise<GoogleCalendar[]> => {
  try {
    const response = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Calendar API error: ${response.status} ${response.statusText} - ${errText}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (err) {
    console.error('Failed to list calendars:', err);
    throw err;
  }
};

// Create a new Google Calendar
export const createGoogleCalendar = async (token: string, summary: string): Promise<GoogleCalendar> => {
  try {
    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ summary })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Failed to create calendar: ${response.status} ${response.statusText} - ${errText}`);
    }

    return await response.json();
  } catch (err) {
    console.error('Failed to create calendar:', err);
    throw err;
  }
};

// Check if "Saloon bookings" calendar exists, and if not, create it
export const ensureSaloonBookingsCalendar = async (token: string): Promise<string> => {
  try {
    const list = await listCalendars(token);
    const found = list.find(c => c.summary.toLowerCase().trim() === 'saloon bookings');
    if (found) {
      localStorage.setItem('alex_saloon_calendar_id', found.id);
      return found.id;
    }
    
    // Create new calendar
    const created = await createGoogleCalendar(token, 'Saloon bookings');
    localStorage.setItem('alex_saloon_calendar_id', created.id);
    return created.id;
  } catch (err: any) {
    console.error('Failed to auto-ensure Saloon bookings calendar, falling back to primary:', err);
    if (err?.message?.includes('401') || err?.message?.includes('UNAUTHENTICATED') || err?.status === 401) {
      throw err;
    }
    return 'primary';
  }
};

// 2. Fetch events on a given day to check which slots are busy
export const getBusySlotsFromCalendar = async (
  token: string,
  calendarId: string,
  dateStr: string, // YYYY-MM-DD
  slots: string[]  // Standard slot list to evaluate
): Promise<string[]> => {
  try {
    // Query starting from start of local day to end of local day
    const [year, month, day] = dateStr.split('-').map(num => parseInt(num, 10));
    const startOfDay = new Date(year, month - 1, day, 0, 0, 0, 0);
    const endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);

    const timeMin = startOfDay.toISOString();
    const timeMax = endOfDay.toISOString();

    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Calendar fetch events error: ${response.status} ${response.statusText} - ${errText}`);
    }

    const data = await response.json();
    const events = data.items || [];
    const busySlots: string[] = [];

    // Evaluate each salon slot against calendar events
    for (const slot of slots) {
      const { start: slotStart, end: slotEnd } = slotToDateRange(dateStr, slot);

      const isBusy = events.some((event: any) => {
        let eventStart: Date;
        let eventEnd: Date;

        if (event.start?.dateTime) {
          eventStart = new Date(event.start.dateTime);
          eventEnd = new Date(event.end.dateTime);
        } else if (event.start?.date) {
          // All day event: blocks the entire day
          return true;
        } else {
          return false;
        }

        // Overlap condition: (EventStart < SlotEnd) AND (EventEnd > SlotStart)
        return eventStart < slotEnd && eventEnd > slotStart;
      });

      if (isBusy) {
        busySlots.push(slot);
      }
    }

    return busySlots;
  } catch (err) {
    console.error('Failed to get busy slots:', err);
    // On error, return empty list to not break the app but log it
    return [];
  }
};

// 3. Create a Google Calendar event for a successful salon booking
export const createCalendarEvent = async (
  token: string,
  calendarId: string,
  booking: Booking
): Promise<boolean> => {
  try {
    const { start, end } = slotToDateRange(booking.date, booking.time);
    
    const summary = `Salon: ${booking.serviceName} - ${booking.name}`;
    const description = `Luxury Salon Appointment details:
------------------------------------------
💇 Service: ${booking.serviceName}
👤 Client: ${booking.name}
📱 Phone: ${booking.phone}
✉️ Email: ${booking.email}
💰 Price: $${booking.price}
🔑 Booking ID: ${booking.id}
------------------------------------------
Created automatically via Alex Salon Sync.`;

    const eventBody = {
      summary,
      description,
      start: {
        dateTime: start.toISOString(),
      },
      end: {
        dateTime: end.toISOString(),
      },
      attendees: booking.email ? [{ email: booking.email }] : [],
      reminders: {
        useDefault: true
      }
    };

    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventBody)
    });

    if (!response.ok) {
      console.error(`Failed to create calendar event: ${response.statusText}`);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Error creating calendar event:', err);
    return false;
  }
};
