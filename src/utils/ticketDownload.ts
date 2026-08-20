import { Ticket } from '../types';
import html2canvas from 'html2canvas';

export async function downloadTicketAsImage(elementIdOrRef: HTMLElement | string, ticketId: string, passengerName: string) {
  try {
    const el = typeof elementIdOrRef === 'string' ? document.getElementById(elementIdOrRef) : elementIdOrRef;
    if (!el) {
      console.warn('Ticket element not found for image export');
      return;
    }
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0f172a',
      logging: false,
    });
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = `E-Ticket_Card_${ticketId}_${passengerName.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('Failed to export ticket image:', err);
  }
}

export function downloadTicketAsText(ticket: Ticket, userId?: string) {
  const alertInfo = [
    ticket.emailAlerts ? `Email Alerts: Active (${ticket.alertEmail || 'Registered Email'})` : 'Email Alerts: Disabled',
    ticket.smsAlerts ? `SMS Alerts: Active (${ticket.alertPhone || 'Registered Mobile'})` : 'SMS Alerts: Disabled',
  ].join(' | ');

  const content = `
====================================================================
                  OFFICIAL E-TICKET & BOARDING PASS                
                          INDIAN AIRLINES                          
====================================================================
TICKET REFERENCE : ${ticket.ticketId}
USER ACCOUNT ID  : ${ticket.userId || userId || 'N/A'}
BOOKING DATE     : ${ticket.bookingDate}
STATUS           : ${ticket.status.toUpperCase()}
--------------------------------------------------------------------
PASSENGER NAME   : ${ticket.passengerName}
PASSPORT NUMBER  : ${ticket.passport}
SEAT NUMBER      : ${ticket.seatNumber || 'Assigned at Gate'}
CABIN CLASS      : ${ticket.classType}
TOTAL SEATS      : ${ticket.seats}
--------------------------------------------------------------------
AIRLINE / FLIGHT : ${ticket.airline} (${ticket.flightId})
ORIGIN ROUTE     : ${ticket.source}
DESTINATION      : ${ticket.destination}
DEPARTURE DATE   : ${ticket.flightDate}
TOTAL FARE PAID  : INR ₹${ticket.totalPrice.toLocaleString()}
--------------------------------------------------------------------
ALERT PREFERENCES: ${alertInfo}
BOARDING CODE    : USER-${ticket.userId || userId || 'GUEST'}-${ticket.ticketId}
====================================================================
Thank you for flying with us. Please present this official e-ticket
with a valid government-issued photo ID at airport security & gates.
====================================================================
  `.trim();

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `E-Ticket_${ticket.ticketId}_${ticket.passengerName.replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printTicketHtml(ticket: Ticket, userId?: string) {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Boarding Pass - ${ticket.ticketId}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px; margin: 0; }
          .ticket-card { background: #1e293b; border: 2px solid #3b82f6; border-radius: 16px; padding: 30px; max-width: 650px; margin: 0 auto; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px border-style: dashed; border-color: #334155; padding-bottom: 20px; margin-bottom: 20px; }
          .brand { font-size: 22px; font-weight: 800; color: #60a5fa; letter-spacing: 1px; }
          .badge { background: #1e3a8a; color: #93c5fd; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
          .label { font-size: 11px; text-transform: uppercase; color: #94a3b8; font-family: monospace; }
          .val { font-size: 15px; font-weight: bold; color: #ffffff; }
          .highlight { color: #34d399; }
          .amber { color: #fbbf24; }
          .footer { border-top: 1px solid #334155; padding-top: 16px; display: flex; justify-content: space-between; align-items: center; }
          .code { font-family: monospace; font-size: 12px; background: #0f172a; padding: 8px 14px; border-radius: 8px; border: 1px solid #334155; }
          @media print { body { background: #ffffff; color: #000000; } .ticket-card { border-color: #000000; background: #ffffff; color: #000000; } .val { color: #000000; } }
        </style>
      </head>
      <body>
        <div class="ticket-card">
          <div class="header">
            <div>
              <div class="brand">✈ INDIAN AIRLINES E-TICKET</div>
              <div class="label" style="margin-top: 4px;">USER ID: ${ticket.userId || userId || 'N/A'}</div>
            </div>
            <div class="badge">${ticket.status.toUpperCase()}</div>
          </div>

          <div class="grid">
            <div>
              <div class="label">Ticket Reference</div>
              <div class="val amber">${ticket.ticketId}</div>
            </div>
            <div>
              <div class="label">Passenger Name</div>
              <div class="val">${ticket.passengerName}</div>
            </div>
            <div>
              <div class="label">Airline & Flight</div>
              <div class="val" style="color: #60a5fa;">${ticket.airline} (${ticket.flightId})</div>
            </div>
            <div>
              <div class="label">Route</div>
              <div class="val">${ticket.source} &rarr; ${ticket.destination}</div>
            </div>
            <div>
              <div class="label">Departure Date</div>
              <div class="val">${ticket.flightDate}</div>
            </div>
            <div>
              <div class="label">Assigned Seat</div>
              <div class="val amber" style="font-size: 18px;">${ticket.seatNumber || 'Auto-Assigned'}</div>
            </div>
            <div>
              <div class="label">Cabin Class</div>
              <div class="val">${ticket.classType}</div>
            </div>
            <div>
              <div class="label">Total Fare Paid</div>
              <div class="val highlight">INR &#8377;${ticket.totalPrice.toLocaleString()}</div>
            </div>
          </div>

          <div class="footer">
            <div class="code">
              VERIFICATION: USER-${ticket.userId || userId || 'GUEST'}-${ticket.ticketId}
            </div>
            <button onclick="window.print()" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: bold;">
              Print / Save PDF
            </button>
          </div>
        </div>
        <script>
          setTimeout(() => { window.print(); }, 500);
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
