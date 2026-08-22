import React from 'react';
import { AlertCircle } from 'lucide-react';
import { C, FONT, shadow } from '../data/mockData';

export function Btn({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  full = false,
  disabled = false,
  type = 'button',
  style = {},
  className = '',
  id
}) {
  const base = {
    fontFamily: FONT,
    fontWeight: 800,
    borderRadius: 14,
    border: '1.5px solid transparent',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
    opacity: disabled ? 0.55 : 1,
    width: full ? '100%' : 'auto',
    textDecoration: 'none',
    userSelect: 'none',
    ...style
  };

  const sizes = {
    sm: { padding: '8px 16px', fontSize: 13 },
    md: { padding: '12px 22px', fontSize: 14.5 },
    lg: { padding: '16px 28px', fontSize: 16 }
  };

  const variants = {
    primary: {
      background: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
      color: '#FFFDF5',
      borderColor: '#D4AF37',
      boxShadow: '0 4px 14px rgba(6, 78, 59, 0.28)'
    },
    gold: {
      background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 100%)',
      color: '#022C22',
      borderColor: '#FFFDF5',
      boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)'
    },
    ghost: {
      background: '#FFFDF5',
      color: C.green,
      borderColor: '#D4AF37',
      boxShadow: '0 1px 3px rgba(6, 78, 59, 0.04)'
    },
    subtle: {
      background: C.greenSoft,
      color: C.green,
      borderColor: '#059669'
    },
    danger: {
      background: C.errorBg,
      color: C.error,
      borderColor: `${C.error}44`
    },
    white: {
      background: '#FFFFFF',
      color: C.green,
      borderColor: C.border
    },
  };

  return (
    <button
      id={id}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={className}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
      onMouseEnter={e => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          if (variant === 'primary' || variant === 'ghost') {
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(212, 175, 55, 0.35)';
          }
        }
      }}
      onMouseLeave={e => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = variants[variant]?.boxShadow || 'none';
        }
      }}
      onMouseDown={e => !disabled && (e.currentTarget.style.transform = 'scale(0.97)')}
      onMouseUp={e => !disabled && (e.currentTarget.style.transform = 'translateY(-2px)')}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 19 : 16} />}
      {children}
      {IconRight && <IconRight size={size === 'sm' ? 14 : size === 'lg' ? 19 : 16} />}
    </button>
  );
}

export function Card({ children, style = {}, className = '', onClick, onMouseEnter, onMouseLeave, id }) {
  return (
    <div
      id={id}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`card-tilt-3d ${className}`}
      style={{
        background: '#FFFFFF',
        border: `1.5px solid ${C.border}`,
        borderRadius: 20,
        boxShadow: shadow,
        ...style
      }}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'gold', size = 'md' }) {
  const tones = {
    gold: { background: C.goldSoft, color: '#A16207', border: '1px solid #D4AF37' },
    green: { background: C.greenSoft, color: C.green, border: '1px solid #059669' },
    error: { background: C.errorBg, color: C.error, border: '1px solid #F87171' },
    gray: { background: '#F9FAFB', color: C.gray, border: '1px solid #E5E7EB' },
    emerald: { background: 'linear-gradient(135deg, #022C22 0%, #064E3B 100%)', color: '#FDE047', border: '1px solid #D4AF37' },
  };

  const sizes = {
    sm: { fontSize: 11, padding: '2px 8px' },
    md: { fontSize: 11.5, padding: '4px 10px' },
    lg: { fontSize: 13, padding: '6px 14px' }
  };

  return (
    <span
      style={{
        ...tones[tone],
        ...sizes[size],
        fontWeight: 900,
        borderRadius: 999,
        letterSpacing: 0.4,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        textTransform: 'uppercase'
      }}
    >
      {children}
    </span>
  );
}

export function Field({ label, children, hint, required = false }) {
  return (
    <label style={{ display: 'block', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: C.charcoal, letterSpacing: 0.2 }}>
          {label} {required && <span style={{ color: C.error }}>*</span>}
        </span>
        {hint && <span style={{ fontSize: 11, color: C.gray }}>{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  borderRadius: 14,
  border: '1.5px solid #E5E0D0',
  fontFamily: FONT,
  fontSize: 14.5,
  color: C.charcoal,
  background: '#FFFFFF',
  outline: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
};

export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <div
      style={{
        color: C.error,
        fontSize: 12,
        marginTop: 5,
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        fontWeight: 700,
        animation: 'tvn-fade-in 0.2s ease'
      }}
    >
      <AlertCircle size={13} />
      {children}
    </div>
  );
}
