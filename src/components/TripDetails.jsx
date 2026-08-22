import React from 'react';
import {
  Bus, Train, ArrowLeft, Star, ShieldCheck, Clock, MapPin,
  Snowflake, Zap, Wifi, CheckCircle2, AlertCircle, Sparkles
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { Btn, Card, Badge } from './CommonUI';

const AMENITY_MAP = {
  ac: { label: 'Air Conditioned (A/C)', icon: Snowflake },
  charging: { label: 'Individual Charging Ports', icon: Zap },
  wifi: { label: 'High-Speed Wi-Fi', icon: Wifi },
  blanket: { label: 'Sanitized Festive Blanket & Pillow', icon: ShieldCheck },
  water: { label: 'Complimentary Mineral Water', icon: CheckCircle2 },
  live_tracking: { label: 'GPS Live Location Tracking', icon: Clock },
  reading_light: { label: 'Individual Reading Lamp', icon: Sparkles },
  meals: { label: 'Onam Festive Special Meal / Snacks', icon: Star },
};

export function TripDetails({ trip, onBack, onChoose }) {
  if (!trip) return null;
  const Icon = trip.mode === 'bus' ? Bus : Train;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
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
          marginBottom: 16
        }}
      >
        <ArrowLeft size={16} /> Back to Search Results
      </button>

      <Card style={{ padding: '28px 24px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: C.greenSoft,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Icon size={24} color={C.green} />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 19, color: C.greenDark }}>
              {trip.operator}
            </div>
            <div style={{ fontSize: 13, color: C.gray, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
              <span>{trip.busType || (trip.mode === 'train' ? `Train #${trip.trainNo}` : 'Express')}</span>
              <span>·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, color: C.charcoal }}>
                <Star size={13} fill="#E7CE7C" color="#9B7815" /> {trip.rating} Rating
              </span>
            </div>
          </div>
        </div>

        {/* Route Details Timeline */}
        <div
          style={{
            background: C.ivory,
            padding: 20,
            borderRadius: 14,
            marginBottom: 24,
            border: `1px solid ${C.borderSubtle}`
          }}
        >
          <div style={{ display: 'flex', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: C.green }} />
              <div style={{ width: 2, flex: 1, background: C.grayLight, margin: '6px 0' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: C.gold }} />
            </div>

            <div style={{ flex: 1 }}>
              {/* Departure */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontWeight: 800, fontSize: 16, color: C.charcoal }}>
                  {trip.depTime} · {trip.pickup}
                </div>
                <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                  Boarding Point · Please arrive 15 minutes before scheduled departure
                </div>
              </div>

              {/* Journey Duration */}
              <div style={{ fontSize: 12.5, color: C.gray, fontWeight: 600, marginBottom: 24 }}>
                ⏱ {trip.durH} hours {trip.durM > 0 ? `${trip.durM} mins` : ''} on the road · {trip.restStops || 2} Refreshment Stops
              </div>

              {/* Arrival */}
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: C.charcoal }}>
                  {trip.arrTime} · {trip.drop}
                </div>
                <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                  Final Destination Drop Point (Kerala)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Amenities Section */}
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20, marginBottom: 20 }}>
          <h4 style={{ fontWeight: 800, fontSize: 14, color: C.greenDark, marginBottom: 12 }}>
            Amenities on this Ride
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            {trip.amenities.map(key => {
              const meta = AMENITY_MAP[key] || { label: key.toUpperCase(), icon: CheckCircle2 };
              const AIcon = meta.icon;
              return (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13,
                    color: C.charcoal,
                    background: '#fff',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: `1px solid ${C.borderSubtle}`
                  }}
                >
                  <AIcon size={16} color={C.green} />
                  <span>{meta.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cancellation Policy */}
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20, marginBottom: 28 }}>
          <h4 style={{ fontWeight: 800, fontSize: 14, color: C.greenDark, marginBottom: 6 }}>
            Cancellation & Refund Policy
          </h4>
          <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.6 }}>
            {trip.cancellation || 'Free cancellation up to 6 hours prior to departure. 50% partial refund within 6 hours. No refunds post departure.'}
          </p>
        </div>

        {/* Price & Action */}
        <div
          style={{
            borderTop: `1px solid ${C.border}`,
            paddingTop: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, color: C.gray, fontWeight: 700 }}>Total Seat Fare</div>
            <div style={{ fontWeight: 900, fontSize: 24, color: C.greenDark }}>
              {fmtMoney(trip.price)} <span style={{ fontSize: 12, color: C.gray, fontWeight: 500 }}>/ seat</span>
            </div>
          </div>

          <Btn size="lg" onClick={() => onChoose(trip)}>
            Proceed to Seat Selection
          </Btn>
        </div>
      </Card>
    </div>
  );
}
