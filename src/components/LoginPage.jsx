import React, { useState } from 'react';
import {
  Lock, Mail, User, Eye, EyeOff, Sparkles,
  CheckCircle2, AlertCircle, Loader2, ArrowLeft, ShieldCheck
} from 'lucide-react';
import { C, FONT_HEADING, shadowXl } from '../data/mockData';
import { Pookalam } from './Pookalam';
import { Card, Btn, Field, inputStyle } from './CommonUI';
import { useAuth } from '../context/AuthContext';

export function LoginPage({
  onLoginSuccess,
  showToast
}) {
  const { login, signup, forgotPassword } = useAuth();

  // Mode: 'login' | 'signup' | 'forgot'
  const [mode, setMode] = useState('login');

  // Role Tab for Sign In: 'user' | 'admin'
  const [loginPortal, setLoginPortal] = useState('user');

  // Form Fields — ALWAYS completely empty by default. Never prefilled.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearAlerts = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSwitchMode = (newMode) => {
    setMode(newMode);
    clearAlerts();
  };

  const handlePortalChange = (portal) => {
    setLoginPortal(portal);
    setMode('login');
    setEmail('');
    setPassword('');
    clearAlerts();
  };

  // Submit Handler for all modes
  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAlerts();

    const cleanIdentifier = email.trim();
    const cleanPassword = password.trim();

    // 1. FORGOT PASSWORD MODE
    if (mode === 'forgot') {
      setLoading(true);
      try {
        await forgotPassword(cleanIdentifier);
        setSuccessMsg(`Password reset instructions have been sent to ${cleanIdentifier}.`);
        showToast?.('Password reset email sent.');
      } catch (err) {
        setErrorMsg(err.message || 'Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // 2. SIGN IN MODE
    if (mode === 'login') {
      setLoading(true);
      try {
        const res = await login(cleanIdentifier, cleanPassword, loginPortal);
        showToast?.(`Welcome back, ${res.user.name}!`);
        if (onLoginSuccess) {
          onLoginSuccess(res.user);
        }
      } catch (err) {
        setErrorMsg(err.message || 'Invalid email or password.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // 3. SIGN UP MODE
    if (mode === 'signup') {
      setLoading(true);
      try {
        const res = await signup({
          name: name.trim(),
          email: cleanIdentifier,
          password: cleanPassword,
          confirmPassword: confirmPassword.trim()
        });

        if (res.requiresVerification) {
          setMode('login');
          setSuccessMsg('Account created! Check your email and click the confirmation link, then log in here.');
          showToast?.('Verification email sent. Please check your inbox.');
        } else {
          showToast?.(`Welcome, ${res.user.name}!`);
          if (onLoginSuccess) {
            onLoginSuccess(res.user);
          }
        }
      } catch (err) {
        setErrorMsg(err.message || 'Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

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
              Sign in to access real-time luxury bus berths across Kerala, manage personal tickets, or enter the fleet operations console.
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
                <span>Secure role-based access for users and fleet admins</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.15)', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
            Kerala State Transport Logistics & Fleet Network
          </div>
        </div>

        {/* Right Column: Clean Authentication Form */}
        <Card
          className="kasavu-glow-card"
          style={{
            borderRadius: 24,
            padding: '36px 32px',
            border: '1.5px solid rgba(212, 175, 55, 0.45)',
            background: '#FFFFFF',
            boxShadow: shadowXl,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          {/* Subtle Login Portal Switcher (Only visible in login mode) */}
          {mode === 'login' && (
            <div
              style={{
                display: 'inline-flex',
                background: '#F3F4F6',
                borderRadius: 12,
                padding: 3,
                marginBottom: 20,
                alignSelf: 'flex-start',
                border: '1px solid #E5E7EB'
              }}
            >
              <button
                type="button"
                onClick={() => handlePortalChange('user')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 9,
                  border: 'none',
                  background: loginPortal === 'user' ? '#FFFFFF' : 'transparent',
                  color: loginPortal === 'user' ? '#164A32' : C.gray,
                  fontWeight: loginPortal === 'user' ? 800 : 600,
                  fontSize: 12,
                  cursor: 'pointer',
                  boxShadow: loginPortal === 'user' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                User Login
              </button>
              <button
                type="button"
                onClick={() => handlePortalChange('admin')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 9,
                  border: 'none',
                  background: loginPortal === 'admin' ? '#164A32' : 'transparent',
                  color: loginPortal === 'admin' ? '#FDE047' : C.gray,
                  fontWeight: loginPortal === 'admin' ? 800 : 600,
                  fontSize: 12,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  boxShadow: loginPortal === 'admin' ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                <ShieldCheck size={13} />
                Admin Login
              </button>
            </div>
          )}

          {/* Form Header */}
          <div style={{ marginBottom: 20, textAlign: 'left' }}>
            <h2
              style={{
                fontFamily: FONT_HEADING,
                fontSize: 24,
                fontWeight: 900,
                color: '#164A32',
                margin: '0 0 6px'
              }}
            >
              {mode === 'login'
                ? loginPortal === 'admin' ? 'Administrator Login' : 'Welcome back'
                : mode === 'signup'
                ? 'Create account'
                : 'Reset your password'}
            </h2>
            <p style={{ fontSize: 13.5, color: C.gray, margin: 0 }}>
              {mode === 'login'
                ? loginPortal === 'admin'
                  ? 'Sign in with your authorized administrator credentials.'
                  : 'Enter your credentials to continue your journey.'
                : mode === 'signup'
                ? 'Register your traveler account for Onam Homecoming 2026.'
                : 'Enter your email address to receive password reset instructions.'}
            </p>
          </div>

          {/* Clean Red Error Alert Banner */}
          {errorMsg && (
            <div
              style={{
                background: '#FEF2F2',
                border: '1.5px solid #EF4444',
                color: '#991B1B',
                borderRadius: 12,
                padding: '12px 16px',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}
            >
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Clean Green Success Alert Banner */}
          {successMsg && (
            <div
              style={{
                background: '#ECFDF5',
                border: '1.5px solid #059669',
                color: '#065F46',
                borderRadius: 12,
                padding: '12px 16px',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}
            >
              <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* FULL NAME (Sign Up only) */}
            {mode === 'signup' && (
              <Field label="Full Name" icon={User} required>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  style={inputStyle}
                  disabled={loading}
                  autoFocus
                />
              </Field>
            )}

            {/* EMAIL OR ADMIN USERNAME (Login, Sign Up, Forgot) */}
            <Field
              label={mode === 'login' && loginPortal === 'admin' ? 'Admin Username' : 'Email'}
              icon={mode === 'login' && loginPortal === 'admin' ? User : Mail}
              required
            >
              <input
                type={mode === 'login' && loginPortal === 'admin' ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'login' && loginPortal === 'admin' ? 'Enter admin username' : 'Enter your email'}
                style={inputStyle}
                disabled={loading}
                autoFocus={mode === 'login' || mode === 'forgot'}
              />
            </Field>

            {/* PASSWORD (Login & Sign Up) */}
            {(mode === 'login' || mode === 'signup') && (
              <Field label="Password" icon={Lock} required>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Create password' : 'Enter your password'}
                    style={{ ...inputStyle, paddingRight: 42 }}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: C.gray,
                      display: 'flex',
                      alignItems: 'center',
                      padding: 4
                    }}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>
            )}

            {/* CONFIRM PASSWORD (Sign Up only) */}
            {mode === 'signup' && (
              <Field label="Confirm Password" icon={Lock} required>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    style={{ ...inputStyle, paddingRight: 42 }}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: C.gray,
                      display: 'flex',
                      alignItems: 'center',
                      padding: 4
                    }}
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>
            )}

            {/* FORGOT PASSWORD LINK (User login only) */}
            {mode === 'login' && loginPortal === 'user' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -4 }}>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('forgot')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#059669',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <div style={{ marginTop: 8 }}>
              <Btn
                full
                size="lg"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Loader2 size={16} style={{ animation: 'tvn-spin-fast 1s linear infinite' }} />
                    {mode === 'login'
                      ? 'Logging In…'
                      : mode === 'signup'
                      ? 'Creating Account…'
                      : 'Sending Link…'}
                  </span>
                ) : mode === 'login' ? (
                  'Log In'
                ) : mode === 'signup' ? (
                  'Create Account'
                ) : (
                  'Send Reset Link'
                )}
              </Btn>
            </div>
          </form>

          {/* FOOTER LINK NAVIGATION */}
          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: `1px solid ${C.border}`,
              textAlign: 'center',
              fontSize: 13,
              color: C.charcoal
            }}
          >
            {/* User Login portal footer */}
            {mode === 'login' && loginPortal === 'user' && (
              <div>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signup')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#164A32',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Create account
                </button>
              </div>
            )}

            {/* Admin Login portal footer */}
            {mode === 'login' && loginPortal === 'admin' && (
              <div style={{ fontSize: 12, color: C.gray }}>
                Fleet Operations Portal · Authorized Personnel Only
              </div>
            )}

            {mode === 'signup' && (
              <div>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('login')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#164A32',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Log In
                </button>
              </div>
            )}

            {mode === 'forgot' && (
              <div>
                Remember your password?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('login')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#164A32',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <ArrowLeft size={13} /> Back to Log In
                </button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
