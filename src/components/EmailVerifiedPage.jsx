import React from 'react';
import { CheckCircle2, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { C, FONT_HEADING, shadowXl } from '../data/mockData';
import { Pookalam } from './Pookalam';
import { Card, Btn } from './CommonUI';

export function EmailVerifiedPage({ onContinue }) {
  return (
    <div
      style={{
        minHeight: '85vh',
        maxWidth: 960,
        margin: '0 auto',
        padding: '32px 20px 80px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      {/* Background Decorative Motif */}
      <div
        style={{
          position: 'absolute',
          top: -20,
          right: -40,
          opacity: 0.08,
          pointerEvents: 'none',
          zIndex: 0
        }}
      >
        <Pookalam size={360} spin speed={45} />
      </div>

      {/* Main Grid Container */}
      <div
        className="tvn-login-grid"
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 1.15fr',
          gap: 32,
          alignItems: 'stretch'
        }}
      >
        {/* Left Column: Brand Identity & Festive Visuals */}
        <div
          style={{
            background: 'linear-gradient(145deg, #164A32 0%, #246B45 50%, #064E3B 100%)',
            borderRadius: 24,
            padding: '36px 30px',
            color: '#FFFDF5',
            border: '1.5px solid rgba(212, 175, 55, 0.5)',
            boxShadow: '0 20px 48px rgba(22, 74, 50, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            {/* Top Festive Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                background: 'rgba(212, 175, 55, 0.2)',
                border: '1px solid rgba(212, 175, 55, 0.6)',
                color: '#FDE047',
                padding: '5px 14px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 900,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                marginBottom: 20
              }}
            >
              <Sparkles size={13} color="#FDE047" />
              ONAM HOMECOMING 2026
            </div>

            {/* Brand Logo & Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: 'rgba(2, 44, 34, 0.75)',
                  border: '1.5px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
                }}
              >
                <Pookalam size={30} spin speed={30} />
              </div>
              <div>
                <h1
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: 'clamp(24px, 3.2vw, 30px)',
                    fontWeight: 900,
                    color: '#FFFDF5',
                    lineHeight: 1.1,
                    margin: 0
                  }}
                >
                  THIRUVONAM
                </h1>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#FDE047', letterSpacing: 1, textTransform: 'uppercase' }}>
                  Every Journey Leads Back Home
                </div>
              </div>
            </div>

            <p style={{ fontSize: 13.5, color: '#E2E8F0', lineHeight: 1.6, margin: '16px 0 24px' }}>
              Your email verification is complete. You have full access to explore premium bus routes, lock seats in real time, and manage festival journeys.
            </p>

            {/* Highlights List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={16} color="#FDE047" />
                <span>Express routes connecting all Kerala districts</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={16} color="#FDE047" />
                <span>Live seat locking & instant ticket generation</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={16} color="#FDE047" />
                <span>Secure authenticated account with booking history</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.15)', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
            Kerala State Transport Logistics & Fleet Network
          </div>
        </div>

        {/* Right Column: Verification Confirmation Card */}
        <Card
          className="kasavu-glow-card"
          style={{
            borderRadius: 24,
            padding: '44px 36px',
            border: '1.5px solid rgba(212, 175, 55, 0.45)',
            background: '#FFFFFF',
            boxShadow: shadowXl,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}
        >
          {/* Success Checkmark Icon */}
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
              border: '2px solid #059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 24,
              boxShadow: '0 8px 24px rgba(5, 150, 105, 0.2)'
            }}
          >
            <CheckCircle2 size={46} color="#059669" strokeWidth={2.4} />
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 0.5,
              textTransform: 'uppercase',
              marginBottom: 16
            }}
          >
            <ShieldCheck size={14} color="#059669" />
            Verified & Confirmed
          </div>

          {/* Heading */}
          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 'clamp(22px, 2.5vw, 26px)',
              fontWeight: 900,
              color: '#164A32',
              margin: '0 0 12px',
              lineHeight: 1.25
            }}
          >
            Your email has been successfully verified!
          </h2>

          {/* Subtext */}
          <p
            style={{
              fontSize: 14.5,
              color: C.gray,
              margin: '0 0 32px',
              lineHeight: 1.6,
              maxWidth: 380
            }}
          >
            Welcome aboard — you're all set for Onam Homecoming 2026.
          </p>

          {/* Action Button */}
          <Btn
            id="continue-to-thiruvonam-btn"
            full
            size="lg"
            onClick={onContinue}
            iconRight={ArrowRight}
          >
            Continue to THIRUVONAM
          </Btn>
        </Card>
      </div>
    </div>
  );
}
