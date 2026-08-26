import React, { useState, useEffect } from 'react';
import {
  Sparkles, Bell, User, Menu, X, Check, ArrowRight,
  ShieldCheck, Users, Calendar, LayoutDashboard, Ticket, LogOut, Compass
} from 'lucide-react';
import { C, shadowLg } from '../data/mockData';
import { Pookalam } from './Pookalam';
import { useAuth } from '../context/AuthContext';

export function Navbar({
  view,
  go,
  notifs,
  setNotifs,
  notifOpen,
  setNotifOpen,
  menuOpen,
  setMenuOpen,
  hasActiveBooking,
  showToast
}) {
  const { user, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const unreadCount = notifs.filter(n => n.unread).length;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const markAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    setMenuOpen(false);
    showToast?.('Logged out successfully. See you home this Onam!');
    go('login');
  };

  // User-facing navigation items
  const navItems = [
    { label: 'Home', target: 'landing' },
    {
      label: 'Plan Journey',
      target: 'landing',
      action: () => {
        if (view === 'landing') {
          const el = document.getElementById('tvn-search-card');
          el?.scrollIntoView({ behavior: 'smooth' });
        } else {
          go('landing');
        }
      }
    },
    {
      label: 'My Journey',
      target: 'myjourney',
      badge: hasActiveBooking ? 'Active' : null
    },
    { label: 'Travel Groups', target: 'groups' },
    { label: 'Profile', target: 'profile' },
  ];

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: scrolled
          ? 'rgba(255, 248, 231, 0.95)'
          : 'rgba(255, 248, 231, 0.82)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: scrolled ? `1px solid ${C.border}` : '1px solid rgba(212, 175, 55, 0.25)',
        boxShadow: scrolled ? '0 4px 20px rgba(6, 78, 59, 0.06)' : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Brand Logo with Gold Pookalam Accent */}
        <div
          id="nav-logo"
          onClick={() => go('landing')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #164A32 0%, #064E3B 100%)',
              border: '1.5px solid #D4AF37',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 3px 12px rgba(6, 78, 59, 0.25)',
              position: 'relative'
            }}
          >
            <Pookalam size={26} spin speed={34} />
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 900,
                fontSize: 19,
                letterSpacing: 0.8,
                color: '#164A32',
                lineHeight: 1.05,
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <span>THIRUVONAM</span>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: C.gold,
                  display: 'inline-block',
                  boxShadow: '0 0 6px #D4AF37'
                }}
              />
            </div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 800,
                color: C.goldDark,
                letterSpacing: 0.8,
                textTransform: 'uppercase'
              }}
            >
              Onam Homecoming 2026
            </div>
          </div>
        </div>

        {/* Desktop Links with Gold Underline Active State */}
        <div
          className="tvn-desktop-nav"
          style={{
            display: 'flex',
            gap: 28,
            alignItems: 'center'
          }}
        >
          {navItems.map(item => {
            const active = view === item.target && item.label !== 'Plan Journey';
            return (
              <button
                key={item.label}
                id={`nav-link-${item.target}`}
                onClick={() => {
                  if (item.action) item.action();
                  else go(item.target);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: active ? 800 : 600,
                  color: active ? '#164A32' : C.charcoal,
                  position: 'relative',
                  padding: '8px 2px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'color 0.15s ease'
                }}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #FDE047 0%, #D4AF37 100%)',
                      color: '#064E3B',
                      fontSize: 10,
                      fontWeight: 900,
                      padding: '2px 7px',
                      borderRadius: 999
                    }}
                  >
                    {item.badge}
                  </span>
                )}
                {/* Active Gold Underline */}
                {active && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: 2.5,
                      borderRadius: 2,
                      background: 'linear-gradient(90deg, #D4AF37 0%, #FACC15 100%)',
                      boxShadow: '0 0 8px rgba(212, 175, 55, 0.4)'
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Find My Way Home CTA Button */}
          <button
            id="nav-cta-btn"
            onClick={() => {
              if (view === 'landing') {
                const el = document.getElementById('tvn-search-card');
                el?.scrollIntoView({ behavior: 'smooth' });
              } else {
                go('landing');
              }
            }}
            className="btn-primary-onam tvn-desktop-only"
            style={{
              padding: '8px 16px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 800,
              fontFamily: "'Outfit', sans-serif",
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'linear-gradient(135deg, #164A32 0%, #246B45 100%)'
            }}
          >
            <span>Book Ride Home</span>
            <ArrowRight size={14} className="btn-arrow-icon" color="#FDE047" />
          </button>

          {/* Notifications Dropdown Toggle */}
          <div style={{ position: 'relative' }}>
            <button
              id="nav-notif-toggle"
              onClick={() => setNotifOpen(o => !o)}
              style={{
                position: 'relative',
                cursor: 'pointer',
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#FFFDF5',
                border: `1px solid ${C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
              }}
            >
              <Bell size={16} color={C.charcoal} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: C.flowerRed,
                    border: '2px solid #fff'
                  }}
                />
              )}
            </button>

            {/* Notification Menu */}
            {notifOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 48,
                  width: 320,
                  background: '#fff',
                  border: `1.5px solid ${C.border}`,
                  borderRadius: 16,
                  boxShadow: shadowLg,
                  overflow: 'hidden',
                  zIndex: 200,
                  animation: 'tvn-scale-in 0.18s ease'
                }}
              >
                <div
                  style={{
                    padding: '12px 16px',
                    fontWeight: 800,
                    fontSize: 13,
                    borderBottom: `1px solid ${C.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: C.ivory
                  }}
                >
                  <span style={{ color: '#164A32' }}>Notifications ({unreadCount} new)</span>
                  {unreadCount > 0 && (
                    <span
                      onClick={markAllRead}
                      style={{
                        fontSize: 11,
                        color: C.goldDark,
                        cursor: 'pointer',
                        fontWeight: 800
                      }}
                    >
                      Mark all read
                    </span>
                  )}
                </div>

                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {notifs.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: C.gray }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifs.map(n => (
                      <div
                        key={n.id}
                        onClick={() =>
                          setNotifs(prev =>
                            prev.map(x => (x.id === n.id ? { ...x, unread: false } : x))
                          )
                        }
                        style={{
                          padding: '11px 16px',
                          fontSize: 13,
                          display: 'flex',
                          gap: 10,
                          cursor: 'pointer',
                          borderBottom: `1px solid ${C.borderSubtle}`,
                          background: n.unread ? 'rgba(254, 249, 195, 0.4)' : '#fff',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        <div
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: n.unread ? C.gold : 'transparent',
                            marginTop: 5,
                            flexShrink: 0
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              color: n.unread ? C.charcoal : C.gray,
                              fontWeight: n.unread ? 700 : 500,
                              lineHeight: 1.35
                            }}
                          >
                            {n.text}
                          </div>
                          {n.time && (
                            <div style={{ fontSize: 10.5, color: C.gray, marginTop: 3 }}>
                              {n.time}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill & Dropdown */}
          <div style={{ position: 'relative' }}>
            <div
              id="nav-profile-btn"
              onClick={() => setUserDropdownOpen(o => !o)}
              style={{
                height: 38,
                padding: '0 12px 0 6px',
                borderRadius: 999,
                background: C.goldSoft,
                border: '1px solid rgba(212, 175, 55, 0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                userSelect: 'none',
                transition: 'all 0.15s ease'
              }}
              title={user ? `Signed in as ${user.name}` : 'Account'}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: '#164A32',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: C.ivory,
                  fontSize: 11.5,
                  fontWeight: 800
                }}
              >
                {user?.avatar || (user?.name ? user.name[0] : 'U')}
              </div>
              <span
                className="tvn-desktop-only"
                style={{
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: '#164A32'
                }}
              >
                {user?.name ? user.name.split(' ')[0] : 'Traveler'}
              </span>
            </div>

            {/* Profile Menu Dropdown */}
            {userDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 48,
                  width: 220,
                  background: '#FFFFFF',
                  border: `1.5px solid ${C.border}`,
                  borderRadius: 16,
                  boxShadow: shadowLg,
                  overflow: 'hidden',
                  zIndex: 200,
                  padding: 6,
                  animation: 'tvn-scale-in 0.18s ease'
                }}
              >
                <div style={{ padding: '10px 12px', borderBottom: `1px solid ${C.borderSubtle}` }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.charcoal }}>{user?.name || 'Traveler'}</div>
                  <div style={{ fontSize: 11, color: C.gray, textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.email}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 0' }}>
                  <button
                    type="button"
                    onClick={() => {
                      go('profile');
                      setUserDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'none',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: C.charcoal,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <User size={15} color="#164A32" />
                    <span>My Profile & Bookings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      go('groups');
                      setUserDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'none',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: C.charcoal,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <Users size={15} color="#164A32" />
                    <span>Travel Groups</span>
                  </button>
                </div>

                <div style={{ borderTop: `1px solid ${C.borderSubtle}`, paddingTop: 4 }}>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: 'none',
                      background: '#FEF2F2',
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: C.error,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={15} color={C.error} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Logout Icon Button (Desktop Quick Action) */}
          <button
            type="button"
            onClick={handleLogout}
            className="tvn-desktop-only"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: '#FFFDF5',
              border: `1px solid ${C.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: C.error
            }}
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            className="tvn-mobile-only"
            onClick={() => setMenuOpen(o => !o)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
              color: C.charcoal
            }}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div
          className="tvn-mobile-only"
          style={{
            borderTop: `1px solid ${C.border}`,
            padding: '14px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            background: C.ivory
          }}
        >
          {navItems.map(item => (
            <div
              key={item.label}
              onClick={() => {
                if (item.action) item.action();
                else go(item.target);
                setMenuOpen(false);
              }}
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: view === item.target ? '#164A32' : C.charcoal,
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0'
              }}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span
                  style={{
                    background: C.gold,
                    color: '#064E3B',
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 999
                  }}
                >
                  {item.badge}
                </span>
              )}
            </div>
          ))}

          <div style={{ height: 1, background: C.border, margin: '4px 0' }} />

          <div
            onClick={handleLogout}
            style={{
              fontWeight: 800,
              fontSize: 15,
              color: C.error,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer'
            }}
          >
            <LogOut size={16} /> Sign Out ({user?.name?.split(' ')[0] || 'Account'})
          </div>
        </div>
      )}
    </nav>
  );
}
