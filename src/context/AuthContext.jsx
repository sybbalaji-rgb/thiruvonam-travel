import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export const ADMIN_USERNAME = 'sy_2818';
export const ADMIN_PASSWORD = 'SY@2528g';

const ADMIN_SESSION_KEY = 'TVN_ADMIN_SESSION';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize session and attach listener for auth state changes
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        // 1. Check if an active Admin local session exists
        const savedAdmin = localStorage.getItem(ADMIN_SESSION_KEY);
        if (savedAdmin) {
          try {
            const parsedAdmin = JSON.parse(savedAdmin);
            if (parsedAdmin && parsedAdmin.role === 'admin' && isMounted) {
              setUser(parsedAdmin);
              setSession({ user: parsedAdmin });
              setLoading(false);
              return;
            }
          } catch (e) {
            localStorage.removeItem(ADMIN_SESSION_KEY);
          }
        }

        // 2. Check Supabase Auth session for regular users
        if (supabase) {
          const { data: { session: initialSession }, error } = await supabase.auth.getSession();
          if (!error && initialSession?.user && isMounted) {
            const u = initialSession.user;
            const userRole = u.user_metadata?.role || 'user';
            const userName = u.user_metadata?.name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'Traveler';

            const userObj = {
              id: u.id,
              email: u.email,
              name: userName,
              phone: u.user_metadata?.phone || '',
              homeTown: u.user_metadata?.homeTown || '',
              role: userRole,
              avatar: (userName || u.email || 'U')[0].toUpperCase()
            };

            setUser(userObj);
            setSession(initialSession);
          }
        }
      } catch (err) {
        console.error('[Auth] Initial session error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    initAuth();

    let authListener = null;
    try {
      if (supabase) {
        const { data } = supabase.auth.onAuthStateChange(async (event, newSession) => {
          if (!isMounted) return;

          // If currently logged in as local admin, ignore external Supabase auth changes unless signing out
          const isLocalAdmin = localStorage.getItem(ADMIN_SESSION_KEY);
          if (isLocalAdmin && event !== 'SIGNED_OUT') {
            return;
          }

          if (newSession?.user) {
            const u = newSession.user;
            const userRole = u.user_metadata?.role || 'user';
            const userName = u.user_metadata?.name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'Traveler';

            const userObj = {
              id: u.id,
              email: u.email,
              name: userName,
              phone: u.user_metadata?.phone || '',
              homeTown: u.user_metadata?.homeTown || '',
              role: userRole,
              avatar: (userName || u.email || 'U')[0].toUpperCase()
            };

            setUser(userObj);
            setSession(newSession);
          } else if (!isLocalAdmin) {
            setUser(null);
            setSession(null);
          }
          setLoading(false);
        });
        authListener = data?.subscription;
      }
    } catch (e) {
      console.error('[Auth] onAuthStateChange setup error:', e);
    }

    return () => {
      isMounted = false;
      if (authListener?.unsubscribe) {
        authListener.unsubscribe();
      }
    };
  }, []);

  /**
   * Sign In handler for both User (Supabase Auth) and Admin (Local hardcoded credentials)
   */
  const login = async (emailOrUsername, password, portal = 'user') => {
    const cleanIdentifier = (emailOrUsername || '').trim();
    const cleanPassword = (password || '').trim();

    // 1. ADMIN LOGIN PORTAL (Hardcoded single admin, local verification, no Supabase call)
    if (portal === 'admin') {
      if (!cleanIdentifier || !cleanPassword) {
        throw new Error('Invalid administrator credentials');
      }

      if (cleanIdentifier === ADMIN_USERNAME && cleanPassword === ADMIN_PASSWORD) {
        const adminUser = {
          id: 'admin-local-001',
          email: 'admin@onamhomecoming.com',
          name: 'Fleet Operations Director',
          role: 'admin',
          avatar: 'A'
        };

        setUser(adminUser);
        setSession({ user: adminUser });
        try {
          localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUser));
        } catch (e) {}

        return { success: true, user: adminUser, role: 'admin' };
      }

      throw new Error('Invalid administrator credentials');
    }

    // 2. USER LOGIN PORTAL (Real Supabase Auth)
    const cleanEmail = cleanIdentifier.toLowerCase();

    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!cleanPassword) {
      throw new Error('Please enter your password.');
    }

    try {
      if (!supabase) {
        throw new Error('Database service unavailable.');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword
      });

      if (error) {
        console.error('[Auth] Supabase signIn error:', error);
        const errMsg = (error.message || '').toLowerCase();
        const errStatus = error.status;

        if (errMsg.includes('invalid') || errMsg.includes('credentials') || errMsg.includes('grant')) {
          throw new Error('Invalid email or password.');
        }
        if (errMsg.includes('not confirmed') || errMsg.includes('unverified')) {
          throw new Error('Please verify your email before logging in.');
        }
        if (errMsg.includes('rate limit') || errStatus === 429 || error.code === 'over_email_send_rate_limit') {
          throw new Error('Too many attempts. Please try again later.');
        }
        throw new Error('Invalid email or password.');
      }

      if (!data?.user) {
        throw new Error('Invalid email or password.');
      }

      // Clear any prior admin session
      try {
        localStorage.removeItem(ADMIN_SESSION_KEY);
      } catch (e) {}

      const sbUser = data.user;
      const userRole = sbUser.user_metadata?.role || 'user';
      const userName = sbUser.user_metadata?.name || sbUser.user_metadata?.full_name || cleanEmail.split('@')[0];

      const userObj = {
        id: sbUser.id,
        email: sbUser.email,
        name: userName,
        phone: sbUser.user_metadata?.phone || '',
        homeTown: sbUser.user_metadata?.homeTown || '',
        role: userRole,
        avatar: (userName || cleanEmail)[0].toUpperCase()
      };

      setUser(userObj);
      setSession(data.session);

      return { success: true, user: userObj, role: userRole };
    } catch (err) {
      console.warn('[Auth] Login exception:', err.message);
      throw err;
    }
  };

  /**
   * Real Supabase Authentication Sign Up
   * Every new registration is strictly assigned role = 'user'.
   */
  const signup = async ({ name, email, password, confirmPassword }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();
    const cleanConfirm = (confirmPassword || '').trim();

    if (!cleanName) {
      throw new Error('Please enter your full name.');
    }
    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!cleanPassword) {
      throw new Error('Please enter your password.');
    }
    if (cleanPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (cleanPassword !== cleanConfirm) {
      throw new Error('Passwords do not match.');
    }

    try {
      if (!supabase) {
        throw new Error('Database service unavailable.');
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: cleanPassword,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}?verified=true` : undefined,
          data: {
            name: cleanName,
            full_name: cleanName,
            role: 'user' // STRICTLY user role — no admin option
          }
        }
      });

      if (error) {
        console.error('[Auth] Supabase signUp error:', error);
        const errMsg = (error.message || '').toLowerCase();
        const errStatus = error.status;

        if (errMsg.includes('rate limit') || errStatus === 429 || error.code === 'over_email_send_rate_limit') {
          throw new Error('Too many attempts. Please try again later.');
        }
        if (errMsg.includes('already registered') || errMsg.includes('user already exists')) {
          throw new Error('An account with this email already exists. Please log in.');
        }
        if (errMsg.includes('weak') || errMsg.includes('password')) {
          throw new Error('Password must be at least 6 characters.');
        }
        throw new Error('Something went wrong. Please try again.');
      }

      const registeredUser = data?.user;
      const hasSession = !!data?.session;

      const userObj = {
        id: registeredUser?.id || `usr-${Date.now()}`,
        email: cleanEmail,
        name: cleanName,
        phone: '',
        homeTown: '',
        role: 'user',
        avatar: cleanName[0].toUpperCase()
      };

      if (hasSession) {
        setUser(userObj);
        setSession(data.session);
      }

      return {
        success: true,
        user: userObj,
        session: data.session,
        requiresVerification: !hasSession,
        message: hasSession
          ? 'Account created successfully!'
          : 'Account created! Please verify your email.'
      };
    } catch (err) {
      console.warn('[Auth] SignUp exception:', err.message);
      throw err;
    }
  };

  /**
   * Verify Email OTP code after signup
   */
  const verifyEmailOtp = async ({ email, token }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanToken = (token || '').trim();

    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    if (!cleanToken) {
      throw new Error('Please enter the 6-digit verification code.');
    }
    if (cleanToken.length !== 6 || !/^\d{6}$/.test(cleanToken)) {
      throw new Error('Verification code must be exactly 6 digits.');
    }

    try {
      if (!supabase) {
        throw new Error('Database service unavailable.');
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'signup'
      });

      if (error) {
        console.error('[Auth] verifyOtp error:', error);
        const errMsg = (error.message || '').toLowerCase();
        if (errMsg.includes('expired') || errMsg.includes('invalid') || errMsg.includes('token') || errMsg.includes('code')) {
          throw new Error('Invalid or expired verification code. Please check or request a new code.');
        }
        throw new Error('Failed to verify code. Please try again.');
      }

      const sbUser = data.user || data.session?.user;
      if (!sbUser) {
        throw new Error('Invalid or expired verification code.');
      }

      const userRole = sbUser.user_metadata?.role || 'user';
      const userName = sbUser.user_metadata?.name || sbUser.user_metadata?.full_name || cleanEmail.split('@')[0];

      const userObj = {
        id: sbUser.id,
        email: sbUser.email,
        name: userName,
        phone: sbUser.user_metadata?.phone || '',
        homeTown: sbUser.user_metadata?.homeTown || '',
        role: userRole,
        avatar: (userName || cleanEmail)[0].toUpperCase()
      };

      setUser(userObj);
      setSession(data.session);

      return { success: true, user: userObj, role: userRole };
    } catch (err) {
      console.warn('[Auth] verifyEmailOtp exception:', err.message);
      throw err;
    }
  };

  /**
   * Resend signup verification OTP code
   */
  const resendOtp = async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }

    try {
      if (!supabase) {
        throw new Error('Database service unavailable.');
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail
      });

      if (error) {
        console.error('[Auth] resend OTP error:', error);
        const errMsg = (error.message || '').toLowerCase();
        if (errMsg.includes('rate limit') || error.status === 429) {
          throw new Error('Too many attempts. Please try again later.');
        }
        throw new Error('Failed to resend verification code.');
      }

      return { success: true };
    } catch (err) {
      console.warn('[Auth] resendOtp exception:', err.message);
      throw err;
    }
  };

  /**
   * Password Reset via Supabase Auth
   */
  const forgotPassword = async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }

    try {
      if (!supabase) {
        throw new Error('Database service unavailable.');
      }

      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined
      });

      if (error) {
        console.error('[Auth] Supabase resetPassword error:', error);
        const errMsg = (error.message || '').toLowerCase();
        if (errMsg.includes('rate limit') || error.status === 429) {
          throw new Error('Too many attempts. Please try again later.');
        }
        throw new Error('Something went wrong. Please try again.');
      }

      return { success: true };
    } catch (err) {
      console.warn('[Auth] ForgotPassword exception:', err.message);
      throw err;
    }
  };

  /**
   * Sign Out - clears both local Admin session and Supabase user session
   */
  const logout = async () => {
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('[Auth] SignOut exception:', err);
    } finally {
      setUser(null);
      setSession(null);
    }
  };

  /**
   * Update local user state profile
   */
  const updateProfile = (partialData) => {
    setUser(prev => {
      if (!prev) return prev;
      return { ...prev, ...partialData };
    });
  };

  const value = {
    user,
    session,
    role: user?.role || null,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isUser: user?.role === 'user' || (!!user && user?.role !== 'admin'),
    loading,
    login,
    signup,
    verifyEmailOtp,
    resendOtp,
    forgotPassword,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
