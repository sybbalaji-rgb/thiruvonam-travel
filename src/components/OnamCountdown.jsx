import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Clock } from 'lucide-react';
import { C, FONT_HEADING } from '../data/mockData';

export function OnamCountdown({ onExploreClick }) {
  const calculateTimeLeft = () => {
    const target = new Date('2026-08-27T06:00:00+05:30').getTime();
    const now = new Date().getTime();
    const difference = Math.max(0, target - now);

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isLive: difference <= 0
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerOnamBlossom = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.75 },
        colors: ['#F97316', '#D4AF37', '#064E3B', '#FACC15', '#EC4899', '#DC2626', '#FFFDF5']
      });
    } catch (e) {
      // safe fallback
    }
  };

  const units = [
    { label: 'DAYS', value: timeLeft.days, color: '#D4AF37' },
    { label: 'HOURS', value: timeLeft.hours, color: '#FACC15' },
    { label: 'MINUTES', value: timeLeft.minutes, color: '#F97316' },
    { label: 'SECONDS', value: timeLeft.seconds, color: '#EC4899' },
  ];

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #022C22 0%, #064E3B 55%, #065F46 100%)',
        borderRadius: 28,
        padding: '36px 30px',
        color: '#FFFDF5',
        position: 'relative',
        overflow: 'hidden',
        border: '1.5px solid rgba(212, 175, 55, 0.45)',
        boxShadow: '0 20px 48px rgba(6, 78, 59, 0.2), 0 0 35px rgba(212, 175, 55, 0.18)'
      }}
    >
      {/* Decorative background glow */}
      <div
        style={{
          position: 'absolute',
          top: '-40%',
          right: '-20%',
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.28) 0%, transparent 70%)',
          filter: 'blur(35px)',
          pointerEvents: 'none'
        }}
      />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Title & Info */}
        <div style={{ maxWidth: 430 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(212, 175, 55, 0.18)',
              border: '1px solid rgba(212, 175, 55, 0.45)',
              color: '#FDE047',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 900,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 10
            }}
          >
            <Clock size={13} color="#FDE047" />
            COUNTDOWN TO THIRUVONAM 2026
          </div>

          <h3
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 'clamp(22px, 3vw, 28px)',
              fontWeight: 900,
              color: '#FFFDF5',
              lineHeight: 1.2,
              margin: '0 0 8px'
            }}
          >
            The Great Homecoming Awaits
          </h3>

          <p style={{ fontSize: 14, color: '#E5E7EB', margin: 0, lineHeight: 1.55 }}>
            Express coaches filling fast across Bengaluru, Chennai, Hyderabad & Mumbai. Lock your seat early.
          </p>
        </div>

        {/* Live Timer Unit Badges with Distinct Accent Colors */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {units.map((u) => (
            <div
              key={u.label}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: 16,
                padding: '12px 14px',
                minWidth: 70,
                textAlign: 'center',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)'
              }}
            >
              <div
                style={{
                  fontFamily: FONT_HEADING,
                  fontSize: 'clamp(24px, 3.5vw, 32px)',
                  fontWeight: 900,
                  color: u.color,
                  lineHeight: 1
                }}
              >
                {String(u.value).padStart(2, '0')}
              </div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 900,
                  color: '#FFFDF5',
                  letterSpacing: 0.8,
                  marginTop: 4,
                  opacity: 0.85
                }}
              >
                {u.label}
              </div>
            </div>
          ))}

          {/* Festive Blossom Button (Kasavu Gold & Marigold) */}
          <button
            type="button"
            onClick={triggerOnamBlossom}
            title="Celebrate Onam!"
            style={{
              background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 50%, #F97316 100%)',
              border: '1.5px solid #FFFDF5',
              borderRadius: 16,
              padding: '14px 18px',
              color: '#022C22',
              fontWeight: 900,
              fontSize: 13,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              boxShadow: '0 6px 20px rgba(212, 175, 55, 0.45)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px) scale(1.04)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0) scale(1)')}
          >
            <Sparkles size={18} color="#022C22" />
            <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.5 }}>CELEBRATE</span>
          </button>
        </div>
      </div>
    </div>
  );
}
