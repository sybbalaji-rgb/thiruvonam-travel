import React from 'react';
import { Check } from 'lucide-react';
import { C } from '../data/mockData';

export const STEPS = [
  'Search',
  'Choose Ride',
  'Seats',
  'Passengers',
  'Pickup',
  'Payment',
  'Confirmed'
];

export function StepIndicator({ current = 1 }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        overflowX: 'auto',
        gap: 2,
        padding: '8px 2px 18px',
        maxWidth: 780,
        margin: '0 auto',
        scrollbarWidth: 'none'
      }}
    >
      {STEPS.map((s, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;

        return (
          <React.Fragment key={s}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                flexShrink: 0,
                opacity: done || active ? 1 : 0.6
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11.5,
                  fontWeight: 800,
                  flexShrink: 0,
                  background: done
                    ? C.green
                    : active
                    ? C.gold
                    : '#EADFC9',
                  color: done
                    ? '#ffffff'
                    : active
                    ? C.greenDark
                    : C.gray,
                  boxShadow: active ? '0 0 10px rgba(201,162,39,0.5)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {done ? <Check size={13} strokeWidth={3} /> : idx}
              </div>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: active ? 800 : done ? 700 : 500,
                  color: active ? C.greenDark : done ? C.charcoal : C.gray,
                  whiteSpace: 'nowrap'
                }}
              >
                {s}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <div
                style={{
                  width: 16,
                  height: 2,
                  background: done ? C.green : C.border,
                  margin: '0 6px',
                  flexShrink: 0,
                  borderRadius: 1
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
