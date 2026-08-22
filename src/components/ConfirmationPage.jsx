import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2, Ticket, ArrowRight, MapPin, Calendar,
  Users, Share2, Sparkles, Download
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Pookalam } from './Pookalam';
import { Btn, Card, Badge } from './CommonUI';

export function ConfirmationPage({
  booking,
  onTicket,
  onJourney
}) {
  useEffect(() => {
    // Launch celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: [C.green, C.gold, '#FFFFFF', '#E7CE7C']
      });
    } catch (e) {
      // safe fallback
    }
  }, []);

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 20px 80px', textAlign: 'center' }}>
      <StepIndicator current={7} />

      {/* Spinning Pookalam Header */}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '16px 0 8px' }}>
        <Pookalam size={150} spin speed={24} />
      </div>

      <Badge tone="emerald" size="lg">
        <Sparkles size={13} color={C.gold} /> BOOKING CONFIRMED
      </Badge>

      <h2
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 'clamp(26px, 4.5vw, 34px)',
          fontWeight: 900,
          color: C.greenDark,
          margin: '12px 0 4px',
          letterSpacing: '-0.01em'
        }}
      >
        You're Going Home! 🏡
      </h2>
      <p style={{ fontSize: 14.5, color: C.gray, marginBottom: 24 }}>
        Your seat reservations for Onam 2026 are locked and confirmed.
      </p>

      {/* Confirmation Summary Card */}
      <Card style={{ padding: '24px 22px', textAlign: 'left', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 12 }}>
          <div>
            <div style={{ fontSize: 11, color: C.gray, fontWeight: 700 }}>BOOKING REFERENCE ID</div>
            <div style={{ fontWeight: 900, fontSize: 18, color: C.greenDark, letterSpacing: 0.5 }}>
              {booking.id}
            </div>
          </div>
          <Badge tone="green">Paid & Confirmed</Badge>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
          {[
            ['Route', `${booking.search.from} → ${booking.search.to}`],
            ['Travel Date', booking.search.date || 'Onam Special'],
            ['Carrier', booking.trip.operator],
            ['Scheduled Departure', `${booking.trip.depTime} (${booking.trip.pickup})`],
            ['Passengers', booking.passengers.map(p => p.name).join(', ')],
            ['Allocated Seats', booking.selectedSeats.join(', ')],
            ['Boarding Hub', booking.pickup],
            ['Total Fare Paid', fmtMoney(booking.grand || booking.total)],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: `1px solid ${C.borderSubtle}`
              }}
            >
              <span style={{ color: C.gray }}>{label}</span>
              <span style={{ fontWeight: 700, color: C.charcoal, textAlign: 'right', maxWidth: '60%' }}>
                {value}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn size="lg" onClick={onJourney} iconRight={ArrowRight}>
          Track Live Journey
        </Btn>
        <Btn size="lg" variant="ghost" onClick={onTicket} icon={Ticket}>
          View Digital Boarding Pass
        </Btn>
      </div>
    </div>
  );
}
