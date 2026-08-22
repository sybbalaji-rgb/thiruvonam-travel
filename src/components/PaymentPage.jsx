import React, { useState } from 'react';
import {
  Smartphone, CreditCard, Building2, ShieldCheck, Loader2,
  XCircle, ArrowLeft, QrCode, CheckCircle2, Lock
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Field, inputStyle } from './CommonUI';
import { QrMark } from './Pookalam';

export function PaymentPage({
  amount,
  onSuccess,
  onBack
}) {
  const [method, setMethod] = useState('upi'); // upi | card | netbanking
  const [state, setState] = useState('idle'); // idle | loading | failed
  const [upiId, setUpiId] = useState('aparna@okhdfcbank');
  const [showQr, setShowQr] = useState(false);

  // Card Form State
  const [cardNumber, setCardNumber] = useState('4532 8921 4410 9821');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('842');
  const [cardName, setCardName] = useState('Aparna Krishnan');

  // Netbanking State
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const methods = [
    { id: 'upi', label: 'UPI / QR', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', label: 'Debit / Credit Card', icon: CreditCard, desc: 'Visa, MasterCard, RuPay' },
    { id: 'netbanking', label: 'Net Banking', icon: Building2, desc: 'All Indian Banks' },
  ];

  const handlePay = (forceFail = false) => {
    setState('loading');
    setTimeout(() => {
      if (forceFail) {
        setState('failed');
      } else {
        onSuccess();
      }
    }, 1800);
  };

  if (state === 'loading') {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '100px 20px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: 20, borderRadius: '50%', background: C.greenSoft, marginBottom: 20 }}>
          <Loader2 size={40} color={C.green} style={{ animation: 'tvn-spin-fast 1s linear infinite' }} />
        </div>
        <h3 style={{ fontFamily: FONT_HEADING, fontWeight: 900, fontSize: 22, color: C.greenDark, marginBottom: 6 }}>
          Securing Your Onam Voyage…
        </h3>
        <p style={{ fontSize: 13.5, color: C.gray, maxWidth: 360, margin: '0 auto' }}>
          Please do not refresh or close this tab while our banking gateway verifies your transaction.
        </p>
      </div>
    );
  }

  if (state === 'failed') {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: 20, borderRadius: '50%', background: C.errorBg, marginBottom: 20 }}>
          <XCircle size={44} color={C.error} />
        </div>
        <h3 style={{ fontFamily: FONT_HEADING, fontWeight: 900, fontSize: 22, color: C.error, marginBottom: 8 }}>
          Payment Could Not Be Completed
        </h3>
        <p style={{ fontSize: 13.5, color: C.gray, maxWidth: 380, margin: '0 auto 24px', lineHeight: 1.5 }}>
          Your bank declined the transaction. Don't worry, your selected seats are still held for you for a few minutes.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Btn onClick={() => handlePay(false)}>
            Retry Payment
          </Btn>
          <Btn variant="ghost" onClick={() => setState('idle')}>
            Change Payment Method
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '24px 20px 80px' }}>
      <StepIndicator current={6} />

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
        <ArrowLeft size={16} /> Back to Summary
      </button>

      <h2
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 24,
          fontWeight: 900,
          color: C.greenDark,
          margin: '0 0 4px'
        }}
      >
        Select Payment Method
      </h2>
      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 20 }}>
        Amount payable: <b style={{ color: C.greenDark, fontSize: 16 }}>{fmtMoney(amount)}</b>
      </p>

      {/* Payment Method Selector Tabs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {methods.map(m => {
          const isSelected = method === m.id;
          const MIcon = m.icon;
          return (
            <div
              key={m.id}
              onClick={() => setMethod(m.id)}
              style={{
                padding: '14px 16px',
                borderRadius: 14,
                cursor: 'pointer',
                border: `1.5px solid ${isSelected ? C.green : C.border}`,
                background: isSelected ? C.greenSoft : '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: isSelected ? C.green : '#fff',
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <MIcon size={18} color={isSelected ? '#fff' : C.green} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: isSelected ? C.greenDark : C.charcoal }}>
                  {m.label}
                </div>
                <div style={{ fontSize: 11.5, color: C.gray }}>{m.desc}</div>
              </div>
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  border: `2px solid ${isSelected ? C.green : C.grayLight}`,
                  background: isSelected ? C.green : '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isSelected && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Form Container */}
      <Card style={{ padding: 22, marginBottom: 20 }}>
        {/* UPI Details */}
        {method === 'upi' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 800, fontSize: 13.5, color: C.greenDark }}>
                Instant UPI Transfer
              </span>
              <button
                type="button"
                onClick={() => setShowQr(q => !q)}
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
                <QrCode size={13} /> {showQr ? 'Enter VPA / ID' : 'Scan Festive QR'}
              </button>
            </div>

            {showQr ? (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <div style={{ display: 'inline-block', padding: 12, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 14 }}>
                  <QrMark seed="ONAM-UPI-PAY" size={160} />
                </div>
                <div style={{ fontSize: 12, color: C.gray, marginTop: 8 }}>
                  Scan with GPay, PhonePe, or BHIM to pay <b>{fmtMoney(amount)}</b>
                </div>
              </div>
            ) : (
              <Field label="UPI ID / Virtual Payment Address (VPA)">
                <input
                  id="upi-id-input"
                  style={inputStyle}
                  placeholder="e.g. mobile@upi or username@okhdfcbank"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                />
              </Field>
            )}
          </div>
        )}

        {/* Card Details */}
        {method === 'card' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Field label="Cardholder Name">
              <input
                style={inputStyle}
                placeholder="Aparna Krishnan"
                value={cardName}
                onChange={e => setCardName(e.target.value)}
              />
            </Field>

            <Field label="16-Digit Card Number">
              <input
                style={inputStyle}
                placeholder="4532 8921 4410 9821"
                value={cardNumber}
                onChange={e => setCardNumber(e.target.value)}
              />
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Expiry Date">
                <input
                  style={inputStyle}
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={e => setCardExpiry(e.target.value)}
                />
              </Field>
              <Field label="CVV / CVC">
                <input
                  style={inputStyle}
                  type="password"
                  maxLength={4}
                  placeholder="***"
                  value={cardCvv}
                  onChange={e => setCardCvv(e.target.value)}
                />
              </Field>
            </div>
          </div>
        )}

        {/* Net Banking */}
        {method === 'netbanking' && (
          <div>
            <Field label="Choose Your Bank">
              <select
                style={inputStyle}
                value={selectedBank}
                onChange={e => setSelectedBank(e.target.value)}
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="State Bank of India">State Bank of India (SBI)</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="Federal Bank">Federal Bank (Kerala)</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Canara Bank">Canara Bank</option>
                <option value="South Indian Bank">South Indian Bank</option>
              </select>
            </Field>
          </div>
        )}
      </Card>

      {/* Security Assurance Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          color: C.gray,
          marginBottom: 20,
          justifyContent: 'center'
        }}
      >
        <Lock size={14} color={C.green} />
        <span>256-bit TLS Encrypted · Bank-grade payment security</span>
      </div>

      {/* Pay CTA */}
      <Btn
        id="pay-now-btn"
        full
        size="lg"
        onClick={() => handlePay(false)}
      >
        Pay {fmtMoney(amount)} & Lock Seats
      </Btn>

      {/* Demo Simulation Toggle */}
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <button
          type="button"
          onClick={() => handlePay(true)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 11.5,
            color: C.gray,
            textDecoration: 'underline',
            cursor: 'pointer'
          }}
        >
          Simulate a failed payment (Demo Testing)
        </button>
      </div>
    </div>
  );
}
