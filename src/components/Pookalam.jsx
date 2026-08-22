import React, { useState } from 'react';
import { C } from '../data/mockData';

export function Pookalam({
  size = 220,
  spin = false,
  speed = 28,
  opacity = 1,
  interactive = false,
  className = ''
}) {
  const [hovered, setHovered] = useState(false);

  // Distinct Onam Layered Petal Palette
  const rings = [
    { r: 96, petals: 20, len: 32, w: 14, color: '#F97316', opacity: 0.95, name: 'marigold' },
    { r: 78, petals: 16, len: 26, w: 12, color: '#D4AF37', opacity: 0.92, name: 'gold' },
    { r: 62, petals: 14, len: 22, w: 10, color: '#EC4899', opacity: 0.92, name: 'pink' },
    { r: 46, petals: 12, len: 18, w: 9, color: '#064E3B', opacity: 0.94, name: 'green' },
    { r: 32, petals: 10, len: 14, w: 7, color: '#DC2626', opacity: 0.9, name: 'red' },
    { r: 18, petals: 8, len: 10, w: 5, color: '#FFFDF5', opacity: 0.95, name: 'jasmine' },
  ];

  return (
    <div
      className={className}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        opacity,
        pointerEvents: interactive ? 'auto' : 'none',
        cursor: interactive ? 'pointer' : 'default',
        userSelect: 'none',
        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), filter 0.4s ease',
        transform: hovered ? 'scale(1.06)' : 'scale(1)',
        filter: hovered
          ? 'drop-shadow(0 8px 24px rgba(212, 175, 55, 0.45)) drop-shadow(0 0 15px rgba(249, 115, 22, 0.3))'
          : 'drop-shadow(0 4px 12px rgba(6, 78, 59, 0.12))'
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        style={{
          animation: spin ? `tvn-spin ${speed}s linear infinite` : 'none',
          transformOrigin: 'center center',
          transition: 'transform 0.5s ease',
          transform: hovered && !spin ? 'rotate(15deg)' : 'none'
        }}
      >
        <defs>
          <radialGradient id="pookalam-sun-center" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="35%" stopColor="#FACC15" />
            <stop offset="70%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#A16207" />
          </radialGradient>
          <filter id="pookalam-hover-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="glow" />
            <feComposite in="SourceGraphic" in2="glow" operator="over" />
          </filter>
        </defs>

        {/* Outer decorative ring with geometric Kasavu dots */}
        <circle
          cx="120"
          cy="120"
          r="115"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity={hovered ? 0.9 : 0.6}
        />
        <circle
          cx="120"
          cy="120"
          r="109"
          fill="none"
          stroke="#064E3B"
          strokeWidth="2"
          opacity={hovered ? 0.7 : 0.4}
        />

        {/* Multi-Ring Layered Petals */}
        {rings.map((ring, ri) => (
          <g
            key={ri}
            style={{
              transition: 'transform 0.4s ease',
              transformOrigin: 'center center',
              transform: hovered ? `scale(${1 + (rings.length - ri) * 0.015})` : 'scale(1)'
            }}
          >
            {Array.from({ length: ring.petals }).map((_, i) => {
              const angle = (360 / ring.petals) * i;
              return (
                <ellipse
                  key={i}
                  cx="120"
                  cy={120 - ring.r}
                  rx={ring.w / 2}
                  ry={ring.len / 2}
                  fill={ring.color}
                  opacity={ring.opacity}
                  transform={`rotate(${angle} 120 120)`}
                />
              );
            })}
          </g>
        ))}

        {/* Inner 8-Point Kasavu Star */}
        <polygon
          points="120,98 126,114 142,120 126,126 120,142 114,126 98,120 114,114"
          fill="#FFF8E7"
          stroke="#D4AF37"
          strokeWidth="1"
          opacity="0.95"
        />

        {/* Center Golden Core with Glow */}
        <circle cx="120" cy="120" r="12" fill="url(#pookalam-sun-center)" filter="url(#pookalam-hover-glow)" />
        <circle cx="120" cy="120" r="4.5" fill="#064E3B" />
      </svg>
    </div>
  );
}

export function QrMark({ seed = 'TVN', size = 120 }) {
  const n = 11;
  const cell = size / n;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;

  const cells = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      // 3 Corner Anchors
      const isTopLeft = (r < 3 && c < 3);
      const isTopRight = (r < 3 && c > n - 4);
      const isBottomLeft = (r > n - 4 && c < 3);
      const anchor = isTopLeft || isTopRight || isBottomLeft;

      let on = false;
      if (anchor) {
        on = (r === 0 || r === 2 || c === 0 || c === 2 || r === n - 1 || r === n - 3 || c === n - 1 || c === n - 3);
      } else {
        const val = Math.sin(h + r * 17.3 + c * 7.9) * 10000;
        on = (val - Math.floor(val)) > 0.48;
      }
      cells.push({ r, c, on });
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ borderRadius: 8, background: '#fff', padding: 4 }}>
      <rect width={size} height={size} fill="#fff" />
      {cells.map((pt, idx) => pt.on && (
        <rect
          key={idx}
          x={pt.c * cell}
          y={pt.r * cell}
          width={cell - 0.5}
          height={cell - 0.5}
          rx={1}
          fill="#064E3B"
        />
      ))}
    </svg>
  );
}
