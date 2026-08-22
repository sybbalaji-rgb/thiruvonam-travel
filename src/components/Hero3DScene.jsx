import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Compass, MapPin, Bus, Sun, Moon, Volume2, ShieldCheck, Heart } from 'lucide-react';
import { C, FONT_HEADING } from '../data/mockData';

export function Hero3DScene({ onExploreRides }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [targetPos, setTargetPos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [themeMode, setThemeMode] = useState('sunset'); // 'sunset' | 'night'
  const [busHonkActive, setBusHonkActive] = useState(false);
  const containerRef = useRef(null);

  // Smooth lerp mouse tracking for 3D parallax
  useEffect(() => {
    let animationFrame;
    const lerp = (start, end, factor) => start + (end - start) * factor;

    const loop = () => {
      setMousePos(prev => ({
        x: lerp(prev.x, targetPos.x, 0.08),
        y: lerp(prev.y, targetPos.y, 0.08)
      }));
      animationFrame = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animationFrame);
  }, [targetPos]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTargetPos({ x, y });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTargetPos({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const triggerBusHonk = () => {
    setBusHonkActive(true);
    setTimeout(() => setBusHonkActive(false), 1400);
  };

  // Subtle 3D rotation angles (limited to 5 degrees)
  const rotX = -mousePos.y * 5;
  const rotY = mousePos.x * 6;

  const isNight = themeMode === 'night';

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="scene-perspective"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 640,
        height: 'clamp(440px, 58vh, 560px)',
        margin: '0 auto',
        borderRadius: 32,
        overflow: 'hidden',
        boxShadow: isNight
          ? '0 30px 70px rgba(2, 44, 34, 0.5), 0 0 40px rgba(212, 175, 55, 0.2)'
          : isHovered
            ? '0 32px 75px rgba(6, 78, 59, 0.25), 0 0 35px rgba(212, 175, 55, 0.3)'
            : '0 24px 60px rgba(6, 78, 59, 0.16), 0 10px 25px rgba(212, 175, 55, 0.12)',
        border: '1.5px solid rgba(212, 175, 55, 0.45)',
        background: isNight
          ? 'linear-gradient(180deg, #022C22 0%, #064E3B 45%, #0F2E23 100%)'
          : 'linear-gradient(180deg, #064E3B 0%, #065F46 35%, #F97316 75%, #FFF8E7 100%)',
        transition: 'box-shadow 0.4s ease, background 0.6s ease',
        cursor: 'default',
        userSelect: 'none'
      }}
    >
      {/* ================= 3D ROOT CANVAS CONTAINER ================= */}
      <div
        className="preserve-3d"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        {/* ================= LAYER 1: SKY, DISTANT WESTERN GHATS, CELESTIAL GLOW (Z: -60px) ================= */}
        <div
          className="preserve-3d"
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateZ(-60px) translate(${mousePos.x * -8}px, ${mousePos.y * -5}px)`,
            pointerEvents: 'none'
          }}
        >
          {/* Celestial Orb (Onam Golden Sun or Night Moon) */}
          <div
            style={{
              position: 'absolute',
              top: isNight ? '14%' : '16%',
              right: '16%',
              width: isNight ? 52 : 76,
              height: isNight ? 52 : 76,
              borderRadius: '50%',
              background: isNight
                ? 'radial-gradient(circle, #FFFDF5 0%, #FEF9C3 60%, rgba(254, 249, 195, 0.2) 100%)'
                : 'radial-gradient(circle, #FDE047 0%, #F97316 65%, rgba(249, 115, 22, 0.15) 100%)',
              boxShadow: isNight
                ? '0 0 35px rgba(255, 253, 245, 0.8), 0 0 70px rgba(254, 249, 195, 0.4)'
                : '0 0 50px rgba(253, 224, 71, 0.9), 0 0 90px rgba(249, 115, 22, 0.55)',
              transition: 'all 0.6s ease'
            }}
          />

          {/* Sunset Cloud Drifts */}
          <svg
            viewBox="0 0 600 300"
            style={{
              position: 'absolute',
              top: '8%',
              left: 0,
              width: '100%',
              opacity: isNight ? 0.25 : 0.45,
              transition: 'opacity 0.6s ease'
            }}
          >
            <path
              d="M 40 70 Q 70 40 110 50 Q 150 40 180 70 Q 210 75 220 90 L 30 90 Z"
              fill={isNight ? '#065F46' : '#FFF8E7'}
            />
            <path
              d="M 320 100 Q 360 65 410 80 Q 460 70 500 100 Q 530 105 540 120 L 300 120 Z"
              fill={isNight ? '#047857' : '#FFEDD5'}
            />
          </svg>

          {/* Distant Western Ghats Mountain Silhouette (Deep Kerala Green) */}
          <svg
            viewBox="0 0 600 240"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              bottom: '36%',
              left: 0,
              width: '100%',
              height: '44%'
            }}
          >
            <path
              d="M 0 160 L 60 120 Q 120 70 190 110 L 260 85 Q 330 50 400 100 L 480 75 Q 540 105 600 140 L 600 240 L 0 240 Z"
              fill={isNight ? '#022C22' : '#065F46'}
              opacity="0.85"
            />
            <path
              d="M 0 180 Q 110 130 180 150 L 240 135 Q 300 110 380 160 L 460 130 Q 530 150 600 190 L 600 240 L 0 240 Z"
              fill={isNight ? '#011F18' : '#064E3B'}
            />
          </svg>
        </div>

        {/* ================= LAYER 2: DISTANT KERALA HOME & COCONUT PALMS (Z: -20px) ================= */}
        <div
          className="preserve-3d"
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateZ(-20px) translate(${mousePos.x * -4}px, ${mousePos.y * -3}px)`
          }}
        >
          {/* Traditional Kerala Tharavadu House (Top Right) */}
          <div
            style={{
              position: 'absolute',
              right: '6%',
              bottom: '38%',
              width: 175,
              height: 145,
              filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.35))'
            }}
          >
            {/* Warm Destination Halo Glow ("HOME") */}
            <div
              style={{
                position: 'absolute',
                top: '-35%',
                left: '-25%',
                width: 230,
                height: 210,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(250, 204, 21, 0.45) 0%, rgba(249, 115, 22, 0.18) 50%, transparent 80%)',
                animation: 'tvn-pulse-glow 4s ease-in-out infinite',
                pointerEvents: 'none'
              }}
            />

            {/* House SVG Illustration */}
            <svg viewBox="0 0 170 140" style={{ width: '100%', height: '100%' }}>
              {/* House Base Walls (Warm Ivory / Kasavu White) */}
              <rect x="35" y="60" width="105" height="52" rx="4" fill="#FFF8E7" stroke="#E5E0D0" strokeWidth="1" />

              {/* Wooden Pillars (Kerala Earth #78350F) */}
              <rect x="42" y="70" width="5" height="42" fill="#78350F" rx="1.5" />
              <rect x="70" y="70" width="5" height="42" fill="#78350F" rx="1.5" />
              <rect x="100" y="70" width="5" height="42" fill="#78350F" rx="1.5" />
              <rect x="130" y="70" width="5" height="42" fill="#78350F" rx="1.5" />

              {/* Glowing Warm Amber Windows (#FACC15 & #F97316) */}
              <rect x="52" y="74" width="14" height="20" rx="3" fill="#FACC15" filter="drop-shadow(0 0 8px #F97316)" />
              <line x1="59" y1="74" x2="59" y2="94" stroke="#78350F" strokeWidth="1.5" />
              <line x1="52" y1="84" x2="66" y2="84" stroke="#78350F" strokeWidth="1.5" />

              <rect x="110" y="74" width="14" height="20" rx="3" fill="#FACC15" filter="drop-shadow(0 0 8px #F97316)" />
              <line x1="117" y1="74" x2="117" y2="94" stroke="#78350F" strokeWidth="1.5" />
              <line x1="110" y1="84" x2="124" y2="84" stroke="#78350F" strokeWidth="1.5" />

              {/* Traditional Sloped Terracotta Roof (Flower Red #DC2626 & Kerala Earth #78350F) */}
              <polygon points="88,18 20,62 155,62" fill="#B91C1C" stroke="#78350F" strokeWidth="1.5" />
              {/* Roof Ridge & Tile details */}
              <line x1="88" y1="18" x2="88" y2="62" stroke="#F87171" strokeWidth="2" opacity="0.6" />
              <line x1="50" y1="42" x2="125" y2="42" stroke="#78350F" strokeWidth="1.5" opacity="0.5" />
              <line x1="35" y1="52" x2="140" y2="52" stroke="#78350F" strokeWidth="1.5" opacity="0.5" />

              {/* Golden Finial (Thazhikakudam) on roof apex */}
              <circle cx="88" cy="14" r="4.5" fill="#FDE047" stroke="#D4AF37" strokeWidth="1" />
              <polygon points="88,8 86,14 90,14" fill="#FDE047" />

              {/* Porch Nilavilakku (Traditional Brass Oil Lamp) */}
              <g transform="translate(80, 88)">
                <ellipse cx="8" cy="24" rx="7" ry="2.5" fill="#D4AF37" />
                <rect x="7" y="10" width="2" height="14" fill="#FDE047" />
                <ellipse cx="8" cy="10" rx="8" ry="3" fill="#D4AF37" />
                {/* Flickering Golden Flame */}
                <circle cx="8" cy="6" r="3.5" fill="#F97316" className="nilavilakku-flame" />
                <circle cx="8" cy="6" r="1.5" fill="#FFFDF5" />
              </g>

              {/* "HOME" Floating Badge */}
              <g transform="translate(68, 0)">
                <rect x="0" y="0" width="40" height="15" rx="7.5" fill="#064E3B" stroke="#D4AF37" strokeWidth="1" />
                <text x="20" y="10.5" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="900" fontFamily={FONT_HEADING} letterSpacing="0.8">HOME</text>
              </g>
            </svg>

            {/* Traditional Layered Pookalam at Entrance Courtyard */}
            <div
              style={{
                position: 'absolute',
                bottom: -16,
                left: 18,
                width: 78,
                height: 40,
                transform: 'rotateX(55deg)',
                filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.3))'
              }}
            >
              <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                {/* Outer Ring: Marigold Orange #F97316 */}
                <circle cx="50" cy="50" r="48" fill="#F97316" />
                {/* Second Ring: Onam Sun Yellow #FACC15 */}
                <circle cx="50" cy="50" r="40" fill="#FACC15" />
                {/* Third Ring: Kerala Deep Green #064E3B */}
                <circle cx="50" cy="50" r="32" fill="#064E3B" />
                {/* Fourth Ring: Pookalam Pink #EC4899 */}
                <circle cx="50" cy="50" r="24" fill="#EC4899" />
                {/* Fifth Ring: Jasmine White #FFFDF5 */}
                <circle cx="50" cy="50" r="16" fill="#FFFDF5" />
                {/* Core: Flower Red #DC2626 & Kasavu Gold #D4AF37 */}
                <circle cx="50" cy="50" r="8" fill="#D4AF37" />
                {/* Floral Petal Spoke Accents */}
                {Array.from({ length: 8 }).map((_, i) => (
                  <ellipse
                    key={i}
                    cx="50"
                    cy="26"
                    rx="3.5"
                    ry="9"
                    fill="#FEF9C3"
                    transform={`rotate(${i * 45} 50 50)`}
                  />
                ))}
              </svg>
            </div>
          </div>

          {/* Lush Swaying Kerala Coconut Palms (Emerald & Deep Green) */}
          <div
            className="coconut-sway"
            style={{
              position: 'absolute',
              right: '2%',
              bottom: '36%',
              width: 130,
              height: 190,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.25))'
            }}
          >
            <svg viewBox="0 0 130 190" style={{ width: '100%', height: '100%' }}>
              <path d="M 70 190 Q 76 110 50 45" stroke="#78350F" strokeWidth="8" strokeLinecap="round" fill="none" />
              <path d="M 70 190 Q 76 110 50 45" stroke="#A16207" strokeWidth="4.5" strokeLinecap="round" fill="none" opacity="0.6" />
              <circle cx="48" cy="46" r="5" fill="#047857" />
              <circle cx="54" cy="48" r="4.5" fill="#059669" />
              <circle cx="44" cy="50" r="4" fill="#064E3B" />
              <path d="M 50 45 Q 15 15 -10 35" stroke="#047857" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M 50 45 Q 10 40 5 70" stroke="#059669" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M 50 45 Q 60 5 95 15" stroke="#064E3B" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M 50 45 Q 90 25 125 50" stroke="#059669" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <path d="M 50 45 Q 75 55 105 85" stroke="#064E3B" strokeWidth="5" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <div
            className="coconut-sway"
            style={{
              position: 'absolute',
              left: '4%',
              bottom: '36%',
              width: 100,
              height: 160,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.25))',
              animationDelay: '-3s'
            }}
          >
            <svg viewBox="0 0 100 160" style={{ width: '100%', height: '100%' }}>
              <path d="M 40 160 Q 30 90 60 40" stroke="#78350F" strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="58" cy="42" r="4" fill="#047857" />
              <path d="M 60 40 Q 25 10 0 30" stroke="#047857" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M 60 40 Q 75 5 100 20" stroke="#059669" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M 60 40 Q 85 45 95 75" stroke="#064E3B" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </div>

        {/* ================= LAYER 3: WINDING KERALA HIGHWAY (Z: 0px) ================= */}
        <div
          className="preserve-3d"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none'
          }}
        >
          <svg
            viewBox="0 0 600 480"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '100%',
              height: '75%'
            }}
          >
            {/* Lush Green Roadside Shoulder */}
            <path
              d="M 0 280 Q 240 240 600 220 L 600 480 L 0 480 Z"
              fill={isNight ? '#022C22' : '#064E3B'}
            />

            {/* Asphalt Highway Body */}
            <path
              d="M -40 480 Q 200 420 320 280 Q 420 180 540 190 L 590 205 Q 460 210 390 310 Q 300 460 380 480 Z"
              fill="#1F2937"
            />
            <path
              d="M -40 480 Q 200 420 320 280 Q 420 180 540 190 L 575 200 Q 450 205 380 305 Q 290 450 350 480 Z"
              fill="#374151"
            />

            {/* Kasavu Gold Animated Center Dashed Line */}
            <path
              d="M 80 480 Q 260 400 350 290 Q 430 195 555 198"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="4"
              className="animated-road-dash"
            />

            {/* Road Edge Reflectors (Glowing Marigold LED studs #F97316) */}
            <circle cx="160" cy="440" r="3.5" fill="#F97316" filter="drop-shadow(0 0 6px #F97316)" />
            <circle cx="250" cy="380" r="3" fill="#F97316" filter="drop-shadow(0 0 5px #F97316)" />
            <circle cx="330" cy="315" r="2.5" fill="#F97316" filter="drop-shadow(0 0 4px #F97316)" />
            <circle cx="410" cy="245" r="2" fill="#F97316" filter="drop-shadow(0 0 4px #F97316)" />

            {/* Milestone Signboard: "KERALA • HOME" */}
            <g transform="translate(420, 320) scale(0.9)">
              <rect x="0" y="0" width="34" height="42" rx="17" fill="#FFF8E7" stroke="#1F2937" strokeWidth="2" />
              <path d="M 0 0 Q 17 -10 34 0 L 34 16 L 0 16 Z" fill="#064E3B" />
              <text x="17" y="11" textAnchor="middle" fill="#FDE047" fontSize="7" fontWeight="900" fontFamily={FONT_HEADING}>KL</text>
              <text x="17" y="27" textAnchor="middle" fill="#1F2937" fontSize="8" fontWeight="800">HOME</text>
              <text x="17" y="37" textAnchor="middle" fill="#064E3B" fontSize="7" fontWeight="800">0 KM</text>
            </g>
          </svg>
        </div>

        {/* ================= LAYER 4: 3D HERO KERALA BUS ("HOMEBOUND") (Z: +35px) ================= */}
        <div
          className="preserve-3d bus-vibration"
          style={{
            position: 'absolute',
            left: '10%',
            bottom: '14%',
            width: 'clamp(300px, 54%, 390px)',
            height: 180,
            transform: `translateZ(35px) translate(${mousePos.x * 10}px, ${mousePos.y * 6}px)`,
            cursor: 'pointer',
            filter: 'drop-shadow(0 26px 36px rgba(0, 0, 0, 0.45))'
          }}
          onClick={triggerBusHonk}
          title="Click to honk the Onam Express bus!"
        >
          {/* Soft Golden Atmospheric Glow behind 3D Bus */}
          <div
            style={{
              position: 'absolute',
              top: '10%',
              left: '10%',
              width: '80%',
              height: '80%',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(212, 175, 55, 0.35) 0%, rgba(249, 115, 22, 0.15) 50%, transparent 80%)',
              filter: 'blur(25px)',
              pointerEvents: 'none'
            }}
          />

          {/* Volumetric Headlight Beams */}
          <div
            className="headlight-pulse"
            style={{
              position: 'absolute',
              top: 55,
              right: -120,
              width: 170,
              height: 90,
              transform: 'rotate(-8deg)',
              background: 'radial-gradient(ellipse at left, rgba(254, 249, 195, 0.8) 0%, rgba(250, 204, 21, 0.35) 45%, transparent 75%)',
              clipPath: 'polygon(0% 35%, 100% 0%, 100% 100%, 0% 65%)',
              pointerEvents: 'none'
            }}
          />

          {/* Honk Audio / Visual Bubble when clicked */}
          {busHonkActive && (
            <div
              style={{
                position: 'absolute',
                top: -36,
                right: 30,
                background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 100%)',
                color: '#022C22',
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 900,
                fontFamily: FONT_HEADING,
                boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                animation: 'tvn-scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                zIndex: 40
              }}
            >
              <Volume2 size={15} />
              <span>PEEP PEEP! ONAM EXPRESS!</span>
            </div>
          )}

          {/* Realistic Kerala Luxury Bus SVG with Distinct Onam Color Palette */}
          <svg viewBox="0 0 380 180" style={{ width: '100%', height: '100%' }}>
            <defs>
              {/* Kerala Deep Green Body Metallic */}
              <linearGradient id="onam-bus-body" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#047857" />
                <stop offset="40%" stopColor="#064E3B" />
                <stop offset="85%" stopColor="#022C22" />
                <stop offset="100%" stopColor="#064E3B" />
              </linearGradient>

              {/* Kasavu Gold Stripe #D4AF37 */}
              <linearGradient id="kasavu-stripe-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="35%" stopColor="#FDE047" />
                <stop offset="70%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#A16207" />
              </linearGradient>

              {/* Warm Ivory Window Gradient */}
              <linearGradient id="bus-window-ivory" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#064E3B" stopOpacity="0.9" />
                <stop offset="60%" stopColor="#047857" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.5" />
              </linearGradient>

              <radialGradient id="bus-wheel-hub" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E5E7EB" />
                <stop offset="60%" stopColor="#6B7280" />
                <stop offset="100%" stopColor="#1F2937" />
              </radialGradient>
            </defs>

            {/* Ground Shadow */}
            <ellipse cx="190" cy="162" rx="165" ry="14" fill="rgba(0, 0, 0, 0.45)" filter="blur(6px)" />

            {/* Main Coach Chassis */}
            <path
              d="M 25 140 L 20 50 Q 22 26 50 24 L 320 24 Q 355 26 368 65 L 372 135 Q 370 144 350 145 L 325 145 Q 320 120 295 120 Q 270 120 265 145 L 140 145 Q 135 120 110 120 Q 85 120 80 145 L 35 145 Q 25 144 25 140 Z"
              fill="url(#onam-bus-body)"
              stroke="#059669"
              strokeWidth="2"
            />

            {/* Roof AC & Scoop */}
            <rect x="110" y="14" width="160" height="12" rx="4" fill="#022C22" stroke="#D4AF37" strokeWidth="1" />
            <rect x="130" y="17" width="120" height="6" rx="2" fill="#064E3B" />

            {/* Kasavu Gold Signature Ribbons & Ivory Highlight */}
            <path d="M 22 92 L 368 92 L 364 102 L 24 102 Z" fill="url(#kasavu-stripe-gold)" />
            <path d="M 25 106 L 362 106 L 360 110 L 26 110 Z" fill="#FFF8E7" />

            {/* Front Driver Windshield with 3D Curve */}
            <path
              d="M 315 32 L 348 32 Q 364 45 366 75 L 320 75 Z"
              fill="#064E3B"
              stroke="#FFF8E7"
              strokeWidth="1.5"
            />
            <path d="M 324 35 L 345 35 L 332 72 L 320 72 Z" fill="rgba(255, 255, 255, 0.25)" />

            {/* Passenger Windows with Warm Interior Glow */}
            {[
              { x: 40, w: 42 },
              { x: 88, w: 42 },
              { x: 136, w: 42 },
              { x: 184, w: 42 },
              { x: 232, w: 42 },
              { x: 280, w: 30 }
            ].map((win, idx) => (
              <g key={idx}>
                <rect
                  x={win.x}
                  y={32}
                  width={win.w}
                  height={44}
                  rx={6}
                  fill="url(#bus-window-ivory)"
                  stroke="#D4AF37"
                  strokeWidth="1.2"
                />
                <rect
                  x={win.x + 2}
                  y={52}
                  width={win.w - 4}
                  height={22}
                  rx={3}
                  fill="rgba(250, 204, 21, 0.28)"
                />
                <circle cx={win.x + win.w / 2 - 3} cy={50} r={6} fill="#022C22" opacity="0.85" />
                <path
                  d={`M ${win.x + win.w / 2 - 11} 68 Q ${win.x + win.w / 2 - 3} 56 ${win.x + win.w / 2 + 5} 68 Z`}
                  fill="#022C22"
                  opacity="0.85"
                />
                <line
                  x1={win.x + 4}
                  y1={36}
                  x2={win.x + win.w - 10}
                  y2={72}
                  stroke="rgba(255, 255, 255, 0.35)"
                  strokeWidth="1.5"
                />
              </g>
            ))}

            {/* Glowing Destination LED Board: "HOMEBOUND" */}
            <g transform="translate(130, 78)">
              <rect x="0" y="0" width="130" height="12" rx="3" fill="#011F18" stroke="#D4AF37" strokeWidth="1" />
              <text
                x="65"
                y="9"
                textAnchor="middle"
                fill="#FDE047"
                fontSize="7.5"
                fontWeight="900"
                fontFamily={FONT_HEADING}
                letterSpacing="1.2"
              >
                ● HOMEBOUND • THIRUVONAM EXPRESS ●
              </text>
            </g>

            {/* THIRUVONAM Brand Gold Typography */}
            <text
              x="195"
              y="128"
              textAnchor="middle"
              fill="#FDE047"
              fontSize="13"
              fontWeight="900"
              fontFamily={FONT_HEADING}
              letterSpacing="2.5"
              filter="drop-shadow(0 1px 2px rgba(0,0,0,0.8))"
            >
              THIRUVONAM
            </text>

            {/* Headlights: Twin Crystal Projectors */}
            <rect x="362" y="106" width="9" height="16" rx="3" fill="#FFFDF5" stroke="#FDE047" strokeWidth="1" filter="drop-shadow(0 0 12px #FEF9C3)" />
            <circle cx="366" cy="114" r="3.5" fill="#FACC15" />
            <circle cx="366" cy="114" r="1.5" fill="#FFFFFF" />

            {/* Wheels Assemblies with Kasavu Gold Hub Cap */}
            <g transform="translate(295, 145)">
              <circle cx="0" cy="0" r="22" fill="#1F2937" stroke="#111" strokeWidth="3" />
              <circle cx="0" cy="0" r="14" fill="url(#bus-wheel-hub)" className="animated-wheel" />
              {Array.from({ length: 6 }).map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-13"
                  x2="0"
                  y2="13"
                  stroke="#FFF8E7"
                  strokeWidth="2"
                  transform={`rotate(${i * 30})`}
                  className="animated-wheel"
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#D4AF37" />
            </g>

            <g transform="translate(110, 145)">
              <circle cx="0" cy="0" r="22" fill="#1F2937" stroke="#111" strokeWidth="3" />
              <circle cx="0" cy="0" r="14" fill="url(#bus-wheel-hub)" className="animated-wheel" />
              {Array.from({ length: 6 }).map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-13"
                  x2="0"
                  y2="13"
                  stroke="#FFF8E7"
                  strokeWidth="2"
                  transform={`rotate(${i * 30})`}
                  className="animated-wheel"
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#D4AF37" />
            </g>
          </svg>
        </div>

        {/* ================= LAYER 5: TRAVEL SUITCASES & FLOATING PARTICLES (Z: +60px) ================= */}
        <div
          className="preserve-3d"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            transform: `translateZ(60px) translate(${mousePos.x * 12}px, ${mousePos.y * 8}px)`
          }}
        >
          {/* Stacks of Travel Luggage with City Tags (Bottom Left) */}
          <div
            style={{
              position: 'absolute',
              left: '5%',
              bottom: '8%',
              width: 90,
              height: 70,
              filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))'
            }}
          >
            <svg viewBox="0 0 90 70" style={{ width: '100%', height: '100%' }}>
              {/* Bottom Large Vintage Leather Trunk #78350F */}
              <rect x="5" y="32" width="75" height="34" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
              <line x1="20" y1="32" x2="20" y2="66" stroke="#D4AF37" strokeWidth="2.5" />
              <line x1="65" y1="32" x2="65" y2="66" stroke="#D4AF37" strokeWidth="2.5" />
              <rect x="36" y="44" width="12" height="7" rx="1.5" fill="#FDE047" />

              {/* Tag: BLR -> COK */}
              <rect x="52" y="40" width="22" height="14" rx="2" fill="#FFF8E7" stroke="#D4AF37" strokeWidth="1" />
              <text x="63" y="50" textAnchor="middle" fill="#064E3B" fontSize="6.5" fontWeight="900">BLR✈COK</text>

              {/* Top Travel Suitcase (Deep Green #064E3B) */}
              <rect x="18" y="12" width="52" height="23" rx="4" fill="#064E3B" stroke="#D4AF37" strokeWidth="1.5" />
              <line x1="30" y1="12" x2="30" y2="35" stroke="#FDE047" strokeWidth="2" />
              <line x1="58" y1="12" x2="58" y2="35" stroke="#FDE047" strokeWidth="2" />
              <path d="M 38 12 Q 44 4 50 12" stroke="#78350F" strokeWidth="3" fill="none" strokeLinecap="round" />
              <circle cx="44" cy="23" r="5.5" fill="#D4AF37" />
              <text x="44" y="25" textAnchor="middle" fill="#022C22" fontSize="4.5" fontWeight="900">ONAM</text>
            </svg>
          </div>

          {/* Floating Onam Elements: Petals, Golden Dust, Fireflies */}
          {[
            { top: '20%', left: '14%', size: 6, color: '#FDE047', delay: '0s' },
            { top: '32%', left: '38%', size: 8, color: '#F97316', delay: '-1.5s' },
            { top: '16%', left: '65%', size: 5, color: '#EC4899', delay: '-3s' },
            { top: '52%', left: '82%', size: 7, color: '#FACC15', delay: '-2s' },
            { top: '45%', left: '25%', size: 6, color: '#FFFDF5', delay: '-4s' },
            { top: '68%', left: '70%', size: 8, color: '#D4AF37', delay: '-0.8s' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="floating-firefly"
              style={{
                position: 'absolute',
                top: item.top,
                left: item.left,
                width: item.size,
                height: item.size,
                borderRadius: '50%',
                backgroundColor: item.color,
                boxShadow: `0 0 12px ${item.color}, 0 0 24px ${item.color}`,
                animationDelay: item.delay
              }}
            />
          ))}
        </div>
      </div>

      {/* ================= TOP RIGHT CONTROLS OVERLAY ================= */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          display: 'flex',
          gap: 8,
          zIndex: 50
        }}
      >
        <button
          type="button"
          onClick={() => setThemeMode(m => (m === 'sunset' ? 'night' : 'sunset'))}
          title={`Switch to ${isNight ? 'Sunset' : 'Night'} lighting`}
          style={{
            background: 'rgba(2, 44, 34, 0.82)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(212, 175, 55, 0.45)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#FDE047',
            fontSize: 11.5,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        >
          {isNight ? <Sun size={13} color="#FDE047" /> : <Moon size={13} color="#FDE047" />}
          <span>{isNight ? 'Golden Sunset' : 'Starlit Night'}</span>
        </button>
      </div>

      {/* ================= BOTTOM METRIC BAR ================= */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 14,
          right: 14,
          background: 'rgba(2, 44, 34, 0.86)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(212, 175, 55, 0.4)',
          borderRadius: 16,
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          zIndex: 50,
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#059669',
              boxShadow: '0 0 8px #059669',
              display: 'inline-block'
            }}
          />
          <span style={{ fontSize: 12, fontWeight: 800, color: '#FFFDF5', letterSpacing: 0.2 }}>
            Garuda Volvo B11R Multi-Axle • 2+1 Sleeper
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11.5, color: '#FEF9C3' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
            <MapPin size={12} color="#D4AF37" /> Silk Board ➔ Kochi
          </span>
          <span style={{ color: 'rgba(212, 175, 55, 0.4)' }}>|</span>
          <span style={{ fontWeight: 900, color: '#059669' }}>
            ● LIVE GPS ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
}
