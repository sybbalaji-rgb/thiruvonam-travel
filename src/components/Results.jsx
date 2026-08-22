import React, { useMemo } from 'react';
import {
  Bus, Train, Star, Wifi, Snowflake, Zap, ArrowRight,
  Clock, ShieldCheck, Filter, RotateCcw, AlertTriangle, ChevronRight
} from 'lucide-react';
import { C, FONT_HEADING, shadow, shadowLg, fmtMoney } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Badge, Field } from './CommonUI';

const AMENITY_ICONS = {
  ac: { icon: Snowflake, label: 'A/C' },
  charging: { icon: Zap, label: 'Charging' },
  wifi: { icon: Wifi, label: 'Wi-Fi' },
  blanket: { icon: ShieldCheck, label: 'Blanket' },
  water: { icon: ShieldCheck, label: 'Water' },
  live_tracking: { icon: Clock, label: 'GPS' },
};

export function ResultCard({ trip, onChoose, onDetails, isBest }) {
  const Icon = trip.mode === 'bus' ? Bus : Train;
  const isUrgentSeats = trip.seatsLeft <= 5;

  return (
    <Card
      id={`trip-card-${trip.id}`}
      style={{
        padding: '20px 22px',
        borderColor: isBest ? C.gold : C.border,
        borderWidth: isBest ? 2 : 1,
        position: 'relative',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        background: isBest ? 'linear-gradient(180deg, #FFFDF8 0%, #FFFFFF 100%)' : '#FFFFFF'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = shadowLg;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = shadow;
      }}
    >
      {/* Best Match Ribbon */}
      {isBest && (
        <div style={{ position: 'absolute', top: -11, left: 20 }}>
          <Badge tone="gold" size="sm">★ TOP RECOMMENDED MATCH</Badge>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center'
        }}
      >
        {/* Left Info */}
        <div style={{ flex: 1, minWidth: 260 }}>
          {/* Operator Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: trip.mode === 'bus' ? C.greenSoft : C.goldSoft,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Icon size={18} color={trip.mode === 'bus' ? C.green : C.goldDark} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: C.charcoal }}>
                {trip.operator}
              </div>
              <div style={{ fontSize: 11.5, color: C.gray }}>
                {trip.busType || (trip.mode === 'train' ? `Train #${trip.trainNo}` : 'Express Service')}
              </div>
            </div>
          </div>

          {/* Timing Grid */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginTop: 16,
              background: C.ivory,
              padding: '12px 14px',
              borderRadius: 12
            }}
          >
            {/* Departure */}
            <div style={{ minWidth: 70 }}>
              <div style={{ fontWeight: 900, fontSize: 20, color: C.greenDark }}>
                {trip.depTime}
              </div>
              <div style={{ fontSize: 11, color: C.gray, marginTop: 2 }}>
                {trip.pickup}
              </div>
            </div>

            {/* Duration Line */}
            <div style={{ flex: 1, textAlign: 'center', minWidth: 70 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.gray }}>
                {trip.durH}h {trip.durM > 0 ? `${trip.durM}m` : ''}
              </div>
              <div style={{ height: 2, background: C.grayLight, margin: '6px 0', position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: -4,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: C.gold
                  }}
                />
              </div>
              <div style={{ fontSize: 10, color: C.grayLight }}>Direct Express</div>
            </div>

            {/* Arrival */}
            <div style={{ minWidth: 70, textAlign: 'right' }}>
              <div style={{ fontWeight: 900, fontSize: 20, color: C.greenDark }}>
                {trip.arrTime}
              </div>
              <div style={{ fontSize: 11, color: C.gray, marginTop: 2 }}>
                {trip.drop}
              </div>
            </div>
          </div>

          {/* Amenities & Badges */}
          <div
            style={{
              display: 'flex',
              gap: 10,
              marginTop: 14,
              flexWrap: 'wrap',
              alignItems: 'center'
            }}
          >
            <Badge tone="gray" size="sm">
              <Star size={11} fill="#E7CE7C" color="#9B7815" style={{ display: 'inline', marginRight: 2 }} />
              {trip.rating}
            </Badge>

            {trip.amenities.map(a => {
              const meta = AMENITY_ICONS[a];
              if (!meta) return null;
              const AIcon = meta.icon;
              return (
                <span
                  key={a}
                  title={meta.label}
                  style={{
                    color: C.gray,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 11.5,
                    background: '#fff',
                    border: `1px solid ${C.border}`,
                    padding: '2px 7px',
                    borderRadius: 6
                  }}
                >
                  <AIcon size={12} color={C.green} />
                  <span>{meta.label}</span>
                </span>
              );
            })}

            <span
              style={{
                fontSize: 12,
                color: isUrgentSeats ? C.error : C.gray,
                fontWeight: 700,
                marginLeft: 'auto'
              }}
            >
              {trip.seatsLeft} seats left
            </span>
          </div>
        </div>

        {/* Right Price & CTA */}
        <div
          style={{
            textAlign: 'right',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 14,
            borderLeft: `1px solid ${C.borderSubtle}`,
            paddingLeft: 18,
            minWidth: 160
          }}
        >
          <div>
            <div style={{ fontWeight: 900, fontSize: 26, color: C.greenDark, lineHeight: 1.1 }}>
              {fmtMoney(trip.price)}
            </div>
            <div style={{ fontSize: 11.5, color: C.gray }}>per traveler seat</div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexDirection: 'column', width: '100%' }}>
            <Btn
              size="md"
              full
              onClick={() => onChoose(trip)}
              iconRight={ChevronRight}
            >
              Choose Seats
            </Btn>
            <Btn
              variant="ghost"
              size="sm"
              full
              onClick={() => onDetails(trip)}
            >
              View Details
            </Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function Results({
  search,
  trips,
  onChoose,
  onDetails,
  filters,
  setFilters,
  onEditSearch
}) {
  const filtered = useMemo(() => {
    return trips.filter(t => {
      if (filters.mode !== 'all' && t.mode !== filters.mode) return false;
      if (filters.ac && !t.amenities.includes('ac')) return false;
      if (t.price > filters.maxPrice) return false;
      return true;
    });
  }, [trips, filters]);

  const bestTrip = useMemo(() => {
    if (!filtered.length) return null;
    return [...filtered].sort(
      (a, b) =>
        b.seatsLeft - a.seatsLeft +
        (b.rating - a.rating) * 5 -
        (a.durMin - b.durMin) / 60
    )[0];
  }, [filtered]);

  const FilterPanel = (
    <Card style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
          Filter Rides
        </span>
        <button
          type="button"
          onClick={() => setFilters({ mode: 'all', ac: false, maxPrice: 2000 })}
          style={{
            background: 'none',
            border: 'none',
            color: C.green,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* Transport Type */}
      <Field label="Transport Type">
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'bus', 'train'].map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setFilters(f => ({ ...f, mode: m }))}
              style={{
                flex: 1,
                padding: '7px 8px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: `1px solid ${filters.mode === m ? C.green : C.border}`,
                background: filters.mode === m ? C.green : '#fff',
                color: filters.mode === m ? '#fff' : C.charcoal,
                textTransform: 'capitalize',
                transition: 'all 0.15s ease'
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </Field>

      {/* Max Price Range Slider */}
      <div style={{ marginTop: 20 }}>
        <Field label={`Max Fare: ${fmtMoney(filters.maxPrice)}`}>
          <input
            type="range"
            min={400}
            max={2000}
            step={50}
            value={filters.maxPrice}
            onChange={e => setFilters(f => ({ ...f, maxPrice: +e.target.value }))}
            style={{
              width: '100%',
              accentColor: C.green,
              cursor: 'pointer'
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: C.gray,
              marginTop: 4
            }}
          >
            <span>₹400</span>
            <span>₹2,000</span>
          </div>
        </Field>
      </div>

      {/* AC Only Checkbox */}
      <div
        style={{
          marginTop: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 12px',
          background: C.ivory,
          borderRadius: 10
        }}
      >
        <input
          type="checkbox"
          id="ac-only-checkbox"
          checked={filters.ac}
          onChange={e => setFilters(f => ({ ...f, ac: e.target.checked }))}
          style={{ width: 16, height: 16, accentColor: C.green, cursor: 'pointer' }}
        />
        <label
          htmlFor="ac-only-checkbox"
          style={{ fontSize: 13, fontWeight: 700, cursor: 'pointer', color: C.charcoal }}
        >
          Air Conditioned (A/C) Only
        </label>
      </div>
    </Card>
  );

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 20px 80px' }}>
      <StepIndicator current={2} />

      {/* Results Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          margin: '12px 0 24px'
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 26,
              fontWeight: 900,
              color: C.greenDark,
              margin: '0 0 4px'
            }}
          >
            Available Rides Home
          </h2>
          <div style={{ fontSize: 14, color: C.gray }}>
            <b style={{ color: C.charcoal }}>{search.from} → {search.to}</b> ·{' '}
            {search.date || 'Festive Date'} · {search.passengers} traveler
            {search.passengers > 1 ? 's' : ''}
          </div>
        </div>

        <Btn variant="ghost" size="sm" onClick={onEditSearch}>
          Modify Search
        </Btn>
      </div>

      {/* Grid Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: 24,
          alignItems: 'start'
        }}
        className="tvn-results-grid"
      >
        {/* Desktop Filter Panel */}
        <div className="tvn-desktop-only">{FilterPanel}</div>

        {/* Trip Listings */}
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: C.gray,
              marginBottom: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span>Showing {filtered.length} verified routes</span>
            <span style={{ fontSize: 11.5, color: C.goldDark }}>⚡ Instant confirmation</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bestTrip && (
              <ResultCard
                trip={bestTrip}
                onChoose={onChoose}
                onDetails={onDetails}
                isBest={true}
              />
            )}

            {filtered
              .filter(t => t.id !== bestTrip?.id)
              .map(t => (
                <ResultCard
                  key={t.id}
                  trip={t}
                  onChoose={onChoose}
                  onDetails={onDetails}
                  isBest={false}
                />
              ))}

            {filtered.length === 0 && (
              <Card style={{ padding: 48, textAlign: 'center' }}>
                <AlertTriangle size={36} color={C.warning} style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>
                  No rides match your active filters
                </h3>
                <p style={{ fontSize: 13.5, color: C.gray, maxWidth: 360, margin: '0 auto 18px' }}>
                  Try increasing your budget range or toggling all transport modes to see available seats.
                </p>
                <Btn
                  variant="ghost"
                  onClick={() => setFilters({ mode: 'all', ac: false, maxPrice: 2000 })}
                >
                  Clear All Filters
                </Btn>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
