import React, { useState } from 'react';
import {
  ArrowLeft, Edit3, Tag, ShieldCheck, Ticket, Check, Bus, Train
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Badge, Field, inputStyle } from './CommonUI';

export function SummaryPage({
  booking,
  onContinue,
  onEdit,
  showToast
}) {
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState('');

  const baseFare = booking.total;
  const taxes = Math.round(baseFare * 0.05);
  const fee = 49;
  const grandTotal = Math.max(0, baseFare + taxes + fee - discount);

  const applyCoupon = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'ONAMBONANZA' || code === 'ONAM2026') {
      setDiscount(150);
      setAppliedPromo(code);
      showToast('Festive coupon applied! ₹150 discount added.');
    } else if (code === 'MAHABALI') {
      const d = Math.round(baseFare * 0.1);
      setDiscount(d);
      setAppliedPromo(code);
      showToast(`Mahabali 10% coupon applied! ₹${d} discount added.`);
    } else {
      showToast('Invalid coupon code. Try ONAMBONANZA or MAHABALI', 'error');
    }
  };

  const removeCoupon = () => {
    setDiscount(0);
    setAppliedPromo('');
    setPromoCode('');
    showToast('Coupon removed.');
  };

  const Icon = booking.trip.mode === 'bus' ? Bus : Train;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
      <StepIndicator current={6} />

      <h2
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 24,
          fontWeight: 900,
          color: C.greenDark,
          margin: '0 0 4px'
        }}
      >
        Review Your Journey Summary
      </h2>
      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 20 }}>
        Verify your travel route, traveler info, and boarding location before proceeding to secure payment.
      </p>

      {/* 1. Journey Card */}
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon size={16} /> Journey Route
          </div>
          <button
            type="button"
            onClick={() => onEdit('results')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 12.5,
              color: C.green,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <Edit3 size={13} /> Change Ride
          </button>
        </div>

        <div style={{ fontSize: 14.5, fontWeight: 700, color: C.charcoal }}>
          {booking.trip.operator}
        </div>
        <div style={{ fontSize: 13, color: C.gray, marginTop: 2 }}>
          {booking.search.from} → {booking.search.to}
        </div>
        <div style={{ fontSize: 13, color: C.gray, marginTop: 2 }}>
          Date: <b style={{ color: C.charcoal }}>{booking.search.date || 'Onam Special'}</b> · Departure: <b style={{ color: C.charcoal }}>{booking.trip.depTime}</b> (Arrival: {booking.trip.arrTime})
        </div>
      </Card>

      {/* 2. Passengers & Seats Card */}
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
            Passengers & Seat Berths
          </div>
          <button
            type="button"
            onClick={() => onEdit('passengers')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 12.5,
              color: C.green,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <Edit3 size={13} /> Edit Info
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {booking.passengers.map((p, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13.5,
                color: C.charcoal,
                background: C.ivory,
                padding: '8px 12px',
                borderRadius: 8
              }}
            >
              <span>
                <b>{idx + 1}. {p.name || `Traveler ${idx + 1}`}</b> ({p.age}y, {p.gender})
              </span>
              <span style={{ fontWeight: 800, color: C.greenDark }}>
                Seat {booking.selectedSeats[idx]}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* 3. Boarding Point */}
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
            Boarding Hub
          </div>
          <button
            type="button"
            onClick={() => onEdit('pickup')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 12.5,
              color: C.green,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <Edit3 size={13} /> Change Hub
          </button>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.charcoal }}>
          {booking.pickup}
        </div>
        <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
          Coaches arrive 15 minutes prior to scheduled departure.
        </div>
      </Card>

      {/* 4. Promo Code Card */}
      <Card style={{ padding: 18, marginBottom: 14 }}>
        <div style={{ fontWeight: 800, fontSize: 13.5, color: C.greenDark, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Tag size={15} color={C.gold} /> Have an Onam Festive Promo Code?
        </div>
        {!appliedPromo ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              style={{ ...inputStyle, textTransform: 'uppercase' }}
              placeholder="e.g. ONAMBONANZA"
              value={promoCode}
              onChange={e => setPromoCode(e.target.value)}
            />
            <Btn size="md" onClick={applyCoupon}>
              Apply
            </Btn>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: C.greenSoft,
              padding: '10px 14px',
              borderRadius: 10
            }}
          >
            <div>
              <span style={{ fontWeight: 800, color: C.green }}>{appliedPromo}</span>
              <span style={{ fontSize: 12, color: C.greenDark, marginLeft: 8 }}>
                (₹{discount} saved)
              </span>
            </div>
            <button
              type="button"
              onClick={removeCoupon}
              style={{
                background: 'none',
                border: 'none',
                color: C.error,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Remove
            </button>
          </div>
        )}
      </Card>

      {/* 5. Fare Breakdown */}
      <Card style={{ padding: 22 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark, marginBottom: 14 }}>
          Fare Breakdown
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: C.gray }}>
            <span>Base Fare ({booking.selectedSeats.length} seats × {fmtMoney(booking.trip.price)})</span>
            <span style={{ color: C.charcoal, fontWeight: 600 }}>{fmtMoney(baseFare)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: C.gray }}>
            <span>GST (5%)</span>
            <span style={{ color: C.charcoal, fontWeight: 600 }}>{fmtMoney(taxes)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: C.gray }}>
            <span>Platform Convenience & Safety Fee</span>
            <span style={{ color: C.charcoal, fontWeight: 600 }}>{fmtMoney(fee)}</span>
          </div>

          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: C.success }}>
              <span>Festive Discount ({appliedPromo})</span>
              <span style={{ fontWeight: 800 }}>- {fmtMoney(discount)}</span>
            </div>
          )}

          <div
            style={{
              borderTop: `1px solid ${C.border}`,
              marginTop: 10,
              paddingTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 900,
              fontSize: 20,
              color: C.greenDark
            }}
          >
            <span>Total Payable</span>
            <span>{fmtMoney(grandTotal)}</span>
          </div>
        </div>
      </Card>

      {/* Continue CTA */}
      <div style={{ marginTop: 24 }}>
        <Btn full size="lg" onClick={() => onContinue(grandTotal)}>
          Proceed to Secure Payment ({fmtMoney(grandTotal)})
        </Btn>
      </div>
    </div>
  );
}
