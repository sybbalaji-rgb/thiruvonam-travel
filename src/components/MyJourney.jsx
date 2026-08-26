import React, { useState, useEffect } from 'react';
import {
  Clock, Check, ArrowRight, MapPin, RefreshCw, UserPlus,
  Share2, Trash2, Ticket, Sparkles, Navigation, AlertTriangle, Search, Loader2
} from 'lucide-react';
import { C, FONT_HEADING, pad } from '../data/mockData';
import { Pookalam } from './Pookalam';
import { Card, Btn, Badge } from './CommonUI';
import { supabase, fetchUserBookings, cancelBookingInDb } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export const STATUS_STEPS = [
  'Booking Confirmed',
  'Pickup Confirmed',
  'Boarding',
  'On The Way',
  'Arrived Home'
];

function CountdownClock({ targetDate }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const diff = Math.max(0, targetDate - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);

  return (
    <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
      {[
        [d, 'DAYS'],
        [h, 'HOURS'],
        [m, 'MINUTES'],
        [s, 'SECONDS']
      ].map(([val, label]) => (
        <div
          key={label}
          style={{
            background: C.ivory,
            border: `1px solid ${C.borderSubtle}`,
            padding: '10px 14px',
            borderRadius: 12,
            minWidth: 64,
            textAlign: 'center'
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 24, color: C.greenDark, lineHeight: 1 }}>
            {pad(val)}
          </div>
          <div style={{ fontSize: 9.5, color: C.gray, fontWeight: 800, marginTop: 4, letterSpacing: 0.5 }}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MyJourney({
  booking,
  statusIdx,
  setStatusIdx,
  onTicket,
  onPickup,
  onCancel,
  showToast,
  go
}) {
  const { user } = useAuth();
  const [fetchedBooking, setFetchedBooking] = useState(null);
  const [lookupCode, setLookupCode] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Auto-fetch user bookings from Supabase
  useEffect(() => {
    let isMounted = true;

    async function loadUserJourney() {
      if (!booking && user) {
        const userBookings = await fetchUserBookings(user.id || user.email);
        if (isMounted && userBookings && userBookings.length > 0) {
          const latest = userBookings[0];
          setFetchedBooking({
            id: latest.booking_reference || latest.booking_code,
            search: {
              from: latest.route_from || 'Bengaluru',
              to: latest.route_to || 'Kochi',
              date: latest.travel_date || '2026-08-26'
            },
            trip: {
              operator: latest.carrier_name || 'KSRTC Swift Garuda Maharaja AC',
              depTime: '20:30',
              arrTime: '06:00',
              pickup: latest.pickup_point || 'Silk Board Hub'
            },
            selectedSeats: Array.isArray(latest.selected_seats) ? latest.selected_seats : [latest.selected_seats || '4D'],
            passengers: [{ name: latest.customer_name || user.name || 'Traveler', phone: latest.customer_phone }],
            pickup: latest.pickup_point || 'Silk Board Hub',
            total: latest.total_amount,
            status: latest.booking_status
          });
        }
      }
    }

    loadUserJourney();

    return () => {
      isMounted = false;
    };
  }, [booking, user]);

  const searchSupabaseBooking = async (codeToSearch, isAuto = false) => {
    const code = (codeToSearch || lookupCode || '').trim().toUpperCase();
    if (!code) {
      if (!isAuto) showToast('Please enter a booking reference code.', 'warn');
      return;
    }

    setIsSearching(true);
    try {
      const { data: bData, error } = await supabase
        .from('bookings')
        .select('*')
        .or(`booking_reference.eq.${code},booking_code.eq.${code}`)
        .maybeSingle();

      if (error || !bData) {
        if (!isAuto) showToast('No booking found with this reference code.', 'warn');
        setIsSearching(false);
        return;
      }

      const resolvedBooking = {
        id: bData.booking_reference || bData.booking_code,
        search: {
          from: bData.route_from || 'Bengaluru',
          to: bData.route_to || 'Kochi',
          date: bData.travel_date || '2026-08-26'
        },
        trip: {
          operator: bData.carrier_name || 'KSRTC Swift Premium',
          depTime: '20:30',
          arrTime: '06:00',
          pickup: bData.pickup_point || 'Silk Board Hub'
        },
        selectedSeats: Array.isArray(bData.selected_seats) ? bData.selected_seats : [bData.selected_seats || '4D'],
        passengers: [{ name: bData.customer_name || 'Traveler' }],
        pickup: bData.pickup_point || 'Silk Board Hub',
        total: bData.total_amount || 1350,
        status: bData.booking_status || 'Confirmed'
      };

      setFetchedBooking(resolvedBooking);
      if (!isAuto) showToast(`Loaded booking ${code} from Supabase!`);
    } catch (err) {
      console.warn('Supabase booking lookup error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const activeBooking = booking || fetchedBooking;

  if (!activeBooking) {
    return (
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>
        <Pookalam size={110} opacity={0.6} spin speed={36} />
        <h3
          style={{
            fontFamily: FONT_HEADING,
            fontWeight: 900,
            fontSize: 22,
            color: C.greenDark,
            marginTop: 18,
            marginBottom: 6
          }}
        >
          No Active Journey Right Now
        </h3>
        <p style={{ fontSize: 13.5, color: C.gray, maxWidth: 380, margin: '0 auto 24px' }}>
          Have an existing Onam ticket? Enter your booking reference code to track live journey ETA and pickup points.
        </p>

        {/* Booking Code Lookup Input */}
        <div style={{ display: 'flex', gap: 8, maxWidth: 360, margin: '0 auto 20px' }}>
          <input
            style={{
              flex: 1,
              padding: '12px 14px',
              borderRadius: 12,
              border: `1.5px solid ${C.border}`,
              fontSize: 14,
              textTransform: 'uppercase',
              fontWeight: 700,
              outline: 'none'
            }}
            placeholder="e.g. ONM-2026-ABC123"
            value={lookupCode}
            onChange={e => setLookupCode(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && searchSupabaseBooking()}
          />
          <Btn onClick={() => searchSupabaseBooking()} disabled={isSearching}>
            {isSearching ? <Loader2 size={16} style={{ animation: 'tvn-spin-fast 1s linear infinite' }} /> : <Search size={16} />}
          </Btn>
        </div>

        <Btn size="lg" onClick={() => go('landing')}>
          Plan a New Journey Home
        </Btn>
      </div>
    );
  }

  // Departure target date calculation
  const travelDateStr = activeBooking.search?.date || '2026-08-26';
  const depTimeStr = activeBooking.trip?.depTime || '20:30';
  const targetTime = new Date(`${travelDateStr}T${depTimeStr}:00`).getTime() || Date.now() + 86400000 * 2.5;

  const handleNextStatus = () => {
    if (statusIdx < STATUS_STEPS.length - 1) {
      const nextIdx = statusIdx + 1;
      setStatusIdx(nextIdx);
      showToast(`Journey status updated: ${STATUS_STEPS[nextIdx]}`);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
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
            Live Journey Tracker
          </h2>
          <div style={{ fontSize: 12, color: C.gray }}>
            Reference ID: <b style={{ color: C.greenDark }}>{activeBooking.id}</b>
          </div>
        </div>
        <Badge tone="green">Active Voyage</Badge>
      </div>

      {/* 1. Countdown Card */}
      <Card style={{ padding: '24px 20px', textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: C.gray, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 12 }}>
          TIME UNTIL DEPARTURE
        </div>
        <CountdownClock targetDate={targetTime} />
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 15, color: C.charcoal }}>
          {activeBooking.search?.from} → {activeBooking.search?.to}
        </div>
        <div style={{ fontSize: 12.5, color: C.gray, marginTop: 2 }}>
          {activeBooking.search?.date || 'Onam Special'} · Seats: <b>{activeBooking.selectedSeats?.join(', ') || '4D'}</b> · Hub: <b>{activeBooking.pickup}</b>
        </div>
      </Card>

      {/* 2. Live 5-Stage Status Stepper */}
      <Card style={{ padding: 22, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <span style={{ fontWeight: 800, fontSize: 14.5, color: C.greenDark }}>
            Current Status
          </span>
          <span style={{ fontSize: 11.5, color: C.goldDark, fontWeight: 700 }}>
            Live GPS Sync
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', padding: '4px 0 10px' }}>
          {STATUS_STEPS.map((s, idx) => {
            const isDone = idx < statusIdx;
            const isActive = idx === statusIdx;

            return (
              <React.Fragment key={s}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: isDone ? C.green : isActive ? '#D4AF37' : '#F3F4F6',
                      color: isDone || isActive ? '#fff' : C.gray,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 12,
                      border: isActive ? '3px solid #164A32' : 'none',
                      zIndex: 2
                    }}
                  >
                    {isDone ? <Check size={16} /> : idx + 1}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: isActive ? 800 : 600,
                      color: isActive ? '#164A32' : C.gray,
                      marginTop: 6,
                      textAlign: 'center',
                      lineHeight: 1.2
                    }}
                  >
                    {s}
                  </div>
                </div>

                {idx < STATUS_STEPS.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      height: 3,
                      background: idx < statusIdx ? C.green : '#E5E7EB',
                      marginBottom: 16
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: C.gray }}>
            Simulate journey progress:
          </span>
          <Btn size="sm" variant="subtle" onClick={handleNextStatus} disabled={statusIdx >= STATUS_STEPS.length - 1}>
            Advance Step ➔
          </Btn>
        </div>
      </Card>

      {/* 3. Action Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Btn full variant="subtle" icon={Ticket} onClick={onTicket}>
          View Boarding Pass
        </Btn>
        <Btn
          full
          variant="ghost"
          icon={Trash2}
          onClick={() => {
            if (window.confirm('Are you sure you want to cancel this booking in Supabase?')) {
              cancelBookingInDb(activeBooking.id, activeBooking.trip?.id, activeBooking.selectedSeats);
              onCancel();
            }
          }}
          style={{ color: C.error }}
        >
          Cancel Booking
        </Btn>
      </div>
    </div>
  );
}
