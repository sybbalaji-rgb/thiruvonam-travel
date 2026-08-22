import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Clock, ShieldCheck, Users, Info, Sparkles, Check
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney, pad } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Badge } from './CommonUI';

function SeatMap({ seats, selected, onToggle }) {
  const rows = {};
  seats.forEach(s => {
    rows[s.row] = rows[s.row] || [];
    rows[s.row].push(s);
  });

  const getSeatStyle = (s) => {
    const isSelected = selected.includes(s.id);
    const isBooked = s.status === 'booked';

    if (isSelected) {
      return {
        background: `linear-gradient(135deg, ${C.gold} 0%, #D8AF2F 100%)`,
        border: `2px solid #8A6A0F`,
        color: C.greenDark,
        transform: 'scale(1.08)',
        boxShadow: '0 0 12px rgba(201, 162, 39, 0.45)'
      };
    }
    if (isBooked) {
      return {
        background: '#EAE5D8',
        border: '1.5px solid #D5CEBE',
        color: '#A89E8D',
        cursor: 'not-allowed',
        transform: 'none'
      };
    }
    return {
      background: '#FFFFFF',
      border: `1.5px solid ${C.green}`,
      color: C.greenDark,
      cursor: 'pointer',
      transform: 'scale(1)'
    };
  };

  return (
    <div style={{ userSelect: 'none' }}>
      {/* Bus Front Indicator */}
      <div
        style={{
          background: C.greenSoft,
          padding: '8px 14px',
          borderRadius: 8,
          fontSize: 11.5,
          color: C.greenDark,
          fontWeight: 800,
          marginBottom: 20,
          textAlign: 'center',
          letterSpacing: 0.8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8
        }}
      >
        <span>🚗 FRONT CABIN / DRIVER</span>
      </div>

      {/* Seat Rows Grid */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          alignItems: 'center'
        }}
      >
        {Object.keys(rows).map(r => (
          <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {rows[r].map((s, ci) => (
              <React.Fragment key={s.id}>
                {ci === 2 && (
                  <div
                    style={{
                      width: 24,
                      textAlign: 'center',
                      fontSize: 10,
                      color: C.grayLight,
                      fontWeight: 700
                    }}
                  >
                    AISLE
                  </div>
                )}

                <button
                  type="button"
                  id={`seat-${s.id}`}
                  onClick={() => s.status !== 'booked' && onToggle(s.id)}
                  disabled={s.status === 'booked'}
                  style={{
                    width: s.type === 'sleeper' ? 44 : 38,
                    height: s.type === 'sleeper' ? 36 : 38,
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 800,
                    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...getSeatStyle(s)
                  }}
                >
                  <span>{s.id}</span>
                  {s.type === 'sleeper' && (
                    <span style={{ fontSize: 8, opacity: 0.8 }}>BERTH</span>
                  )}
                </button>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: 20,
          justifyContent: 'center',
          marginTop: 26,
          flexWrap: 'wrap',
          borderTop: `1px solid ${C.border}`,
          paddingTop: 16
        }}
      >
        {[
          { label: 'Available', bg: '#fff', border: C.green, color: C.green },
          { label: 'Selected', bg: C.gold, border: '#8A6A0F', color: C.greenDark },
          { label: 'Booked', bg: '#EAE5D8', border: '#D5CEBE', color: '#A89E8D' }
        ].map(item => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 12,
              color: C.charcoal,
              fontWeight: 600
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 5,
                background: item.bg,
                border: `1.5px solid ${item.border}`
              }}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SeatsPage({
  trip,
  seats,
  setSeats,
  selected,
  setSelected,
  need,
  onContinue,
  onBack,
  showToast
}) {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes hold

  // Countdown timer for seat hold
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulated live competitor booking
  useEffect(() => {
    const t = setTimeout(() => {
      setSeats(prev => {
        const avail = prev.filter(s => s.status === 'available' && !selected.includes(s.id));
        if (!avail.length) return prev;
        const randomSeat = avail[Math.floor(Math.random() * avail.length)];
        showToast(`Seat ${randomSeat.id} was just booked by another homebound traveler.`, 'warn');
        return prev.map(s => (s.id === randomSeat.id ? { ...s, status: 'booked' } : s));
      });
    }, 6000);
    return () => clearTimeout(t);
  }, [trip?.id, selected]);

  const totalFare = trip.price * selected.length;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  const toggleSeat = (id) => {
    setSelected(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      }
      if (prev.length >= need) {
        showToast(`You have searched for ${need} passenger${need > 1 ? 's' : ''}. Deselect a seat to change.`, 'warn');
        return prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '24px 20px 100px' }}>
      <StepIndicator current={3} />

      <button
        type="button"
        onClick={onBack}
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
          marginBottom: 10
        }}
      >
        <ArrowLeft size={16} /> Back to Search Results
      </button>

      {/* Header with 5-minute Hold Pill */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 24,
              fontWeight: 900,
              color: C.greenDark,
              margin: '0 0 2px'
            }}
          >
            Select Your Seats
          </h2>
          <div style={{ fontSize: 13.5, color: C.gray }}>
            {trip.operator} · {trip.pickup} → {trip.drop}
          </div>
        </div>

        {/* Hold Countdown Badge */}
        <div
          style={{
            background: C.goldSoft,
            border: `1.5px solid ${C.gold}`,
            padding: '6px 14px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 800,
            fontSize: 13,
            color: C.greenDark
          }}
        >
          <Clock size={15} color={C.goldDark} />
          <span>Hold Timer: {pad(mins)}:{pad(secs)}</span>
        </div>
      </div>

      {/* Grid Layout: Seat Map & Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 320px',
          gap: 24,
          alignItems: 'start'
        }}
        className="tvn-seats-grid"
      >
        {/* Seat Map Card */}
        <Card style={{ padding: '28px 20px' }}>
          <SeatMap seats={seats} selected={selected} onToggle={toggleSeat} />
        </Card>

        {/* Desktop Sticky Summary Card */}
        <div className="tvn-desktop-only">
          <Card style={{ padding: 22, position: 'sticky', top: 80 }}>
            <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, color: C.greenDark }}>
              Booking Summary
            </div>

            <div style={{ fontSize: 13.5, fontWeight: 700, color: C.charcoal }}>
              {trip.operator}
            </div>
            <div style={{ fontSize: 12.5, color: C.gray, marginBottom: 14 }}>
              {trip.depTime} → {trip.arrTime}
            </div>

            <div
              style={{
                background: C.ivory,
                padding: '12px 14px',
                borderRadius: 10,
                marginBottom: 16,
                fontSize: 13
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: C.gray }}>Selected Seats:</span>
                <b style={{ color: C.greenDark }}>{selected.join(', ') || 'None selected'}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: C.gray }}>Passengers Needed:</span>
                <b>{selected.length} of {need}</b>
              </div>
            </div>

            <div
              style={{
                borderTop: `1px solid ${C.border}`,
                paddingTop: 14,
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 900,
                fontSize: 19,
                color: C.greenDark
              }}
            >
              <span>Subtotal</span>
              <span>{fmtMoney(totalFare)}</span>
            </div>

            <div style={{ marginTop: 18 }}>
              <Btn
                full
                size="lg"
                disabled={selected.length !== need}
                onClick={() => onContinue(totalFare)}
              >
                {selected.length === need
                  ? 'Continue to Passengers'
                  : `Select ${need - selected.length} more seat${need - selected.length > 1 ? 's' : ''}`}
              </Btn>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Fixed Bottom Checkout Bar */}
      <div
        className="tvn-mobile-only"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#fff',
          borderTop: `1px solid ${C.border}`,
          padding: '12px 18px',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          zIndex: 90,
          boxShadow: '0 -4px 12px rgba(0,0,0,0.06)'
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: 17, color: C.greenDark }}>
            {fmtMoney(totalFare)}
          </div>
          <div style={{ fontSize: 11, color: C.gray }}>
            {selected.length}/{need} seats ({selected.join(', ') || 'none'})
          </div>
        </div>

        <Btn
          disabled={selected.length !== need}
          onClick={() => onContinue(totalFare)}
        >
          Continue
        </Btn>
      </div>
    </div>
  );
}
