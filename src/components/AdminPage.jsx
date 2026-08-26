import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, TrendingUp, Bus, Train, Users,
  Search, Filter, CheckCircle2, ArrowUpRight, DollarSign, Calendar,
  Shield, Plus, Edit2, Trash2, Eye, X, Check, AlertCircle, RefreshCw,
  LogOut, Settings, CreditCard, BarChart3, MapPin, Clock, ArrowRight,
  Sparkles, Radio, Phone, Mail, UserCheck, UserX, Sliders, Bell, Loader2
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { Card, Btn, Badge, Field, inputStyle } from './CommonUI';
import { Pookalam } from './Pookalam';
import { useAuth } from '../context/AuthContext';
import {
  supabase,
  fetchAdminProfiles,
  updateAdminProfile,
  fetchAdminBuses,
  createAdminBus,
  fetchAdminRoutes,
  createAdminRoute,
  fetchAdminTrips,
  createAdminTrip,
  fetchAdminBookings,
  subscribeToAdminBookings,
  fetchTripSeatStates
} from '../lib/supabase';

export function AdminPage({
  go,
  showToast
}) {
  const { user, logout } = useAuth();

  // Active Admin Sub-tab
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loadingDb, setLoadingDb] = useState(true);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [modalType, setModalType] = useState(null); // 'add-bus' | 'add-trip' | 'add-route'
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null);

  // Seat Monitor State
  const [monitorTripId, setMonitorTripId] = useState(null);
  const [monitorSeats, setMonitorSeats] = useState({});
  const [monitorLoading, setMonitorLoading] = useState(false);

  // Dynamic Pricing Controls
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.25);

  // Database-Backed States (Single Source of Truth)
  const [dbProfiles, setDbProfiles] = useState([]);
  const [dbBuses, setDbBuses] = useState([]);
  const [dbRoutes, setDbRoutes] = useState([]);
  const [dbTrips, setDbTrips] = useState([]);
  const [dbBookings, setDbBookings] = useState([]);

  // Fetch all admin data from Supabase
  const loadAdminData = async () => {
    setLoadingDb(true);
    try {
      const [profiles, buses, routes, trips, bookings] = await Promise.all([
        fetchAdminProfiles(),
        fetchAdminBuses(),
        fetchAdminRoutes(),
        fetchAdminTrips(),
        fetchAdminBookings()
      ]);

      setDbProfiles(profiles || []);
      setDbBuses(buses || []);
      setDbRoutes(routes || []);
      setDbTrips(trips || []);
      setDbBookings(bookings || []);

      if (trips && trips.length > 0 && !monitorTripId) {
        setMonitorTripId(trips[0].id);
      }
    } catch (err) {
      console.warn('[Admin] Error loading database data:', err);
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    loadAdminData();

    // Realtime subscription on bookings table
    const channel = subscribeToAdminBookings((payload) => {
      console.log('[Admin] Realtime booking event received:', payload);
      const newRec = payload.new;
      const oldRec = payload.old;
      const evType = payload.eventType;

      setDbBookings(prev => {
        if (evType === 'INSERT' && newRec) {
          showToast?.(`New booking received: ${newRec.booking_reference || newRec.booking_code}`);
          return [newRec, ...prev.filter(b => b.id !== newRec.id)];
        }
        if (evType === 'UPDATE' && newRec) {
          return prev.map(b => (b.id === newRec.id ? newRec : b));
        }
        if (evType === 'DELETE' && oldRec) {
          return prev.filter(b => b.id !== oldRec.id);
        }
        return prev;
      });
    });

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  // Seat Monitor Live Loader
  useEffect(() => {
    if (activeTab === 'seat-monitor' && monitorTripId) {
      setMonitorLoading(true);
      fetchTripSeatStates(monitorTripId).then(states => {
        setMonitorSeats(states);
        setMonitorLoading(false);
      });
    }
  }, [activeTab, monitorTripId]);

  // Derived Real Database Metrics (No fake numbers)
  const totalUsers = dbProfiles.length;
  const totalBuses = dbBuses.length;
  const totalRoutes = dbRoutes.length;
  const totalTrips = dbTrips.length;
  const totalBookings = dbBookings.length;
  const confirmedBookings = dbBookings.filter(b => b.booking_status === 'confirmed').length;
  const totalGrossRevenue = dbBookings
    .filter(b => b.payment_status === 'paid' || b.booking_status === 'confirmed')
    .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

  // Filtered Bookings for Registry
  const filteredBookings = dbBookings.filter(b => {
    const ref = (b.booking_reference || b.booking_code || b.id || '').toLowerCase();
    const cust = (b.customer_name || '').toLowerCase();
    const email = (b.customer_email || '').toLowerCase();
    const phone = (b.customer_phone || '').toLowerCase();
    const route = `${b.route_from || ''} ${b.route_to || ''}`.toLowerCase();
    const term = searchTerm.toLowerCase().trim();

    const matchesSearch = !term || ref.includes(term) || cust.includes(term) || email.includes(term) || phone.includes(term) || route.includes(term);
    const matchesStatus = statusFilter === 'ALL' || b.booking_status?.toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Operations
  const handleToggleUser = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'disabled' : 'active';
    await updateAdminProfile(userId, { status: nextStatus });
    setDbProfiles(prev => prev.map(p => (p.id === userId ? { ...p, status: nextStatus } : p)));
    showToast?.(`User status updated to ${nextStatus}.`);
  };

  const handleCreateBus = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const busNumber = form.get('busNumber');
    const operatorName = form.get('operatorName');
    const busType = form.get('busType');
    const totalSeats = parseInt(form.get('totalSeats'), 10) || 36;

    const res = await createAdminBus({ busNumber, operatorName, busType, totalSeats });
    if (res.success) {
      showToast?.(`Bus ${busNumber} created with ${totalSeats} generated seats!`);
      loadAdminData();
      setModalType(null);
    } else {
      showToast?.(`Error creating bus: ${res.error}`, 'error');
    }
  };

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const source = form.get('source');
    const destination = form.get('destination');
    const distanceKm = parseFloat(form.get('distanceKm')) || 500;
    const estimatedDuration = form.get('estimatedDuration') || '9h 00m';
    const baseFare = parseFloat(form.get('baseFare')) || 1200;

    const res = await createAdminRoute({ source, destination, distanceKm, estimatedDuration, baseFare });
    if (res.success) {
      showToast?.(`Route ${source} ➔ ${destination} created!`);
      loadAdminData();
      setModalType(null);
    } else {
      showToast?.(`Error creating route: ${res.error}`, 'error');
    }
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const busId = form.get('busId');
    const routeId = form.get('routeId');
    const travelDate = form.get('travelDate') || '2026-08-26';
    const departureTime = `${travelDate}T${form.get('depTime') || '20:30'}:00+05:30`;
    const arrivalTime = `${travelDate}T${form.get('arrTime') || '06:00'}:00+05:30`;
    const fare = parseFloat(form.get('fare')) || 1350;

    const res = await createAdminTrip({ busId, routeId, travelDate, departureTime, arrivalTime, fare });
    if (res.success) {
      showToast?.(`Trip scheduled successfully for ${travelDate}!`);
      loadAdminData();
      setModalType(null);
    } else {
      showToast?.(`Error scheduling trip: ${res.error}`, 'error');
    }
  };

  const handleLogoutAdmin = async () => {
    await logout();
    showToast?.('Signed out from Admin Console.');
    go('login');
  };

  const adminNav = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Live Bookings Registry', icon: Calendar, badge: dbBookings.length },
    { id: 'seat-monitor', label: 'Live Seat Conflict Monitor', icon: Radio },
    { id: 'users', label: 'Registered Users', icon: Users, badge: dbProfiles.length },
    { id: 'buses', label: 'Bus Fleet & Seats', icon: Bus, badge: dbBuses.length },
    { id: 'routes', label: 'Corridor Routes', icon: MapPin, badge: dbRoutes.length },
    { id: 'trips', label: 'Trips & Timetables', icon: Calendar, badge: dbTrips.length },
    { id: 'analytics', label: 'Occupancy & Revenue', icon: BarChart3 },
    { id: 'settings', label: 'System Controls', icon: Settings }
  ];

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#F8F9FA',
        color: C.charcoal,
        fontFamily: C.fontMain
      }}
    >
      {/* 1. Left Admin Sidebar */}
      <aside
        style={{
          width: sidebarCollapsed ? 76 : 260,
          background: 'linear-gradient(180deg, #164A32 0%, #0F3323 100%)',
          color: '#FFFDF5',
          borderRight: '1px solid rgba(212, 175, 55, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 90,
          flexShrink: 0
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '18px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            gap: 10
          }}
        >
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
            onClick={() => setActiveTab('dashboard')}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
                border: '1.5px solid #D4AF37',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Pookalam size={24} spin speed={30} />
            </div>

            {!sidebarCollapsed && (
              <div>
                <div style={{ fontFamily: FONT_HEADING, fontWeight: 900, fontSize: 16, color: '#FFFDF5', letterSpacing: 0.5 }}>
                  FLEET OPS
                </div>
                <div style={{ fontSize: 9.5, fontWeight: 800, color: '#FDE047', letterSpacing: 0.8, textTransform: 'uppercase' }}>
                  Supabase Command
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation List */}
        <div style={{ flex: 1, padding: '16px 10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {adminNav.map(item => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSearchTerm('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  width: '100%',
                  padding: sidebarCollapsed ? '12px' : '10px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: isActive ? 'linear-gradient(90deg, #246B45 0%, rgba(36, 107, 69, 0.4) 100%)' : 'transparent',
                  color: isActive ? '#FDE047' : '#D1D5DB',
                  fontSize: 13,
                  fontWeight: isActive ? 800 : 600,
                  cursor: 'pointer',
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  borderLeft: isActive ? '4px solid #D4AF37' : '4px solid transparent',
                  transition: 'all 0.15s ease'
                }}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={18} color={isActive ? '#FDE047' : '#9CA3AF'} style={{ flexShrink: 0 }} />
                {!sidebarCollapsed && <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>}
                {!sidebarCollapsed && item.badge !== undefined && (
                  <span
                    style={{
                      background: isActive ? '#D4AF37' : 'rgba(255,255,255,0.12)',
                      color: isActive ? '#022C22' : '#E5E7EB',
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: 999
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Logged in Admin & Logout */}
        <div style={{ padding: '14px', borderTop: '1px solid rgba(255, 255, 255, 0.12)', background: 'rgba(0, 0, 0, 0.2)' }}>
          {!sidebarCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: '#D4AF37',
                  color: '#064E3B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: 13
                }}
              >
                {user?.avatar || 'A'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: '#FFFDF5', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {user?.name || 'Fleet Administrator'}
                </div>
                <div style={{ fontSize: 10.5, color: '#9CA3AF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {user?.email}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogoutAdmin}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 10,
              border: '1px solid rgba(220, 38, 38, 0.5)',
              background: 'rgba(220, 38, 38, 0.15)',
              color: '#FCA5A5',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8
            }}
          >
            <LogOut size={15} />
            {!sidebarCollapsed && <span>Sign Out to Login</span>}
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowY: 'auto' }}>
        {/* Top Header */}
        <header
          style={{
            height: 64,
            background: '#FFFFFF',
            borderBottom: '1px solid #E5E7EB',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 80,
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(c => !c)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid #E5E7EB',
                background: '#F9FAFB',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                color: C.charcoal
              }}
            >
              {sidebarCollapsed ? 'Expand ➔' : '⮜ Collapse'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#059669', boxShadow: '0 0 6px #059669' }} />
              <span style={{ fontSize: 12.5, fontWeight: 800, color: '#164A32' }}>
                DATABASE CONNECTED · SUPABASE REALTIME SYNC
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              onClick={loadAdminData}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #E5E7EB',
                background: '#FFF',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 700
              }}
            >
              <RefreshCw size={13} className={loadingDb ? 'tvn-spin-fast' : ''} />
              <span>Refresh Data</span>
            </button>

            <Btn size="sm" icon={Plus} onClick={() => setModalType('add-trip')}>
              New Trip
            </Btn>
          </div>
        </header>

        {/* Tab Content */}
        <main style={{ flex: 1, padding: '24px 28px 60px', maxWidth: 1280, width: '100%', margin: '0 auto' }}>
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Live Fleet & Revenue Analytics
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>
                    Real-time Supabase telemetry for Onam Homecoming 2026 fleet operations.
                  </div>
                </div>
                <Badge tone="emerald" size="lg">LIVE DB CONNECTED</Badge>
              </div>

              {/* 6 Real Database KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Total Registered Users', value: totalUsers, change: 'Supabase profiles', color: '#164A32', icon: Users },
                  { label: 'Total Bus Fleet', value: `${totalBuses} Buses`, change: 'Registered coaches', color: '#246B45', icon: Bus },
                  { label: 'Active Corridors', value: `${totalRoutes} Routes`, change: 'Interstate', color: '#064E3B', icon: MapPin },
                  { label: 'Scheduled Trips', value: `${totalTrips} Departures`, change: 'Onam rush dates', color: '#A16207', icon: Calendar },
                  { label: 'Confirmed Bookings', value: confirmedBookings, change: `${totalBookings} total in DB`, color: '#059669', icon: CheckCircle2 },
                  { label: 'Gross Revenue', value: fmtMoney(totalGrossRevenue), change: 'From paid bookings', color: '#164A32', icon: DollarSign }
                ].map((kpi, i) => {
                  const KIcon = kpi.icon;
                  return (
                    <Card key={i} style={{ padding: '18px 20px', background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 11, color: C.gray, fontWeight: 800, textTransform: 'uppercase' }}>{kpi.label}</span>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <KIcon size={15} color="#059669" />
                        </div>
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 22, color: kpi.color }}>{kpi.value}</div>
                      <div style={{ fontSize: 11, color: '#059669', fontWeight: 800, marginTop: 4 }}>{kpi.change}</div>
                    </Card>
                  );
                })}
              </div>

              {/* Quick Jump Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
                {/* Recent Bookings from Database */}
                <Card style={{ padding: 0, overflow: 'hidden', background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid #E5E7EB', fontWeight: 800, fontSize: 15, color: '#164A32', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Recent Confirmed Bookings (Supabase)</span>
                    <button onClick={() => setActiveTab('bookings')} style={{ background: 'none', border: 'none', color: '#164A32', fontWeight: 800, cursor: 'pointer', fontSize: 12 }}>View All →</button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: '#FAF9F6', borderBottom: '1px solid #E5E7EB' }}>
                          {['Ref', 'Passenger', 'Seats', 'Amount', 'Status'].map(h => (
                            <th key={h} style={{ textAlign: 'left', padding: '10px 14px', color: C.gray, fontWeight: 800, fontSize: 11 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {dbBookings.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: C.gray }}>
                              No bookings recorded in Supabase yet.
                            </td>
                          </tr>
                        ) : (
                          dbBookings.slice(0, 5).map((b, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #F3F4F6' }}>
                              <td style={{ padding: '10px 14px', fontWeight: 800, color: '#164A32' }}>{b.booking_reference || b.booking_code}</td>
                              <td style={{ padding: '10px 14px', fontWeight: 700 }}>{b.customer_name || 'Traveler'}</td>
                              <td style={{ padding: '10px 14px' }}>
                                <Badge tone="gold" size="sm">
                                  {Array.isArray(b.selected_seats) ? b.selected_seats.join(', ') : b.selected_seats || '1 Seat'}
                                </Badge>
                              </td>
                              <td style={{ padding: '10px 14px', fontWeight: 800 }}>{fmtMoney(b.total_amount)}</td>
                              <td style={{ padding: '10px 14px' }}>
                                <Badge tone={b.booking_status === 'confirmed' ? 'green' : 'gold'} size="sm">
                                  {b.booking_status}
                                </Badge>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Quick Action Shortcuts */}
                <Card style={{ padding: 22, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                  <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 14 }}>
                    Fleet Control Quick Actions
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Btn full icon={Bus} onClick={() => setModalType('add-bus')}>
                      Register New Bus Fleet (+ Seats)
                    </Btn>
                    <Btn full variant="subtle" icon={MapPin} onClick={() => setModalType('add-route')}>
                      Add Travel Route Corridor
                    </Btn>
                    <Btn full variant="subtle" icon={Calendar} onClick={() => setModalType('add-trip')}>
                      Schedule Onam Special Trip
                    </Btn>
                    <Btn full variant="ghost" icon={Radio} onClick={() => setActiveTab('seat-monitor')}>
                      Open Live Seat Conflict Monitor
                    </Btn>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE BOOKINGS REGISTRY */}
          {activeTab === 'bookings' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Live Passenger Bookings Registry
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>
                    Realtime database records synchronized directly with Supabase.
                  </div>
                </div>

                {/* Search & Status Filter */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={15} color={C.gray} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="Search ref, name, phone…"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      style={{
                        padding: '7px 12px 7px 32px',
                        borderRadius: 8,
                        border: '1px solid #D1D5DB',
                        fontSize: 13,
                        outline: 'none'
                      }}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    style={{
                      padding: '7px 12px',
                      borderRadius: 8,
                      border: '1px solid #D1D5DB',
                      fontSize: 13,
                      fontWeight: 700,
                      background: '#FFF'
                    }}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PENDING">Pending</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>

              <Card style={{ padding: 0, overflow: 'hidden', background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#FAF9F6', borderBottom: '1px solid #E5E7EB' }}>
                      {['Booking Ref', 'Passenger', 'Route / Travel Date', 'Seats', 'Amount', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: C.gray, fontWeight: 800, fontSize: 11.5 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: C.gray }}>
                          {searchTerm ? 'No matching bookings found.' : 'No bookings in Supabase database yet.'}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #F3F4F6' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 900, color: '#164A32' }}>
                            {b.booking_reference || b.booking_code}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ fontWeight: 800 }}>{b.customer_name || 'Traveler'}</div>
                            <div style={{ fontSize: 11, color: C.gray }}>{b.customer_phone || b.customer_email || '—'}</div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ fontWeight: 700 }}>{b.route_from || 'Bengaluru'} ➔ {b.route_to || 'Kochi'}</div>
                            <div style={{ fontSize: 11, color: C.gray }}>{b.travel_date || '2026-08-26'}</div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <Badge tone="gold" size="sm">
                              {Array.isArray(b.selected_seats) ? b.selected_seats.join(', ') : b.selected_seats || '1 Seat'}
                            </Badge>
                          </td>
                          <td style={{ padding: '12px 16px', fontWeight: 900, color: '#164A32' }}>
                            {fmtMoney(b.total_amount)}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <Badge tone={b.booking_status === 'confirmed' ? 'green' : 'error'} size="sm">
                              {b.booking_status}
                            </Badge>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <button
                              type="button"
                              onClick={() => setSelectedBookingDetail(b)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 6,
                                border: '1px solid #D1D5DB',
                                background: '#FFF',
                                fontSize: 12,
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {/* TAB 3: LIVE SEAT CONFLICT MONITOR */}
          {activeTab === 'seat-monitor' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Live Realtime Seat Conflict Monitor
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>
                    Visual monitor showing Available (🟢), Locked (🟡 with hold expiry), and Booked (🔴) seats across devices.
                  </div>
                </div>

                {/* Trip selector dropdown */}
                <select
                  value={monitorTripId || ''}
                  onChange={e => setMonitorTripId(e.target.value)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1.5px solid #164A32',
                    fontSize: 13,
                    fontWeight: 700,
                    background: '#FFF'
                  }}
                >
                  {dbTrips.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.buses?.operator_name || 'KSRTC Swift'} — {t.routes?.source || 'Bengaluru'} ➔ {t.routes?.destination || 'Kochi'} ({t.travel_date})
                    </option>
                  ))}
                </select>
              </div>

              {/* Visual 36-Seat Bus Map */}
              <Card style={{ padding: 26, background: '#FFFFFF', border: '1px solid #E5E7EB', maxWidth: 640, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 16, fontWeight: 800, color: '#164A32', fontSize: 13 }}>
                  🚗 FRONT DRIVER CABIN
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => (
                    <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      {['A', 'B', 'C', 'D'].map((col, ci) => {
                        const seatNum = `${r}${col}`;
                        const state = monitorSeats[seatNum];
                        const isBooked = state?.status === 'booked';
                        const isLocked = state?.status === 'locked';

                        return (
                          <React.Fragment key={col}>
                            {ci === 2 && <div style={{ width: 24, textAlign: 'center', fontSize: 10, color: C.gray }}>AISLE</div>}
                            <div
                              style={{
                                width: 44,
                                height: 38,
                                borderRadius: 8,
                                background: isBooked ? '#FEE2E2' : isLocked ? '#FEF9C3' : '#ECFDF5',
                                border: `1.5px solid ${isBooked ? '#DC2626' : isLocked ? '#D4AF37' : '#059669'}`,
                                color: isBooked ? '#DC2626' : isLocked ? '#854D0E' : '#065F46',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 900,
                                fontSize: 11
                              }}
                              title={
                                isBooked
                                  ? `Seat ${seatNum} Confirmed Booked`
                                  : isLocked
                                  ? `Seat ${seatNum} Locked by ${state?.userId || 'Passenger'}`
                                  : `Seat ${seatNum} Available`
                              }
                            >
                              <span>{seatNum}</span>
                              <span style={{ fontSize: 8 }}>{isBooked ? 'BOOKED' : isLocked ? 'LOCKED' : 'FREE'}</span>
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 22, borderTop: '1px solid #E5E7EB', paddingTop: 14 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#065F46' }}>🟢 Available</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#854D0E' }}>🟡 Held / Locked (10m)</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#DC2626' }}>🔴 Confirmed Booked</span>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 4: USERS */}
          {activeTab === 'users' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Registered Users & Profiles
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>Manage user roles, status, and permissions in Supabase.</div>
                </div>
              </div>

              <Card style={{ padding: 0, overflow: 'hidden', background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#FAF9F6', borderBottom: '1px solid #E5E7EB' }}>
                      {['User', 'Email', 'Phone', 'District', 'Role', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: C.gray, fontWeight: 800, fontSize: 11.5 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dbProfiles.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 800 }}>{u.full_name || u.name}</td>
                        <td style={{ padding: '12px 16px' }}>{u.email}</td>
                        <td style={{ padding: '12px 16px' }}>{u.phone || '—'}</td>
                        <td style={{ padding: '12px 16px' }}>{u.home_district || 'Kerala'}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge tone={u.role === 'admin' ? 'gold' : 'green'} size="sm">{u.role}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge tone={u.status === 'active' ? 'green' : 'error'} size="sm">{u.status}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u.id, u.status)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 6,
                              border: '1px solid #D1D5DB',
                              background: u.status === 'active' ? '#FEF2F2' : '#ECFDF5',
                              color: u.status === 'active' ? C.error : C.success,
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            {u.status === 'active' ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {/* TAB 5: BUSES */}
          {activeTab === 'buses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Bus Fleet & Automated Seats
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>Registered luxury coaches and auto-generated seat layouts.</div>
                </div>
                <Btn icon={Plus} onClick={() => setModalType('add-bus')}>Register Bus</Btn>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {dbBuses.map(b => (
                  <Card key={b.id} style={{ padding: 20, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontWeight: 900, color: '#164A32', fontSize: 16 }}>{b.bus_number}</span>
                      <Badge tone="green" size="sm">{b.status}</Badge>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: C.charcoal }}>{b.operator_name}</div>
                    <div style={{ fontSize: 12, color: C.gray, marginTop: 4 }}>{b.bus_type}</div>
                    <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 10, marginTop: 12, fontSize: 12.5, fontWeight: 700, color: '#164A32' }}>
                      💺 {b.total_seats} Generated Seats (1A - {Math.ceil(b.total_seats/4)}D)
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: ROUTES */}
          {activeTab === 'routes' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Interstate Route Corridors
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>Origin, destination, distance, duration, and base fares.</div>
                </div>
                <Btn icon={Plus} onClick={() => setModalType('add-route')}>Add Route</Btn>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {dbRoutes.map(r => (
                  <Card key={r.id} style={{ padding: 20, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: '#164A32', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{r.source}</span>
                      <ArrowRight size={16} color="#059669" />
                      <span>{r.destination}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.gray, display: 'flex', gap: 12 }}>
                      <span>Distance: <b>{r.distance_km} km</b></span>
                      <span>Duration: <b>{r.estimated_duration}</b></span>
                    </div>
                    <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 10, marginTop: 12, fontSize: 13, fontWeight: 900, color: '#164A32' }}>
                      Base Fare: {fmtMoney(r.base_fare)}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: TRIPS */}
          {activeTab === 'trips' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', margin: '0 0 4px' }}>
                    Scheduled Trips & Departures
                  </h2>
                  <div style={{ fontSize: 13, color: C.gray }}>Trips linking buses to routes on specific Onam dates.</div>
                </div>
                <Btn icon={Plus} onClick={() => setModalType('add-trip')}>Schedule Trip</Btn>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {dbTrips.map(t => (
                  <Card key={t.id} style={{ padding: 20, background: '#FFFFFF', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 900, fontSize: 16, color: '#164A32' }}>{t.buses?.operator_name || 'KSRTC Swift'}</span>
                        <Badge tone="green" size="sm">{t.status}</Badge>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
                        {t.routes?.source || 'Bengaluru'} ➔ {t.routes?.destination || 'Kochi'} ({t.travel_date})
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ fontWeight: 900, fontSize: 17, color: '#164A32' }}>{fmtMoney(t.fare || 1350)}</div>
                      <Btn size="sm" variant="subtle" onClick={() => { setMonitorTripId(t.id); setActiveTab('seat-monitor'); }}>
                        Monitor Seats
                      </Btn>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <Card style={{ padding: 22, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 14 }}>
                  Vehicle Preference Distribution
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { type: 'Multi-Axle AC Sleeper', share: 62, color: '#164A32' },
                    { type: 'AC Semi-Sleeper', share: 24, color: '#059669' },
                    { type: 'Festive Special Express', share: 14, color: '#D4AF37' }
                  ].map((v, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        <span>{v.type}</span>
                        <span style={{ color: v.color }}>{v.share}%</span>
                      </div>
                      <div style={{ width: '100%', height: 6, background: '#F3F4F6', borderRadius: 999 }}>
                        <div style={{ width: `${v.share}%`, height: '100%', background: v.color, borderRadius: 999 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card style={{ padding: 22, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 14 }}>
                  Top Boarding Points
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ padding: '8px 12px', background: '#FAF9F6', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 800 }}>Silk Board Hub, Bengaluru</span>
                    <span style={{ color: '#059669', fontWeight: 800 }}>Active</span>
                  </div>
                  <div style={{ padding: '8px 12px', background: '#FAF9F6', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 800 }}>Majestic Gate 4, Bengaluru</span>
                    <span style={{ color: '#059669', fontWeight: 800 }}>Active</span>
                  </div>
                  <div style={{ padding: '8px 12px', background: '#FAF9F6', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 800 }}>Chennai Central Hub</span>
                    <span style={{ color: '#059669', fontWeight: 800 }}>Active</span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 9: SETTINGS */}
          {activeTab === 'settings' && (
            <div style={{ maxWidth: 640 }}>
              <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: '#164A32', marginBottom: 16 }}>
                Platform Settings & Dynamic Pricing
              </h2>
              <Card style={{ padding: 22, background: '#FFFFFF', border: '1px solid #E5E7EB', marginBottom: 16 }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 6 }}>
                  Festive Dynamic Surge Multiplier
                </div>
                <p style={{ fontSize: 12.5, color: C.gray, marginBottom: 12 }}>
                  Controls peak pricing multipliers on Aug 25 - Aug 28 rush dates.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <input
                    type="range"
                    min="1.0"
                    max="1.5"
                    step="0.05"
                    value={surgeMultiplier}
                    onChange={e => setSurgeMultiplier(parseFloat(e.target.value))}
                    style={{ flex: 1, accentColor: '#164A32' }}
                  />
                  <span style={{ fontWeight: 900, fontSize: 16, color: '#164A32' }}>{surgeMultiplier}x</span>
                  <Btn size="sm" onClick={() => showToast?.(`Surge multiplier updated to ${surgeMultiplier}x`)}>Save</Btn>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Booking Detail Modal */}
      {selectedBookingDetail && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <Card style={{ maxWidth: 480, width: '100%', padding: 24, borderRadius: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: FONT_HEADING, fontSize: 18, fontWeight: 900, color: '#164A32', margin: 0 }}>
                Booking Details
              </h3>
              <button onClick={() => setSelectedBookingDetail(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div><b>Reference:</b> {selectedBookingDetail.booking_reference || selectedBookingDetail.booking_code}</div>
              <div><b>Passenger Name:</b> {selectedBookingDetail.customer_name}</div>
              <div><b>Phone:</b> {selectedBookingDetail.customer_phone || '—'}</div>
              <div><b>Email:</b> {selectedBookingDetail.customer_email || '—'}</div>
              <div><b>Route:</b> {selectedBookingDetail.route_from} ➔ {selectedBookingDetail.route_to}</div>
              <div><b>Travel Date:</b> {selectedBookingDetail.travel_date}</div>
              <div><b>Seats:</b> {Array.isArray(selectedBookingDetail.selected_seats) ? selectedBookingDetail.selected_seats.join(', ') : selectedBookingDetail.selected_seats}</div>
              <div><b>Total Paid:</b> {fmtMoney(selectedBookingDetail.total_amount)}</div>
              <div><b>Booking Status:</b> <Badge tone="green">{selectedBookingDetail.booking_status}</Badge></div>
              <div><b>Payment Status:</b> <Badge tone="green">{selectedBookingDetail.payment_status}</Badge></div>
            </div>
            <div style={{ marginTop: 18, textAlign: 'right' }}>
              <Btn onClick={() => setSelectedBookingDetail(null)}>Close</Btn>
            </div>
          </Card>
        </div>
      )}

      {/* Add Bus Modal */}
      {modalType === 'add-bus' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <Card style={{ maxWidth: 460, width: '100%', padding: 24, borderRadius: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: FONT_HEADING, fontSize: 18, fontWeight: 900, color: '#164A32', margin: 0 }}>Register New Bus Fleet</h3>
              <button onClick={() => setModalType(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateBus} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Bus Registration Number" required>
                <input name="busNumber" style={inputStyle} defaultValue="KL-01-ON-2026" required />
              </Field>
              <Field label="Operator Name" required>
                <input name="operatorName" style={inputStyle} defaultValue="KSRTC Swift Garuda Diamond" required />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 10 }}>
                <Field label="Bus Type">
                  <input name="busType" style={inputStyle} defaultValue="AC Sleeper (2+1)" />
                </Field>
                <Field label="Total Seats">
                  <input name="totalSeats" type="number" style={inputStyle} defaultValue="36" required />
                </Field>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14, justifyContent: 'flex-end' }}>
                <Btn variant="ghost" onClick={() => setModalType(null)}>Cancel</Btn>
                <Btn type="submit">Create Bus & Seats</Btn>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Add Route Modal */}
      {modalType === 'add-route' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <Card style={{ maxWidth: 460, width: '100%', padding: 24, borderRadius: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: FONT_HEADING, fontSize: 18, fontWeight: 900, color: '#164A32', margin: 0 }}>Add Travel Route Corridor</h3>
              <button onClick={() => setModalType(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateRoute} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Source City" required>
                  <input name="source" style={inputStyle} defaultValue="Bengaluru" required />
                </Field>
                <Field label="Destination (Kerala)" required>
                  <input name="destination" style={inputStyle} defaultValue="Kochi" required />
                </Field>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <Field label="Distance (km)">
                  <input name="distanceKm" type="number" style={inputStyle} defaultValue="548" />
                </Field>
                <Field label="Duration">
                  <input name="estimatedDuration" style={inputStyle} defaultValue="9h 30m" />
                </Field>
                <Field label="Base Fare (₹)">
                  <input name="baseFare" type="number" style={inputStyle} defaultValue="1350" required />
                </Field>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14, justifyContent: 'flex-end' }}>
                <Btn variant="ghost" onClick={() => setModalType(null)}>Cancel</Btn>
                <Btn type="submit">Create Route</Btn>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Add Trip Modal */}
      {modalType === 'add-trip' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <Card style={{ maxWidth: 480, width: '100%', padding: 24, borderRadius: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: FONT_HEADING, fontSize: 18, fontWeight: 900, color: '#164A32', margin: 0 }}>Schedule New Onam Trip</h3>
              <button onClick={() => setModalType(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateTrip} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Select Bus Fleet" required>
                <select name="busId" style={inputStyle}>
                  {dbBuses.map(b => (
                    <option key={b.id} value={b.id}>{b.bus_number} — {b.operator_name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Select Route" required>
                <select name="routeId" style={inputStyle}>
                  {dbRoutes.map(r => (
                    <option key={r.id} value={r.id}>{r.source} ➔ {r.destination} ({fmtMoney(r.base_fare)})</option>
                  ))}
                </select>
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <Field label="Date" required>
                  <input name="travelDate" type="date" style={inputStyle} defaultValue="2026-08-26" required />
                </Field>
                <Field label="Departure">
                  <input name="depTime" style={inputStyle} defaultValue="20:30" />
                </Field>
                <Field label="Fare (₹)">
                  <input name="fare" type="number" style={inputStyle} defaultValue="1350" required />
                </Field>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14, justifyContent: 'flex-end' }}>
                <Btn variant="ghost" onClick={() => setModalType(null)}>Cancel</Btn>
                <Btn type="submit">Schedule Trip</Btn>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
