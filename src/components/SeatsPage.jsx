import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft, Clock, ShieldCheck, Users, Info, Sparkles, Check, Loader2, Radio, AlertCircle
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney, pad } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Badge } from './CommonUI';
import {
  supabase,
  getTripUUID,
  fetchTripSeatStates,
  subscribeToTripSeatLocks,
  lockSeatAtomic,
  releaseSeatAtomic
} from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

function SeatMap({ seats, bookedSeats, selected, onToggle }) {
  const rows = {};
  seats.forEach(s => {
    rows[s.row] = rows[s.row] || [];
    rows[s.row].push(s);
  });

  const getSeatStatus = (s) => {
    const seatKey = String(s.seat_number || s.id || '').trim().toUpperCase();

    // 1. Check if booked in database for this trip
    if (bookedSeats[seatKey]) {
      return 'booked'; // Red / Disabled
    }

    // 2. Check if selected by current user in this session
    if (selected.includes(seatKey) || (s.id && selected.includes(s.id))) {
      return 'selected'; // Gold / Yellow
    }

    // 3. Otherwise available
    return 'available'; // Green
  };

  const getSeatStyle = (status) => {
    switch (status) {
      case 'selected':
        return {
          background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 100%)',
          border: '2px solid #8A6A0F',
          color: '#064E3B',
          transform: 'scale(1.08)',
          boxShadow: '0 0 16px rgba(212, 175, 55, 0.65)',
          cursor: 'pointer'
        };
      case 'booked':
        return {
          background: '#FEE2E2',
          border: '1.5px solid #EF4444',
          color: '#DC2626',
          cursor: 'not-allowed',
          transform: 'none',
          opacity: 0.85
        };
      case 'available':
      default:
        return {
          background: '#FFFFFF',
          border: '1.5px solid #059669',
          color: '#064E3B',
          cursor: 'pointer',
          transform: 'scale(1)'
        };
    }
  };

  return (
    <div style={{ userSelect: 'none', position: 'relative' }}>
      {/* Bus Front Indicator */}
      <div
        style={{
          background: '#ECFDF5',
          padding: '8px 14px',
          borderRadius: 10,
          fontSize: 11.5,
          color: '#064E3B',
          fontWeight: 800,
          marginBottom: 20,
          textAlign: 'center',
          letterSpacing: 0.8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          border: '1px solid rgba(5, 150, 105, 0.25)'
        }}
      >
        <span>🚗 FRONT CABIN / DRIVER CONSOLE</span>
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
            {rows[r].map((s, ci) => {
              const status = getSeatStatus(s);
              const seatNum = s.seat_number || s.id;
              const isBooked = status === 'booked';

              return (
                <React.Fragment key={s.id || seatNum}>
                  {ci === 2 && (
                    <div
                      style={{
                        width: 24,
                        textAlign: 'center',
                        fontSize: 10,
                        color: C.gray,
                        fontWeight: 700
                      }}
                    >
                      AISLE
                    </div>
                  )}

                  <button
                    type="button"
                    id={`seat-${seatNum}`}
                    onClick={() => !isBooked && onToggle(s)}
                    disabled={isBooked}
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
                      ...getSeatStyle(status)
                    }}
                    title={
                      isBooked
                        ? `Seat ${seatNum} is booked / unavailable`
                        : status === 'selected'
                        ? `Seat ${seatNum} (Selected by you — Click to deselect)`
                        : `Seat ${seatNum} (Available — Click to select)`
                    }
                  >
                    <span>{seatNum}</span>
                    {s.type === 'sleeper' && (
                      <span style={{ fontSize: 8, opacity: 0.8 }}>BERTH</span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend with Color Codes */}
      <div
        style={{
          display: 'flex',
          gap: 18,
          justifyContent: 'center',
          marginTop: 26,
          flexWrap: 'wrap',
          borderTop: `1px solid ${C.border}`,
          paddingTop: 16
        }}
      >
        {[
          { label: 'Available (🟢)', bg: '#FFFFFF', border: '#059669', color: '#064E3B' },
          { label: 'My Selected Seat (🟡)', bg: '#FDE047', border: '#8A6A0F', color: '#064E3B' },
          { label: 'Booked / Unavailable (🔴)', bg: '#FEE2E2', border: '#EF4444', color: '#DC2626' }
        ].map(item => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 12,
              color: C.charcoal,
              fontWeight: 700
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
  const { user } = useAuth();
  const [bookedSeats, setBookedSeats] = useState({});
  const [isLoadingSeats, setIsLoadingSeats] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState('connected');

  const tripIdentifier = trip?.id || trip;

  // 1. Fetch initial booked seats directly from Supabase for this trip
  useEffect(() => {
    let isMounted = true;
    setIsLoadingSeats(true);

    async function loadBookedSeats() {
      try {
        const states = await fetchTripSeatStates(tripIdentifier);
        if (isMounted) {
          setBookedSeats(states || {});

          // Remove any locally selected seats that are already booked in Supabase
          setSelected(prev =>
            prev.filter(seatId => {
              const seatKey = String(seatId).trim().toUpperCase();
              return !(states || {})[seatKey];
            })
          );

          setIsLoadingSeats(false);
        }
      } catch (err) {
        console.warn('[Seat] Error loading booked seats:', err);
        if (isMounted) {
          setIsLoadingSeats(false);
        }
      }
    }

    loadBookedSeats();

    // 2. Realtime subscription to receive bookings from other users instantly
    const channel = subscribeToTripSeatLocks(
      tripIdentifier,
      (payload) => {
        if (!isMounted) return;

        // When a new booking/passenger event arrives, refresh the seat states from DB
        fetchTripSeatStates(tripIdentifier).then(latestStates => {
          if (isMounted && latestStates) {
            setBookedSeats(latestStates);

            // If a seat that this user currently selected was just booked by another user
            setSelected(prev => {
              const remaining = prev.filter(seatId => {
                const seatKey = String(seatId).trim().toUpperCase();
                if (latestStates[seatKey]) {
                  showToast(`Seat ${seatKey} was just booked by another traveler.`, 'warn');
                  return false;
                }
                return true;
              });
              return remaining;
            });
          }
        });
      },
      (status) => {
        if (!isMounted) return;
        if (status === 'SUBSCRIBED') setRealtimeStatus('connected');
      }
    );

    return () => {
      isMounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [tripIdentifier, setSelected, showToast]);

  const totalFare = (trip.price || 1200) * selected.length;

  // 3. Toggle Seat Click Handler
  const toggleSeat = (seatItem) => {
    const seatNum = String(seatItem?.seat_number || seatItem?.id || seatItem || '').trim().toUpperCase();

    // If seat is already booked in database, ignore
    if (bookedSeats[seatNum]) {
      showToast(`Seat ${seatNum} is already booked. Please choose another seat.`, 'warn');
      return;
    }

    // If seat is already selected, deselect it
    if (selected.includes(seatNum)) {
      setSelected(prev => prev.filter(id => id !== seatNum));
      showToast(`Seat ${seatNum} deselected.`);
      return;
    }

    // Check passenger count quota
    if (selected.length >= need) {
      showToast(`You have searched for ${need} passenger${need > 1 ? 's' : ''}. Deselect a seat to change.`, 'warn');
      return;
    }

    // Select seat
    setSelected(prev => [...prev, seatNum]);
    showToast(`Seat ${seatNum} selected.`);
  };

  // 4. Continue to Passenger Details
  const handleContinueBooking = async () => {
    if (selected.length !== need) {
      showToast(`Please select ${need - selected.length} more seat${need - selected.length > 1 ? 's' : ''}.`, 'warn');
      return;
    }

    setIsSubmitting(true);

    try {
      // Re-verify that none of the selected seats were booked in Supabase while viewing
      const latestStates = await fetchTripSeatStates(tripIdentifier);
      const conflict = selected.find(seatId => latestStates[String(seatId).trim().toUpperCase()]);

      if (conflict) {
        showToast(`Seat ${conflict} was just booked. Please select an available seat.`, 'warn');
        setBookedSeats(latestStates);
        setSelected(prev => prev.filter(s => s !== conflict));
        setIsSubmitting(false);
        return;
      }

      onContinue(totalFare);
    } catch (err) {
      onContinue(totalFare);
    } finally {
      setIsSubmitting(false);
    }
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
          color: '#164A32',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          marginBottom: 10
        }}
      >
        <ArrowLeft size={16} /> Back to Search Results
      </button>

      {/* Header with Connection Status */}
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
          <h1
            style={{
              fontFamily: FONT_HEADING,
              fontSize: '1.75rem',
              fontWeight: 900,
              color: '#164A32',
              margin: '0 0 4px 0'
            }}
          >
            Select Your Seats
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.charcoal }}>
            <span>{trip.operator} · {trip.busType || trip.type || 'AC Sleeper'}</span>
            <span style={{ color: '#D4AF37' }}>●</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#059669', fontWeight: 800, fontSize: 12 }}>
              <Radio size={12} style={{ animation: 'tvn-pulse 2s infinite' }} />
              Live seat availability active
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout: Seat Map & Sticky Booking Summary */}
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
        <Card style={{ padding: '28px 20px', background: '#FFFFFF', border: '1.5px solid rgba(212, 175, 55, 0.35)' }}>
          <SeatMap
            seats={seats}
            bookedSeats={bookedSeats}
            selected={selected}
            onToggle={toggleSeat}
          />
        </Card>

        {/* Desktop Sticky Summary Card */}
        <div className="tvn-desktop-only">
          <Card style={{ padding: 22, position: 'sticky', top: 80, background: '#FFFFFF', border: '1.5px solid rgba(212, 175, 55, 0.35)' }}>
            <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, color: '#164A32' }}>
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
                <b style={{ color: selected.length > 0 ? '#164A32' : C.gray }}>
                  {selected.length > 0 ? selected.join(', ') : 'None selected'}
                </b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: C.gray }}>Passengers Needed:</span>
                <b style={{ color: selected.length === need ? '#059669' : C.charcoal }}>
                  {selected.length} of {need}
                </b>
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
                color: '#164A32'
              }}
            >
              <span>Subtotal</span>
              <span>{fmtMoney(totalFare)}</span>
            </div>

            <div style={{ marginTop: 18 }}>
              <Btn
                full
                size="lg"
                disabled={selected.length !== need || isSubmitting}
                onClick={handleContinueBooking}
              >
                {isSubmitting ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Loader2 size={16} style={{ animation: 'tvn-spin-fast 1s linear infinite' }} />
                    Verifying…
                  </span>
                ) : selected.length === need ? (
                  'Continue to Passengers'
                ) : (
                  `Select ${need - selected.length} more seat${need - selected.length > 1 ? 's' : ''}`
                )}
              </Btn>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Fixed Bottom Bar */}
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
          <div style={{ fontWeight: 900, fontSize: 17, color: '#164A32' }}>
            {fmtMoney(totalFare)}
          </div>
          <div style={{ fontSize: 11, color: C.gray }}>
            {selected.length}/{need} seats ({selected.join(', ') || 'none'})
          </div>
        </div>

        <Btn
          disabled={selected.length !== need || isSubmitting}
          onClick={handleContinueBooking}
        >
          {isSubmitting ? 'Locking…' : 'Continue'}
        </Btn>
      </div>
    </div>
  );
}
