import { Booking } from '../types';

// Helper to safely Base64url-encode Unicode characters in a MIME message
function buildMimeMessage(to: string, subject: string, bodyHtml: string, cc?: string) {
  const boundary = "boundary_alex_saloon_" + Math.random().toString(36).substring(2);
  
  // Format the MIME message parts
  const parts = [
    `To: ${to}`,
    cc ? `Cc: ${cc}` : null,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    btoa(unescape(encodeURIComponent(bodyHtml.replace(/<[^>]*>/g, '')))),
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    btoa(unescape(encodeURIComponent(bodyHtml))),
    ``,
    `--${boundary}--`
  ].filter((p): p is string => p !== null);

  const mimeMessage = parts.join('\r\n');

  // Convert to base64url format as required by the Gmail API
  return btoa(unescape(encodeURIComponent(mimeMessage)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Sends a stylized booking confirmation email to the customer using Gmail API.
 */
export const sendBookingEmail = async (token: string, booking: Booking): Promise<boolean> => {
  try {
    const subject = `Appointment Reservation Confirmed - ${booking.serviceName}`;
    
    const bodyHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Appointment Reservation Confirmed</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0b0b0b; color: #ffffff; padding: 20px; margin: 0; }
            .container { max-width: 600px; margin: 0 auto; background-color: #121212; border: 1px solid #d4af37; padding: 40px; }
            .header { text-align: center; border-bottom: 1px solid #222; padding-bottom: 25px; margin-bottom: 30px; }
            .logo { color: #d4af37; font-size: 24px; font-weight: bold; text-transform: uppercase; letter-spacing: 4px; margin: 0; }
            .title { font-size: 20px; font-weight: 300; letter-spacing: 2px; text-transform: uppercase; margin-top: 10px; color: #ffffff; }
            .content { line-height: 1.6; color: #cccccc; font-size: 14px; }
            .highlight-box { background-color: #1a1a1a; border-left: 3px solid #d4af37; padding: 20px; margin: 25px 0; }
            .detail-row { display: flex; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px dashed #222; padding-bottom: 8px; }
            .detail-label { color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
            .detail-value { color: #ffffff; font-weight: bold; text-align: right; }
            .footer { text-align: center; border-top: 1px solid #222; padding-top: 25px; margin-top: 40px; font-size: 11px; color: #666666; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 class="logo">Alex's Saloon</h1>
              <div class="title">Reservation Guaranteed</div>
            </div>
            
            <div class="content">
              <p>Dear <strong>${booking.name}</strong>,</p>
              <p>We are delighted to confirm your upcoming luxury salon appointment. Your slot has been fully secured and compiled into our private master ledger.</p>
              
              <div class="highlight-box">
                <div class="detail-row">
                  <span class="detail-label">Service Treatment</span>
                  <span class="detail-value" style="color: #d4af37;">${booking.serviceName}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Scheduled Date</span>
                  <span class="detail-value">${booking.date}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Arrival Time</span>
                  <span class="detail-value">${booking.time}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Duration</span>
                  <span class="detail-value">${booking.duration}</span>
                </div>
                <div class="detail-row" style="border-bottom: none; padding-bottom: 0;">
                  <span class="detail-label">Price / Valet Entry</span>
                  <span class="detail-value" style="color: #d4af37; font-size: 18px;">$${booking.price}</span>
                </div>
              </div>
              
              <p>Please arrive 10 minutes prior to your scheduled treatment time to enjoy a glass of complimentary premium beverage in our private waiting lounge.</p>
              <p>Should you need to adjust or reschedule your treatment, please contact us at <strong>${booking.phone}</strong> at your earliest convenience.</p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} Alex's Saloon Lounge. All rights reserved.</p>
              <p>Imperial Treatment & Premium Grooming Services</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Attempt to CC the sender so they get a copy in their own inbox as well
    let senderEmail: string | undefined;
    try {
      const profileRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        if (profileData.emailAddress) {
          senderEmail = profileData.emailAddress;
        }
      }
    } catch (profileErr) {
      console.warn('Could not fetch user profile to CC:', profileErr);
    }

    const rawMessage = buildMimeMessage(booking.email, subject, bodyHtml, senderEmail);

    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw: rawMessage })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gmail API response error ${response.status}: ${errText}`);
    }

    return true;
  } catch (err) {
    console.error('Failed to send booking confirmation email:', err);
    return false;
  }
};

export interface GmailMessage {
  id: string;
  snippet: string;
  date: string;
  subject: string;
  to: string;
}

/**
 * Lists the last 10 sent booking emails with subject "Appointment Reservation Confirmed"
 */
export const listSentBookingEmails = async (token: string): Promise<GmailMessage[]> => {
  try {
    const q = encodeURIComponent('subject:"Appointment Reservation Confirmed"');
    const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${q}&maxResults=10`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Gmail API error listing messages: ${response.status}`);
    }

    const data = await response.json();
    if (!data.messages || data.messages.length === 0) {
      return [];
    }

    // Fetch individual metadata for each sent message
    const detailsPromises = data.messages.map(async (msg: any) => {
      try {
        const detailUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=To&metadataHeaders=Date`;
        const msgRes = await fetch(detailUrl, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!msgRes.ok) return null;
        const msgData = await msgRes.json();

        const headers = msgData.payload?.headers || [];
        const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
        const to = headers.find((h: any) => h.name.toLowerCase() === 'to')?.value || 'Unknown Client';
        const dateVal = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';

        return {
          id: msgData.id,
          snippet: msgData.snippet || '',
          date: dateVal ? new Date(dateVal).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown Date',
          subject,
          to
        };
      } catch (err) {
        console.error(`Error loading message metadata for ${msg.id}:`, err);
        return null;
      }
    });

    const results = await Promise.all(detailsPromises);
    return results.filter((r): r is GmailMessage => r !== null);
  } catch (err) {
    console.error('Failed to list sent booking emails from Gmail:', err);
    return [];
  }
};
