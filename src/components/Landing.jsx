import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Search, Bus, Train, ArrowRight, MapPin, Calendar,
  Users, Sparkles, ShieldCheck, Clock, Heart, Award, ArrowUpRight,
  Share2, Compass, CheckCircle2, Navigation, ArrowLeftRight, ChevronRight,
  Sparkle, Check
} from 'lucide-react';
import {
  C, CITIES, POPULAR_ROUTES, ONAM_DAYS, JOURNEY_TIMELINE_STEPS,
  FONT_HEADING, shadowLg, shadowXl
} from '../data/mockData';
import { Pookalam } from './Pookalam';
import { Hero3DScene } from './Hero3DScene';
import { OnamCountdown } from './OnamCountdown';
import { Btn, Card, Badge, Field, inputStyle, ErrorText } from './CommonUI';

export function Landing({
  search,
  setSearch,
  onSearch,
  loading,
  errors,
  go
}) {
  const [openField, setOpenField] = useState(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const swapCities = () => {
    setSearch(s => ({
      ...s,
      from: s.to || 'Kochi',
      to: s.from || 'Bengaluru'
    }));
  };

  const handleRouteCardClick = (route) => {
    setSearch(s => ({
      ...s,
      from: route.from,
      to: route.to,
      date: s.date || '2026-08-26'
    }));
    const el = document.getElementById('tvn-search-card');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToSearch = () => {
    const el = document.getElementById('tvn-search-card');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToRoutes = () => {
    const el = document.getElementById('tvn-routes-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const routeAccents = [
    { border: '#059669', bg: '#ECFDF5', tag: '#064E3B', label: 'Emerald Express' },
    { border: '#D4AF37', bg: '#FEF9C3', tag: '#A16207', label: 'Kasavu Gold' },
    { border: '#F97316', bg: '#FFEDD5', tag: '#C2410C', label: 'Marigold Special' },
    { border: '#EC4899', bg: '#FCE7F3', tag: '#BE185D', label: 'Pookalam Pink' },
    { border: '#059669', bg: '#ECFDF5', tag: '#064E3B', label: 'Fastest Volvo' },
    { border: '#F97316', bg: '#FFEDD5', tag: '#C2410C', label: 'Scenic Ghats' },
  ];

  return (
    <div style={{ position: 'relative', overflowX: 'hidden' }}>

      {/* ========================================================================= */}
      {/* 1. HORIZONTAL ONAM FESTIVAL TICKER STRIP */}
      {/* ========================================================================= */}
      <div
        style={{
          background: 'linear-gradient(90deg, #022C22 0%, #064E3B 50%, #022C22 100%)',
          borderBottom: '1px solid rgba(212, 175, 55, 0.4)',
          overflow: 'hidden',
          padding: '8px 0',
          position: 'relative',
          zIndex: 40
        }}
      >
        <div className="festival-marquee-track">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                paddingRight: 28,
                fontSize: 12,
                fontWeight: 900,
                color: '#FDE047',
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                userSelect: 'none'
              }}
            >
              <span>🌼 ONAM HOMECOMING 2026</span>
              <span style={{ color: '#F97316' }}>✦</span>
              <span>🌿 SPECIAL EXPRESS COACHES</span>
              <span style={{ color: '#D4AF37' }}>✦</span>
              <span>🏵️ GUARANTEED SEAT HOLD</span>
              <span style={{ color: '#EC4899' }}>✦</span>
              <span>🌸 LIVE GPS TRACKING</span>
              <span style={{ color: '#FDE047' }}>✦</span>
              <span>✨ EVERY JOURNEY LEADS BACK HOME</span>
              <span style={{ color: '#059669' }}>✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. CINEMATIC HERO SECTION (DEEP KERALA GREEN + SUNSET WARMTH) */}
      {/* ========================================================================= */}
      <section
        style={{
          position: 'relative',
          padding: '48px 20px 140px',
          background: 'linear-gradient(180deg, rgba(6, 78, 59, 0.08) 0%, rgba(255, 248, 231, 0.4) 60%, rgba(255, 248, 231, 1) 100%)',
          overflow: 'hidden'
        }}
      >
        {/* Ambient Interactive Pookalam */}
        <div style={{ position: 'absolute', top: -80, right: -60, opacity: 0.14, pointerEvents: 'none' }}>
          <Pookalam size={420} spin speed={38} />
        </div>
        <div style={{ position: 'absolute', bottom: -40, left: -80, opacity: 0.1, pointerEvents: 'none' }}>
          <Pookalam size={320} spin speed={44} />
        </div>

        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            position: 'relative',
            zIndex: 10
          }}
        >
          {/* Two-Column Responsive Hero Grid */}
          <div
            className="tvn-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.05fr 1fr',
              gap: 48,
              alignItems: 'center'
            }}
          >
            {/* Left Column: Heading, Story & Call-to-Actions */}
            <div className="tvn-hero-text-col" style={{ textAlign: 'left' }}>
              {/* Badge: ONAM HOMECOMING 2026 */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <span
                  style={{
                    background: 'linear-gradient(135deg, #022C22 0%, #064E3B 100%)',
                    border: '1.5px solid #D4AF37',
                    color: '#FDE047',
                    padding: '6px 16px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 900,
                    letterSpacing: 1.2,
                    textTransform: 'uppercase',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(6, 78, 59, 0.25)'
                  }}
                >
                  <Sparkles size={14} color="#FDE047" />
                  ONAM HOMECOMING 2026
                </span>
              </div>

              {/* Main Heading: PACK YOUR BAGS. HOME IS WAITING. */}
              <h1
                style={{
                  fontFamily: FONT_HEADING,
                  fontSize: 'clamp(42px, 5.8vw, 70px)',
                  fontWeight: 900,
                  color: C.green,
                  lineHeight: 1.04,
                  margin: '0 0 16px',
                  letterSpacing: '-0.025em'
                }}
              >
                PACK YOUR BAGS.<br />
                <span className="kasavu-gold-text">
                  HOME
                </span> IS WAITING.
              </h1>

              {/* Supporting Text */}
              <p
                style={{
                  color: '#4B5563',
                  fontSize: 'clamp(16px, 1.9vw, 19px)',
                  lineHeight: 1.6,
                  maxWidth: 540,
                  margin: '0 0 28px',
                  fontWeight: 500
                }}
              >
                Find your ride home this Onam, travel <strong style={{ color: C.green }}>TOGETHER</strong> with friends, and make every mile part of the celebration.
              </p>

              {/* Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  marginBottom: 36
                }}
              >
                {/* Primary CTA with lift & arrow motion */}
                <button
                  type="button"
                  onClick={scrollToSearch}
                  className="btn-primary-onam"
                  style={{
                    padding: '16px 28px',
                    borderRadius: 16,
                    fontFamily: FONT_HEADING,
                    fontWeight: 900,
                    fontSize: 16,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10
                  }}
                >
                  <span>FIND MY WAY HOME</span>
                  <ArrowRight size={18} className="btn-arrow-icon" color="#FDE047" />
                </button>

                {/* Secondary CTA: Transparent with Ivory border */}
                <button
                  type="button"
                  onClick={scrollToRoutes}
                  style={{
                    background: '#FFFDF5',
                    border: '1.5px solid #D4AF37',
                    color: C.green,
                    padding: '16px 24px',
                    borderRadius: 16,
                    fontFamily: FONT_HEADING,
                    fontWeight: 800,
                    fontSize: 15.5,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 2px 8px rgba(6, 78, 59, 0.06)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 18px rgba(212, 175, 55, 0.3)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(6, 78, 59, 0.06)';
                  }}
                >
                  <Compass size={17} color={C.green} />
                  <span>EXPLORE JOURNEYS</span>
                </button>
              </div>

              {/* Trust Indicators Pill Row */}
              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  fontSize: 13,
                  color: '#4B5563',
                  fontWeight: 700
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={16} color={C.emerald} />
                  <span>Guaranteed Seat Hold</span>
                </div>
                <span style={{ color: '#D4AF37' }}>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Navigation size={15} color="#D4AF37" />
                  <span>Live Pickup Hubs</span>
                </div>
                <span style={{ color: '#D4AF37' }}>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={15} color={C.emerald} />
                  <span>15,000+ Heading Home</span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Interactive Onam Travel Diorama Scene */}
            <div className="tvn-hero-visual-col">
              <Hero3DScene onExploreRides={scrollToSearch} />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE FLOATING GLASS SEARCH CARD */}
      {/* ========================================================================= */}
      <div
        id="tvn-search-card"
        style={{
          maxWidth: 1060,
          margin: '-80px auto 0',
          padding: '0 20px',
          position: 'relative',
          zIndex: 30
        }}
      >
        <div
          className="kasavu-glow-card"
          style={{
            borderRadius: 24,
            padding: '30px 26px',
            border: '1.5px solid rgba(212, 175, 55, 0.45)'
          }}
        >
          {/* Festival Travel Date Presets */}
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 900,
                color: C.green,
                marginBottom: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                letterSpacing: 0.5,
                textTransform: 'uppercase'
              }}
            >
              <Calendar size={15} color={C.gold} />
              <span>PICK YOUR ONAM TRAVEL DATE:</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ONAM_DAYS.map(day => {
                const isSelected = search.date === day.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setSearch(s => ({ ...s, date: day.date }))}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 999,
                      border: `1.5px solid ${isSelected ? C.green : '#E5E0D0'}`,
                      background: isSelected ? 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)' : '#FFFDF5',
                      color: isSelected ? '#FDE047' : C.charcoal,
                      fontSize: 12.5,
                      fontWeight: isSelected ? 900 : 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 4px 12px rgba(6, 78, 59, 0.25)' : 'none'
                    }}
                  >
                    <span>{day.label}</span>
                    <span style={{ fontSize: 11, opacity: isSelected ? 0.9 : 0.65 }}>
                      ({day.date.slice(5)})
                    </span>
                    {day.surge && (
                      <span
                        style={{
                          fontSize: 10,
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: isSelected ? 'rgba(253, 224, 71, 0.25)' : '#FEF9C3',
                          color: isSelected ? '#FDE047' : '#A16207',
                          fontWeight: 900
                        }}
                      >
                        {day.surge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Inputs Grid with Gold Focus Outline */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 14,
              alignItems: 'start',
              position: 'relative'
            }}
          >
            {/* Leaving From */}
            <Field label="Leaving From" required>
              <div style={{ position: 'relative' }}>
                <input
                  id="search-from-input"
                  style={{ ...inputStyle, paddingLeft: 36 }}
                  placeholder="e.g. Bengaluru"
                  value={search.from}
                  onFocus={() => setOpenField('from')}
                  onChange={e => setSearch(s => ({ ...s, from: e.target.value }))}
                />
                <MapPin
                  size={16}
                  color={C.green}
                  style={{ position: 'absolute', left: 12, top: 13, pointerEvents: 'none' }}
                />

                {openField === 'from' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 50,
                      left: 0,
                      right: 0,
                      background: '#fff',
                      border: `1.5px solid ${C.border}`,
                      borderRadius: 14,
                      boxShadow: shadowXl,
                      zIndex: 60,
                      maxHeight: 230,
                      overflowY: 'auto'
                    }}
                  >
                    <div style={{ padding: '8px 14px', fontSize: 11, fontWeight: 900, color: C.gray, background: C.ivory, textTransform: 'uppercase' }}>
                      Major Departure Hubs
                    </div>
                    {CITIES.filter(c =>
                      c.toLowerCase().includes((search.from || '').toLowerCase())
                    ).map(c => (
                      <div
                        key={c}
                        onMouseDown={() => {
                          setSearch(s => ({ ...s, from: c }));
                          setOpenField(null);
                        }}
                        style={{
                          padding: '11px 14px',
                          fontSize: 13.5,
                          cursor: 'pointer',
                          borderBottom: `1px solid ${C.borderSubtle}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          fontWeight: 600
                        }}
                      >
                        <MapPin size={14} color={C.green} /> {c}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <ErrorText>{errors?.from}</ErrorText>
            </Field>

            {/* Destination in Kerala */}
            <Field label="Going To (Kerala)" required>
              <div style={{ position: 'relative' }}>
                <input
                  id="search-to-input"
                  style={{ ...inputStyle, paddingLeft: 36 }}
                  placeholder="e.g. Kochi / Thrissur"
                  value={search.to}
                  onFocus={() => setOpenField('to')}
                  onChange={e => setSearch(s => ({ ...s, to: e.target.value }))}
                />
                <Heart
                  size={15}
                  color={C.goldDark}
                  style={{ position: 'absolute', left: 12, top: 14, pointerEvents: 'none' }}
                />

                {openField === 'to' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 50,
                      left: 0,
                      right: 0,
                      background: '#fff',
                      border: `1.5px solid ${C.border}`,
                      borderRadius: 14,
                      boxShadow: shadowXl,
                      zIndex: 60,
                      maxHeight: 230,
                      overflowY: 'auto'
                    }}
                  >
                    <div style={{ padding: '8px 14px', fontSize: 11, fontWeight: 900, color: C.gray, background: C.ivory, textTransform: 'uppercase' }}>
                      Kerala Homecoming Destinations
                    </div>
                    {['Kochi', 'Thrissur', 'Kozhikode', 'Thiruvananthapuram', 'Kannur', 'Kottayam', 'Palakkad', 'Alappuzha', 'Kollam']
                      .filter(c => c.toLowerCase().includes((search.to || '').toLowerCase()))
                      .map(c => (
                        <div
                          key={c}
                          onMouseDown={() => {
                            setSearch(s => ({ ...s, to: c }));
                            setOpenField(null);
                          }}
                          style={{
                            padding: '11px 14px',
                            fontSize: 13.5,
                            cursor: 'pointer',
                            borderBottom: `1px solid ${C.borderSubtle}`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            fontWeight: 600
                          }}
                        >
                          <MapPin size={14} color={C.goldDark} /> {c}
                        </div>
                      ))}
                  </div>
                )}
              </div>
              <ErrorText>{errors?.to}</ErrorText>
            </Field>

            {/* Travel Date Picker */}
            <Field label="Travel Date" required>
              <input
                id="search-date-input"
                type="date"
                style={inputStyle}
                value={search.date}
                onChange={e => setSearch(s => ({ ...s, date: e.target.value }))}
              />
              <ErrorText>{errors?.date}</ErrorText>
            </Field>

            {/* Passengers Stepper */}
            <Field label="Travelers">
              <div
                style={{
                  ...inputStyle,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  userSelect: 'none'
                }}
              >
                <span style={{ fontWeight: 700 }}>
                  {search.passengers} traveler{search.passengers > 1 ? 's' : ''}
                </span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setSearch(s => ({ ...s, passengers: Math.max(1, s.passengers - 1) }))
                    }
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      border: `1px solid ${C.border}`,
                      background: C.graySubtle,
                      cursor: 'pointer',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    –
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSearch(s => ({ ...s, passengers: Math.min(6, s.passengers + 1) }))
                    }
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      border: `1px solid ${C.border}`,
                      background: C.graySubtle,
                      cursor: 'pointer',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </Field>

            {/* Transport Mode Selection */}
            <Field label="Mode">
              <select
                id="search-mode-select"
                style={inputStyle}
                value={search.mode}
                onChange={e => setSearch(s => ({ ...s, mode: e.target.value }))}
              >
                <option value="all">Bus + Train (All)</option>
                <option value="bus">Express Bus Only</option>
                <option value="train">Special Train Only</option>
              </select>
            </Field>
          </div>

          {/* Search CTA Button with Lift & Arrow Forward Motion */}
          <div style={{ marginTop: 22 }}>
            <button
              id="search-submit-btn"
              type="button"
              disabled={loading}
              onClick={onSearch}
              className="btn-primary-onam"
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 16,
                fontFamily: FONT_HEADING,
                fontWeight: 900,
                fontSize: 16.5,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                opacity: loading ? 0.75 : 1
              }}
            >
              <Search size={20} color="#FDE047" />
              <span>{loading ? 'Finding Best Onam Rides…' : 'FIND MY WAY HOME'}</span>
              <ArrowRight size={18} className="btn-arrow-icon" color="#FDE047" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. SECTION 2: “ONE JOURNEY. MANY HOMES.” (ANIMATED GOLDEN TRAVEL PATHS) */}
      {/* ========================================================================= */}
      <section
        id="tvn-routes-section"
        style={{
          maxWidth: 1240,
          margin: '90px auto 0',
          padding: '0 20px'
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 40px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: C.goldSoft,
              color: '#A16207',
              border: '1px solid #D4AF37',
              padding: '4px 14px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 900,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 10
            }}
          >
            <Compass size={13} />
            POPULAR FESTIVE CORRIDORS
          </div>

          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 900,
              color: C.green,
              lineHeight: 1.1,
              margin: '0 0 12px'
            }}
          >
            ONE JOURNEY. MANY HOMES.
          </h2>
          <p style={{ fontSize: 15.5, color: C.gray, margin: 0, lineHeight: 1.6 }}>
            Connecting major work hubs across India directly to every district in Kerala. Express schedules guaranteed for Onam week.
          </p>
        </div>

        {/* 3D Illustrated Route Cards Grid with Distinct Accent Palettes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 20
          }}
        >
          {POPULAR_ROUTES.slice(0, 6).map((route, idx) => {
            const accent = routeAccents[idx % routeAccents.length];
            return (
              <div
                key={route.from + route.to}
                onClick={() => handleRouteCardClick(route)}
                className="card-tilt-3d"
                style={{
                  background: '#FFFDF5',
                  border: `1.5px solid ${accent.border}`,
                  borderRadius: 20,
                  padding: '22px 20px',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 4px 16px rgba(6, 78, 59, 0.04)'
                }}
              >
                {/* Header Accent Badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span
                    style={{
                      background: accent.bg,
                      color: accent.tag,
                      padding: '4px 10px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 800
                    }}
                  >
                    {route.tag}
                  </span>

                  <span
                    style={{
                      fontSize: 11.5,
                      color: '#A16207',
                      fontWeight: 800,
                      background: '#FEF9C3',
                      padding: '4px 8px',
                      borderRadius: 6
                    }}
                  >
                    {route.buses} Rides Scheduled
                  </span>
                </div>

                {/* Animated Golden Travel Path: Origin 🟢 ─── ✦ ─── 🟡 Destination */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '8px 0 16px' }}>
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 700, textTransform: 'uppercase' }}>DEPARTURE</div>
                    <div style={{ fontFamily: FONT_HEADING, fontSize: 20, fontWeight: 900, color: C.charcoal }}>{route.from}</div>
                  </div>

                  {/* Animated Golden Route Line with Moving Indicator */}
                  <div style={{ flex: 1, margin: '0 14px', position: 'relative', textAlign: 'center' }}>
                    <svg width="100%" height="28" viewBox="0 0 140 28">
                      {/* Green Starting Point */}
                      <circle cx="10" cy="14" r="5" fill="#059669" filter="drop-shadow(0 0 4px #059669)" />
                      {/* Gold Route Line */}
                      <line
                        x1="16"
                        y1="14"
                        x2="124"
                        y2="14"
                        stroke="#D4AF37"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                        className="animated-road-dash"
                      />
                      {/* Orange Moving Traveler Indicator ✦ */}
                      <circle cx="70" cy="14" r="4.5" fill="#F97316" filter="drop-shadow(0 0 6px #F97316)" />
                      {/* Destination Sun Yellow Glow */}
                      <circle cx="130" cy="14" r="5" fill="#FACC15" filter="drop-shadow(0 0 6px #FACC15)" />
                    </svg>
                    <span style={{ fontSize: 11, fontWeight: 900, color: C.green, background: '#FFFDF5', padding: '0 6px' }}>
                      {route.time}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 700, textTransform: 'uppercase' }}>DESTINATION</div>
                    <div style={{ fontFamily: FONT_HEADING, fontSize: 20, fontWeight: 900, color: C.green }}>{route.to}</div>
                  </div>
                </div>

                {/* Scenic highway info & Price */}
                <div
                  style={{
                    borderTop: '1px solid #F3EEDB',
                    paddingTop: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontSize: 12, color: C.gray, fontWeight: 600 }}>
                    {route.scenic}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, color: C.gray }}>From</span>
                    <span style={{ fontFamily: FONT_HEADING, fontSize: 17, fontWeight: 900, color: C.green }}>
                      {route.price}
                    </span>
                    <ArrowUpRight size={15} color={C.goldDark} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SECTION 3: “TRAVEL TOGETHER” (WARM IVORY BACKGROUND + 3D CARDS) */}
      {/* ========================================================================= */}
      <section
        style={{
          maxWidth: 1240,
          margin: '90px auto 0',
          padding: '0 20px'
        }}
      >
        <div
          style={{
            background: '#FFF8E7',
            borderRadius: 32,
            padding: '52px 36px',
            border: '1.5px solid rgba(212, 175, 55, 0.4)',
            boxShadow: shadowLg,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 40px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: C.greenSoft,
                color: C.green,
                border: '1px solid #059669',
                padding: '4px 14px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 900,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                marginBottom: 10
              }}
            >
              <Users size={13} />
              TRAVEL HOME TOGETHER
            </div>

            <h2
              style={{
                fontFamily: FONT_HEADING,
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 900,
                color: C.green,
                lineHeight: 1.1,
                margin: '0 0 12px'
              }}
            >
              TRAVEL HOME <span className="kasavu-gold-text">TOGETHER</span>.
            </h2>
            <p style={{ fontSize: 15.5, color: '#4B5563', margin: 0, lineHeight: 1.6 }}>
              Homecoming is sweeter when shared. Group convoys, shared pickup coordination, and adjoining berths with family & friends.
            </p>
          </div>

          {/* 3 Interactive Cards with 3D Hover & Distinct Accent Glows */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 24
            }}
          >
            {[
              {
                title: 'CREATE A GROUP',
                desc: 'Generate a private Onam convoy code. Invite colleagues & cousins to reserve contiguous berths.',
                accent: '#059669', // Emerald Green
                accentBg: '#ECFDF5',
                icon: Users,
                badge: 'Group Convoys'
              },
              {
                title: 'JOIN A PICKUP',
                desc: 'Coordinate at Silk Board, Majestic, or Electronic City hubs with dedicated companion tracking.',
                accent: '#D4AF37', // Kasavu Gold
                accentBg: '#FEF9C3',
                icon: MapPin,
                badge: 'Live Hubs'
              },
              {
                title: 'SHARE YOUR JOURNEY',
                desc: '1-click WhatsApp trip tracking for parents at home with real-time ETA and rest stop updates.',
                accent: '#F97316', // Marigold Orange
                accentBg: '#FFEDD5',
                icon: Share2,
                badge: 'WhatsApp GPS'
              },
            ].map((card, i) => (
              <div
                key={card.title}
                onClick={() => go('groups')}
                className="card-tilt-3d"
                style={{
                  background: '#FFFFFF',
                  border: `1.5px solid ${card.accent}`,
                  borderRadius: 22,
                  padding: '28px 24px',
                  cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(6, 78, 59, 0.05)',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: card.accentBg,
                    border: `1px solid ${card.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16
                  }}
                >
                  <card.icon size={24} color={card.accent} />
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    fontSize: 10.5,
                    fontWeight: 900,
                    color: card.accent,
                    background: card.accentBg,
                    padding: '3px 8px',
                    borderRadius: 6,
                    marginBottom: 8,
                    letterSpacing: 0.5
                  }}
                >
                  {card.badge}
                </div>

                <h3
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: 19,
                    fontWeight: 900,
                    color: C.green,
                    marginBottom: 8
                  }}
                >
                  {card.title}
                </h3>

                <p style={{ fontSize: 13.5, color: '#4B5563', lineHeight: 1.55, margin: '0 0 16px' }}>
                  {card.desc}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: card.accent }}>
                  <span>Explore Features</span>
                  <ChevronRight size={15} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. SECTION 4: “JOURNEY TIMELINE” (6-STEP VISUAL ROADMAP) */}
      {/* ========================================================================= */}
      <section
        style={{
          maxWidth: 1240,
          margin: '90px auto 0',
          padding: '0 20px'
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 40px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: C.goldSoft,
              color: '#A16207',
              border: '1px solid #D4AF37',
              padding: '4px 14px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 900,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 10
            }}
          >
            <Compass size={13} />
            6-STAGE HOMECOMING ROADMAP
          </div>

          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 900,
              color: C.green,
              lineHeight: 1.1,
              margin: '0 0 12px'
            }}
          >
            JOURNEY TIMELINE
          </h2>
          <p style={{ fontSize: 15.5, color: C.gray, margin: 0, lineHeight: 1.6 }}>
            Follow the golden path from city preparation to the family Onasadya reunion.
          </p>
        </div>

        {/* 6-Stage Visual Timeline with Animated Gold Connecting Line */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 14,
            position: 'relative'
          }}
        >
          {JOURNEY_TIMELINE_STEPS.map((step, idx) => {
            const isActive = activeStepIdx === idx;
            const isCompleted = idx < activeStepIdx;
            return (
              <div
                key={step.step}
                onClick={() => setActiveStepIdx(idx)}
                style={{
                  background: isActive ? '#FFFFFF' : '#FFFDF5',
                  border: `2px solid ${isActive ? '#D4AF37' : '#E5E0D0'}`,
                  borderRadius: 20,
                  padding: '20px 16px',
                  cursor: 'pointer',
                  boxShadow: isActive ? shadowLg : '0 2px 8px rgba(6, 78, 59, 0.04)',
                  transform: isActive ? 'translateY(-6px)' : 'none',
                  transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  position: 'relative'
                }}
              >
                {/* Step Node Indicator */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: isActive
                        ? 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)'
                        : isCompleted
                          ? '#D4AF37'
                          : '#FFF8E7',
                      border: `2px solid ${isActive ? '#FDE047' : isCompleted ? '#D4AF37' : '#059669'}`,
                      color: isActive || isCompleted ? '#FFFDF5' : C.green,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      fontWeight: 900,
                      boxShadow: isActive ? '0 0 12px rgba(212, 175, 55, 0.5)' : 'none'
                    }}
                  >
                    {isCompleted ? <Check size={16} strokeWidth={3} /> : step.emoji}
                  </div>

                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 900,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: step.accentBg,
                      color: step.accentColor,
                      border: `1px solid ${step.accentColor}44`
                    }}
                  >
                    {step.tag}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 900,
                    color: step.accentColor,
                    letterSpacing: 0.6,
                    textTransform: 'uppercase',
                    marginBottom: 4
                  }}
                >
                  {step.phase}
                </div>

                <h3
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: 16,
                    fontWeight: 900,
                    color: C.green,
                    marginBottom: 6,
                    lineHeight: 1.25
                  }}
                >
                  {step.title}
                </h3>

                <p style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. SECTION 5: ONAM MOMENT & COUNTDOWN */}
      {/* ========================================================================= */}
      <section
        style={{
          maxWidth: 1240,
          margin: '90px auto 0',
          padding: '0 20px'
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 36px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#FEF9C3',
              color: '#A16207',
              border: '1px solid #D4AF37',
              padding: '4px 14px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 900,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 10
            }}
          >
            <Sparkles size={13} />
            THIRUVONAM 2026 CELEBRATION
          </div>

          <h2
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 'clamp(30px, 4.5vw, 48px)',
              fontWeight: 900,
              color: C.green,
              lineHeight: 1.08,
              margin: '0 0 12px'
            }}
          >
            “THE BEST DESTINATION IS <span className="kasavu-gold-text">HOME</span>.”
          </h2>
          <p style={{ fontSize: 16, color: '#4B5563', margin: 0, lineHeight: 1.6 }}>
            The aroma of crisp banana chips, Amma’s warm smile, the multi-layered floral Pookalam, and 26 mouth-watering dishes on a fresh plantain leaf.
          </p>
        </div>

        {/* Live Countdown to Thiruvonam Widget */}
        <OnamCountdown onExploreClick={scrollToSearch} />
      </section>

      {/* ========================================================================= */}
      {/* 8. FINAL CALL TO ACTION BANNER */}
      {/* ========================================================================= */}
      <section
        style={{
          maxWidth: 1240,
          margin: '80px auto 30px',
          padding: '0 20px'
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
            borderRadius: 28,
            padding: '46px 36px',
            color: '#FFFDF5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 28,
            flexWrap: 'wrap',
            boxShadow: shadowLg,
            border: '1.5px solid rgba(212, 175, 55, 0.45)'
          }}
        >
          <div style={{ maxWidth: 580 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(212, 175, 55, 0.2)',
                border: '1px solid rgba(212, 175, 55, 0.5)',
                color: '#FDE047',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 900,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                marginBottom: 10
              }}
            >
              <Heart size={12} />
              EVERY JOURNEY LEADS BACK HOME
            </div>

            <h2
              style={{
                fontFamily: FONT_HEADING,
                fontSize: 'clamp(26px, 3.5vw, 36px)',
                fontWeight: 900,
                margin: '0 0 10px',
                color: '#FFFDF5',
                lineHeight: 1.15
              }}
            >
              Ready to go home for <span style={{ color: '#FDE047' }}>ONAM</span>?
            </h2>

            <p style={{ fontSize: 14.5, color: '#E5E7EB', margin: 0, lineHeight: 1.55 }}>
              Seats are booking out fast across Bengaluru, Chennai, Hyderabad and Mumbai. Reserve your window or sleeper berth today.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={scrollToSearch}
              style={{
                background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 100%)',
                border: 'none',
                color: '#022C22',
                padding: '16px 30px',
                borderRadius: 16,
                fontFamily: FONT_HEADING,
                fontWeight: 900,
                fontSize: 16,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 8px 24px rgba(212, 175, 55, 0.4)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0) scale(1)')}
            >
              <span>PLAN MY JOURNEY</span>
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              onClick={() => go('groups')}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1.5px solid rgba(255, 255, 255, 0.3)',
                color: '#FFFDF5',
                padding: '16px 24px',
                borderRadius: 16,
                fontFamily: FONT_HEADING,
                fontWeight: 800,
                fontSize: 15,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)')}
            >
              <Users size={16} />
              <span>Explore Groups</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
