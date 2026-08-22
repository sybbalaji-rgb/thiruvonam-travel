import React, { useState } from 'react';
import { ArrowLeft, User, Phone, Sparkles, CheckCircle2 } from 'lucide-react';
import { C, FONT_HEADING } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Field, inputStyle, ErrorText } from './CommonUI';

export function PassengersPage({
  seats,
  passengers,
  setPassengers,
  savedTravelers = [],
  onContinue,
  onBack,
  showToast
}) {
  const [errors, setErrors] = useState({});

  const updatePassenger = (index, field, value) => {
    setPassengers(prev =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    );
    // clear error for that field
    if (errors[`${index}-${field}`]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[`${index}-${field}`];
        return next;
      });
    }
  };

  const autofillSaved = (passengerIndex, traveler) => {
    setPassengers(prev =>
      prev.map((p, idx) =>
        idx === passengerIndex
          ? {
              ...p,
              name: traveler.name,
              age: traveler.age.toString(),
              gender: traveler.gender,
              phone: traveler.phone || p.phone
            }
          : p
      )
    );
    showToast(`Autofilled details for ${traveler.name}.`);
  };

  const validateAll = () => {
    const errs = {};
    passengers.forEach((p, i) => {
      if (!p.name || !p.name.trim()) {
        errs[`${i}-name`] = 'Please enter passenger full name';
      }
      if (!p.age || isNaN(p.age) || +p.age < 1 || +p.age > 115) {
        errs[`${i}-age`] = 'Enter a valid age (1-115)';
      }
      if (!p.gender) {
        errs[`${i}-gender`] = 'Please select gender';
      }
      if (!p.phone || !/^[6-9]\d{9}$/.test(p.phone.replace(/\D/g, ''))) {
        errs[`${i}-phone`] = 'Enter a valid 10-digit Indian mobile number';
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateAll()) {
      onContinue();
    } else {
      showToast('Please correct the highlighted errors before continuing.', 'error');
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
      <StepIndicator current={4} />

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
        <ArrowLeft size={16} /> Back to Seat Selection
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
        Who is Travelling Home?
      </h2>
      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 20 }}>
        Fill in traveler details for each reserved seat. Ticket QR codes and journey alerts will be sent to the phone numbers provided.
      </p>

      {/* Passenger Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {passengers.map((p, i) => (
          <Card key={i} style={{ padding: '22px 20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
                borderBottom: `1px solid ${C.borderSubtle}`,
                paddingBottom: 10
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
                Passenger {i + 1} · <span style={{ color: C.goldDark }}>Seat {seats[i]}</span>
              </div>

              {/* Saved travelers autofill dropdown */}
              {savedTravelers.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11.5, color: C.gray }}>Autofill:</span>
                  <select
                    style={{
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: `1px solid ${C.border}`,
                      fontSize: 11.5,
                      background: C.ivory,
                      cursor: 'pointer'
                    }}
                    onChange={e => {
                      const t = savedTravelers.find(x => x.id === e.target.value);
                      if (t) autofillSaved(i, t);
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>Choose saved</option>
                    {savedTravelers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {/* Full Name */}
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Full Name (as on Govt ID)" required>
                  <input
                    id={`passenger-name-${i}`}
                    style={inputStyle}
                    placeholder="e.g. Aparna Krishnan"
                    value={p.name}
                    onChange={e => updatePassenger(i, 'name', e.target.value)}
                  />
                  <ErrorText>{errors[`${i}-name`]}</ErrorText>
                </Field>
              </div>

              {/* Age */}
              <Field label="Age" required>
                <input
                  id={`passenger-age-${i}`}
                  type="number"
                  style={inputStyle}
                  placeholder="e.g. 26"
                  value={p.age}
                  onChange={e => updatePassenger(i, 'age', e.target.value)}
                />
                <ErrorText>{errors[`${i}-age`]}</ErrorText>
              </Field>

              {/* Gender */}
              <Field label="Gender" required>
                <select
                  id={`passenger-gender-${i}`}
                  style={inputStyle}
                  value={p.gender}
                  onChange={e => updatePassenger(i, 'gender', e.target.value)}
                >
                  <option value="">Select Gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
                <ErrorText>{errors[`${i}-gender`]}</ErrorText>
              </Field>

              {/* Phone */}
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Mobile Number (for live SMS & WhatsApp tracking)" required>
                  <input
                    id={`passenger-phone-${i}`}
                    style={inputStyle}
                    placeholder="e.g. 9876543210"
                    value={p.phone}
                    maxLength={10}
                    onChange={e =>
                      updatePassenger(i, 'phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                  />
                  <ErrorText>{errors[`${i}-phone`]}</ErrorText>
                </Field>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 26 }}>
        <Btn full size="lg" onClick={handleNext}>
          Continue to Pickup Points
        </Btn>
      </div>
    </div>
  );
}
