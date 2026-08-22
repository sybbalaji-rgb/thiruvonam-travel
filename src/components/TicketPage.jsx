import React from 'react';
import {
  Ticket as TicketIcon, ArrowRight, Share2, Download, Printer,
  Sparkles, CheckCircle2, MapPin, Calendar, Clock, ArrowLeft
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { Card, Btn, Badge } from './CommonUI';
import { QrMark } from './Pookalam';

export function TicketPage({
  booking,
  onBack,
  showToast
}) {
  if (!booking) return null;

  const downloadText = () => {
    const lines = [
      '====================================================',
      '         THIRUVONAM — ONAM HOMECOMING 2026          ',
      '              DIGITAL BOARDING PASS                 ',
      '====================================================',
      `Booking ID:       ${booking.id}`,
      `Route:            ${booking.search.from} -> ${booking.search.to}`,
      `Travel Date:      ${booking.search.date || 'Onam 2026 Special'}`,
      `Carrier / Bus:    ${booking.trip.operator}`,
      `Departure Time:   ${booking.trip.depTime} (${booking.trip.pickup})`,
      `Arrival Time:     ${booking.trip.arrTime} (${booking.trip.drop})`,
      `Boarding Hub:     ${booking.pickup}`,
      `Assigned Seats:   ${booking.selectedSeats.join(', ')}`,
      `Passengers:       ${booking.passengers.map(p => `${p.name} (${p.age}y, ${p.gender})`).join(', ')}`,
      `Total Fare Paid:  ${fmtMoney(booking.grand || booking.total)}`,
      `Status:           CONFIRMED (PAID)`,
      '====================================================',
      'Have a safe, joyous homecoming! Happy Onam 🌸',
      '===================================================='
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `THIRUVONAM-PASS-${booking.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Digital Boarding Pass downloaded successfully.');
  };

  const shareTicket = () => {
    const text = `🌸 My Thiruvonam Onam Ticket [${booking.id}]: Traveling ${booking.search.from} -> ${booking.search.to} on ${booking.search.date || 'Onam Special'}. Seats: ${booking.selectedSeats.join(', ')}. Happy Onam!`;
    if (navigator.share) {
      navigator.share({
        title: `THIRUVONAM Ticket - ${booking.id}`,
        text
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Boarding pass details copied to clipboard!');
    }
  };

  const printTicket = () => {
    window.print();
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px 20px 80px' }}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="no-print"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 700,
            color: C.green,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            marginBottom: 16
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
      )}

      {/* Kerala Kasavu Boarding Pass Card */}
      <div
        id="ticket-boarding-pass"
        className="ticket-card-print"
        style={{
          background: '#ffffff',
          borderRadius: 20,
          border: `2px solid ${C.gold}`,
          boxShadow: '0 8px 30px rgba(27,77,62,0.14)',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Ticket Top Banner (Emerald & Gold) */}
        <div
          style={{
            background: `linear-gradient(135deg, ${C.greenDark} 0%, ${C.green} 100%)`,
            color: '#fff',
            padding: '20px 22px',
            borderBottom: `3px solid ${C.gold}`
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color={C.gold} />
              <span style={{ fontWeight: 900, letterSpacing: 0.8, fontSize: 16 }}>THIRUVONAM</span>
            </div>
            <span
              style={{
                background: C.gold,
                color: C.greenDark,
                fontSize: 10,
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: 999
              }}
            >
              FESTIVE PASS
            </span>
          </div>
          <div style={{ fontSize: 11, color: C.goldLight, marginTop: 4, letterSpacing: 0.4 }}>
            BOARDING PASS · REF: #{booking.id}
          </div>
        </div>

        {/* Ticket Content */}
        <div style={{ padding: '24px 22px' }}>
          {/* Origin and Destination */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: C.ivory,
              padding: '14px 16px',
              borderRadius: 14,
              border: `1px solid ${C.borderSubtle}`
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, color: C.gray, fontWeight: 700 }}>FROM</div>
              <div style={{ fontWeight: 900, fontSize: 18, color: C.greenDark }}>
                {booking.search.from}
              </div>
              <div style={{ fontSize: 11.5, color: C.gray }}>{booking.trip.depTime}</div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <ArrowRight size={20} color={C.goldDark} />
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10.5, color: C.gray, fontWeight: 700 }}>TO (KERALA)</div>
              <div style={{ fontWeight: 900, fontSize: 18, color: C.greenDark }}>
                {booking.search.to}
              </div>
              <div style={{ fontSize: 11.5, color: C.gray }}>{booking.trip.arrTime}</div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: C.gray, textAlign: 'center', margin: '14px 0 16px' }}>
            <b>{booking.search.date || 'Onam 2026 Special'}</b> · {booking.trip.operator}
          </div>

          {/* Ticket Details Grid */}
          <div
            style={{
              borderTop: `1.5px dashed ${C.border}`,
              paddingTop: 16,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 14,
              fontSize: 12.5
            }}
          >
            <div>
              <div style={{ color: C.gray, fontSize: 11, fontWeight: 700 }}>PRIMARY TRAVELER</div>
              <div style={{ fontWeight: 800, color: C.charcoal, marginTop: 2 }}>
                {booking.passengers[0]?.name || 'Traveler'}
                {booking.passengers.length > 1 && (
                  <span style={{ color: C.goldDark, fontSize: 11 }}> +{booking.passengers.length - 1} more</span>
                )}
              </div>
            </div>

            <div>
              <div style={{ color: C.gray, fontSize: 11, fontWeight: 700 }}>SEAT NUMBERS</div>
              <div style={{ fontWeight: 900, color: C.greenDark, fontSize: 14, marginTop: 2 }}>
                {booking.selectedSeats.join(', ')}
              </div>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ color: C.gray, fontSize: 11, fontWeight: 700 }}>BOARDING HUB</div>
              <div style={{ fontWeight: 800, color: C.charcoal, marginTop: 2 }}>
                {booking.pickup}
              </div>
            </div>
          </div>

          {/* QR Code Verification */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 22,
              paddingTop: 16,
              borderTop: `1px solid ${C.borderSubtle}`
            }}
          >
            <div style={{ padding: 6, border: `1.5px solid ${C.gold}`, borderRadius: 12, background: '#fff' }}>
              <QrMark seed={booking.id} size={118} />
            </div>
            <div style={{ fontSize: 10.5, color: C.gray, marginTop: 8, letterSpacing: 0.5 }}>
              SCAN TO VALIDATE BOARDING AT COACH
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div
        className="no-print"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          marginTop: 20
        }}
      >
        <Btn variant="ghost" icon={Share2} onClick={shareTicket}>
          Share Ticket
        </Btn>
        <Btn variant="ghost" icon={Printer} onClick={printTicket}>
          Print Pass
        </Btn>
        <div style={{ gridColumn: '1 / -1' }}>
          <Btn full icon={Download} onClick={downloadText}>
            Download Boarding Pass (.txt)
          </Btn>
        </div>
      </div>
    </div>
  );
}
