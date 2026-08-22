import React, { useState, useEffect } from 'react';
import {
  Clock, Check, ArrowRight, MapPin, RefreshCw, UserPlus,
  Share2, Trash2, Ticket, Sparkles, Navigation, AlertTriangle, Search, Loader2
} from 'lucide-react';
import { C, FONT_HEADING, pad } from '../data/mockData';
import { Pookalam } from './Pookalam';
import { Card, Btn, Badge } from './CommonUI';
import { supabase } from '../lib/supabase';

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
  const [fetchedBooking, setFetchedBooking] = useState(null);
  const [lookupCode, setLookupCode] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Auto-check for stored booking in localStorage if active booking is null
  useEffect(() => {
    if (!booking && !fetchedBooking) {
      const savedCode = localStorage.getItem('TVN_LAST_BOOKING_CODE');
      if (savedCode) {
        searchSupabaseBooking(savedCode, true);
      }
    }
  }, [booking, fetchedBooking]);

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
        .eq('booking_code', code)
        .single();

      if (error || !bData) {
        if (!isAuto) showToast('No booking found with this reference code.', 'warn');
        setIsSearching(false);
        return;
      }

      // Fetch passenger records for this booking
      const { data: pData } = await supabase
        .from('passengers')
        .select('*')
        .eq('booking_id', bData.id);

      const resolvedBooking = {
        id: bData.booking_code,
        search: {
          from: bData.route_from || 'Bengaluru',
          to: bData.route_to || 'Kochi',
          date: bData.travel_date || '2026-08-26'
        },
        trip: {
          operator: bData.carrier_name || 'KSRTC Swift Premium',
          depTime: '10:30 PM',
          arrTime: '07:15 AM',
          pickup: bData.pickup_point || 'Silk Board Hub'
        },
        selectedSeats: bData.selected_seats || [],
        passengers: pData || [{ name: bData.customer_name || 'Traveler' }],
        pickup: bData.pickup_point || 'Silk Board Hub',
        total: bData.total_amount || 1250,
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
            placeholder="e.g. TVN-8X9Y2"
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
  const depTimeStr = activeBooking.trip?.depTime || '21:00';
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
          {activeBooking.search?.date || 'Onam Special'} · Seats: <b>{activeBooking.selectedSeats?.join(', ') || '12A'}</b> · Hub: <b>{activeBooking.pickup}</b>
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
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: isDone || isActive ? C.green : '#E8E2D2',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 800,
                      boxShadow: isActive ? '0 0 10px rgba(27,77,62,0.4)' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isDone ? <Check size={12} strokeWidth={3} /> : idx + 1}
                  </div>
                  <div
                    style={{
                      fontSize: 9.5,
                      color: isActive ? C.greenDark : isDone ? C.charcoal : C.gray,
                      fontWeight: isActive ? 800 : 500,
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
                      height: 3,
                      flex: 1,
                      background: idx < statusIdx ? C.green : '#E8E2D2',
                      marginBottom: 20,
                      transition: 'background 0.3s ease'
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {statusIdx < STATUS_STEPS.length - 1 && (
          <div style={{ textAlign: 'center', marginTop: 14, borderTop: `1px solid ${C.borderSubtle}`, paddingTop: 14 }}>
            <Btn
              size="sm"
              variant="subtle"
              icon={RefreshCw}
              onClick={handleNextStatus}
            >
              Advance to Next Status: {STATUS_STEPS[statusIdx + 1]}
            </Btn>
          </div>
        )}
      </Card>

      {/* 3. Journey Route Progress Timeline */}
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: C.greenDark, marginBottom: 12 }}>
          Voyage Route Milestones
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: C.gray,
            background: C.ivory,
            padding: '12px 14px',
            borderRadius: 10
          }}
        >
          {['Departure Hub', 'Highway Express', 'Kerala Border (Walayar)', 'Home Destination'].map((m, i) => (
            <React.Fragment key={i}>
              <div style={{ fontWeight: 600, color: i === 0 ? C.greenDark : C.charcoal, textAlign: 'center' }}>
                {m}
              </div>
              {i < 3 && <ArrowRight size={14} color={C.goldDark} />}
            </React.Fragment>
          ))}
        </div>
      </Card>

      {/* 4. Action Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Btn variant="ghost" icon={Ticket} onClick={onTicket}>
          Digital Pass
        </Btn>
        <Btn variant="ghost" icon={MapPin} onClick={onPickup}>
          Change Hub
        </Btn>
        <Btn
          variant="ghost"
          icon={UserPlus}
          onClick={() => showToast('Companion tracking invitation link created.')}
        >
          Add Companion
        </Btn>
        <Btn
          variant="ghost"
          icon={Share2}
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            showToast('Live tracking link copied to clipboard.');
          }}
        >
          Share Live ETA
        </Btn>
        <div style={{ gridColumn: '1 / -1', marginTop: 4 }}>
          <Btn full variant="danger" icon={Trash2} onClick={onCancel}>
            Cancel Booking
          </Btn>
        </div>
      </div>
    </div>
  );
}
