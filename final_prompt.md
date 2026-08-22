import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Bus, Train, MapPin, Calendar, Users, Search, ChevronRight, ChevronLeft, ChevronDown,
  Check, X, Star, Wifi, Snowflake, Zap, Share2, Download, Bell, User, Home as HomeIcon,
  ArrowRight, ArrowLeft, Clock, ShieldCheck, Plus, Menu, AlertCircle, Loader2, Ticket as TicketIcon,
  UserPlus, Copy, CheckCircle2, XCircle, CreditCard, Smartphone, Building2, Sparkles,
  MessageCircle, Trash2, RefreshCw, MapPinned, LayoutDashboard, LogOut
} from 'lucide-react';

/* ============================== DESIGN TOKENS ============================== */
const C = {
  green: '#1B4D3E',
  greenDark: '#0F332A',
  greenSoft: '#E7EEE9',
  gold: '#C9A227',
  goldLight: '#E7CE7C',
  goldSoft: '#F6EDD3',
  ivory: '#FBF6EC',
  surface: '#FFFEFB',
  charcoal: '#2B2620',
  gray: '#8A8175',
  grayLight: '#D8D0BF',
  success: '#3F7D4F',
  warning: '#B67A22',
  error: '#B4453A',
  border: '#E7DFCC',
};
const FONT = "'Plus Jakarta Sans','Manrope',ui-sans-serif,system-ui,sans-serif";

const shadow = '0 1px 2px rgba(43,38,32,0.04), 0 8px 24px rgba(43,38,32,0.06)';
const shadowLg = '0 4px 10px rgba(43,38,32,0.06), 0 20px 48px rgba(27,77,62,0.12)';

/* ============================== MOCK DATA ============================== */
const POPULAR_ROUTES = [
  { from: 'Bengaluru', to: 'Kochi' },
  { from: 'Bengaluru', to: 'Thrissur' },
  { from: 'Bengaluru', to: 'Kozhikode' },
  { from: 'Bengaluru', to: 'Thiruvananthapuram' },
  { from: 'Chennai', to: 'Kochi' },
  { from: 'Chennai', to: 'Thrissur' },
  { from: 'Hyderabad', to: 'Kochi' },
  { from: 'Mumbai', to: 'Kochi' },
];
const CITIES = ['Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Kochi', 'Thrissur', 'Kozhikode', 'Thiruvananthapuram', 'Kannur', 'Kottayam'];

const BUS_OPERATORS = [
  { name: 'KSRTC Garuda Volvo', rating: 4.6, amenities: ['ac', 'charging', 'wifi'] },
  { name: 'Kallada Travels A/C Sleeper', rating: 4.3, amenities: ['ac', 'charging'] },
  { name: 'VRL Multi-Axle', rating: 4.1, amenities: ['ac', 'charging', 'wifi'] },
  { name: 'Parveen Travels Seater', rating: 4.4, amenities: ['ac'] },
  { name: 'Southern Travels Non-A/C', rating: 3.9, amenities: [] },
];
const TRAIN_OPERATORS = [
  { name: 'Kochuveli SF Express', rating: 4.5, amenities: ['charging'] },
  { name: 'Venad Express', rating: 4.2, amenities: ['charging'] },
  { name: 'Trivandrum Rajdhani', rating: 4.7, amenities: ['ac', 'charging', 'wifi'] },
];

function seededRand(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function pad(n) { return n.toString().padStart(2, '0'); }

function generateTrips(from, to, dateStr) {
  const key = `${from}-${to}-${dateStr}`;
  const seed = hashStr(key);
  const trips = [];
  const nBus = 4, nTrain = 2;
  for (let i = 0; i < nBus; i++) {
    const op = BUS_OPERATORS[(seed + i) % BUS_OPERATORS.length];
    const depHour = (18 + i * 2) % 24;
    const durMin = 480 + Math.floor(seededRand(seed + i * 7) * 240);
    const price = 650 + Math.floor(seededRand(seed + i * 3) * 900);
    const seatsLeft = 2 + Math.floor(seededRand(seed + i * 11) * 30);
    trips.push({
      id: `BUS-${seed}-${i}`, mode: 'bus', operator: op.name, rating: op.rating,
      amenities: op.amenities, depHour, durMin, price, seatsLeft,
      pickup: ['Silk Board', 'Majestic', 'Electronic City'][i % 3],
      drop: `${to} Central Bus Stand`,
    });
  }
  for (let i = 0; i < nTrain; i++) {
    const op = TRAIN_OPERATORS[(seed + i) % TRAIN_OPERATORS.length];
    const depHour = (6 + i * 9) % 24;
    const durMin = 600 + Math.floor(seededRand(seed + i * 13) * 300);
    const price = 420 + Math.floor(seededRand(seed + i * 5) * 700);
    const seatsLeft = 1 + Math.floor(seededRand(seed + i * 17) * 20);
    trips.push({
      id: `TRN-${seed}-${i}`, mode: 'train', operator: op.name, rating: op.rating,
      amenities: op.amenities, depHour, durMin, price, seatsLeft,
      pickup: `${from} Railway Station`,
      drop: `${to} Railway Station`,
    });
  }
  return trips.map(t => {
    const arrHour = Math.floor((t.depHour * 60 + t.durMin) / 60) % 24;
    const arrMin = (t.depHour * 60 + t.durMin) % 60;
    return { ...t, depTime: `${pad(t.depHour)}:00`, arrTime: `${pad(arrHour)}:${pad(arrMin)}`, durH: Math.floor(t.durMin / 60), durM: t.durMin % 60 };
  }).sort((a, b) => a.depHour - b.depHour);
}

const PICKUP_POINTS = [
  { name: 'Silk Board', sub: 'Near Metro Station', travelers: 23, time: '9:45 PM' },
  { name: 'Majestic', sub: 'Bus Terminal Gate 4', travelers: 41, time: '9:15 PM' },
  { name: 'Electronic City', sub: 'Toll Plaza', travelers: 17, time: '8:50 PM' },
  { name: 'Shanthinagar', sub: 'Bus Stand', travelers: 9, time: '9:30 PM' },
];

function seatLayout(tripId) {
  const seed = hashStr(tripId);
  const rows = 10;
  const cols = ['A', 'B', 'C', 'D'];
  const seats = [];
  let i = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols.length; c++) {
      i++;
      const id = `${r}${cols[c]}`;
      const booked = seededRand(seed + i * 3.1) < 0.28;
      seats.push({ id, row: r, col: c, status: booked ? 'booked' : 'available' });
    }
  }
  return seats;
}

const NOTIFICATIONS = [
  { id: 1, text: 'Your journey to Kochi is tomorrow.', unread: true },
  { id: 2, text: 'Your pickup point has been confirmed.', unread: true },
  { id: 3, text: 'Anu joined your travel group.', unread: false },
  { id: 4, text: 'Your seat 14A is confirmed.', unread: false },
];

const AMENITY_ICON = { ac: Snowflake, charging: Zap, wifi: Wifi };

/* ============================== SMALL HELPERS ============================== */
function fmtMoney(n) { return `₹${n.toLocaleString('en-IN')}`; }

function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = (msg, tone = 'default') => {
    clearTimeout(timer.current);
    setToast({ msg, tone, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2600);
  };
  return [toast, show];
}

/* ============================== POOKALAM MOTIF ============================== */
function Pookalam({ size = 220, spin = false, opacity = 1 }) {
  const rings = [
    { r: 92, petals: 16, len: 30, w: 13, color: C.green },
    { r: 70, petals: 14, len: 24, w: 11, color: C.gold },
    { r: 49, petals: 12, len: 18, w: 9, color: C.greenDark },
    { r: 28, petals: 10, len: 13, w: 7, color: C.goldLight },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 220 220" style={{ opacity, animation: spin ? 'tvn-spin 26s linear infinite' : 'none' }}>
      <circle cx="110" cy="110" r="9" fill={C.gold} />
      {rings.map((ring, ri) => (
        <g key={ri}>
          {Array.from({ length: ring.petals }).map((_, i) => (
            <ellipse key={i} cx="110" cy={110 - ring.r} rx={ring.w / 2} ry={ring.len / 2}
              fill={ring.color} opacity={0.92} transform={`rotate(${(360 / ring.petals) * i} 110 110)`} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ============================== QR-ISH MARK ============================== */
function QrMark({ seed, size = 108 }) {
  const n = 9;
  const cell = size / n;
  const h = hashStr(seed);
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const anchor = (r < 3 && c < 3) || (r < 3 && c > n - 4) || (r > n - 4 && c < 3);
    const on = anchor ? ((r === 0 || r === 2 || c === 0 || c === 2) ? (r < 3 && c < 3 ? true : (r < 3 && c > n - 4 ? (r === 0 || r === 2 || c === n - 1 || c === n - 3) : (r === n - 1 || r === n - 3 || c === 0 || c === 2))) : false)
      : seededRand(h + r * 13.7 + c * 5.3) > 0.52;
    cells.push(on);
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="#fff" />
      {cells.map((on, i) => on && (
        <rect key={i} x={(i % n) * cell} y={Math.floor(i / n) * cell} width={cell} height={cell} fill={C.greenDark} />
      ))}
    </svg>
  );
}

/* ============================== UI ATOMS ============================== */
function Btn({ children, onClick, variant = 'primary', size = 'md', icon: Icon, iconRight, full, disabled, type = 'button' }) {
  const base = { fontFamily: FONT, fontWeight: 700, borderRadius: 12, border: '1px solid transparent', cursor: disabled ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'transform .12s ease, box-shadow .12s ease, opacity .12s ease', opacity: disabled ? 0.55 : 1, width: full ? '100%' : 'auto' };
  const sizes = { sm: { padding: '8px 14px', fontSize: 13 }, md: { padding: '12px 20px', fontSize: 14.5 }, lg: { padding: '15px 26px', fontSize: 16 } };
  const variants = {
    primary: { background: C.green, color: C.ivory, boxShadow: '0 6px 16px rgba(27,77,62,0.25)' },
    gold: { background: C.gold, color: C.greenDark, boxShadow: '0 6px 16px rgba(201,162,39,0.3)' },
    ghost: { background: 'transparent', color: C.green, border: `1px solid ${C.border}` },
    subtle: { background: C.greenSoft, color: C.green },
    danger: { background: 'transparent', color: C.error, border: `1px solid ${C.error}55` },
    white: { background: '#fff', color: C.green, border: `1px solid ${C.border}` },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
      onMouseDown={e => !disabled && (e.currentTarget.style.transform = 'scale(0.98)')}
      onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
      {Icon && !iconRight && <Icon size={17} />}
      {children}
      {Icon && iconRight && <Icon size={17} />}
    </button>
  );
}

function Card({ children, style, ...rest }) {
  return <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, boxShadow: shadow, ...style }} {...rest}>{children}</div>;
}

function Badge({ children, tone = 'gold' }) {
  const tones = {
    gold: { background: C.goldSoft, color: '#8A6A0F' },
    green: { background: C.greenSoft, color: C.green },
    error: { background: '#F6E4E1', color: C.error },
    gray: { background: '#F0ECE1', color: C.gray },
  };
  return <span style={{ ...tones[tone], fontSize: 11.5, fontWeight: 800, padding: '4px 10px', borderRadius: 999, letterSpacing: 0.3 }}>{children}</span>;
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'block' }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.gray, marginBottom: 6, letterSpacing: 0.2 }}>{label}</div>
      {children}
    </label>
  );
}
const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '11px 13px', borderRadius: 10, border: `1px solid ${C.border}`, fontFamily: FONT, fontSize: 14.5, color: C.charcoal, background: '#fff', outline: 'none' };

function ErrorText({ children }) {
  if (!children) return null;
  return <div style={{ color: C.error, fontSize: 12.5, marginTop: 5, display: 'flex', alignItems: 'center', gap: 5 }}><AlertCircle size={13} />{children}</div>;
}

/* ============================== STEP INDICATOR ============================== */
const STEPS = ['Search', 'Choose Ride', 'Seats', 'Passengers', 'Pickup', 'Payment', 'Confirmed'];
function StepIndicator({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', gap: 2, padding: '4px 2px 14px' }}>
      {STEPS.map((s, i) => {
        const idx = i + 1;
        const done = idx < current, active = idx === current;
        return (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
              <div style={{
                width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11.5, fontWeight: 800, flexShrink: 0,
                background: done ? C.green : active ? C.gold : '#F0ECE1',
                color: done ? '#fff' : active ? C.greenDark : C.gray,
              }}>
                {done ? <Check size={13} /> : idx}
              </div>
              <span style={{ fontSize: 12.5, fontWeight: active ? 800 : 600, color: active ? C.charcoal : C.gray, whiteSpace: 'nowrap' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div style={{ width: 18, height: 1, background: C.border, margin: '0 4px', flexShrink: 0 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ============================== TOAST ============================== */
function ToastView({ toast }) {
  if (!toast) return null;
  const tones = { default: C.green, error: C.error, warn: C.warning };
  return (
    <div key={toast.key} style={{
      position: 'fixed', bottom: 22, left: '50%', transform: 'translateX(-50%)', zIndex: 200,
      background: C.charcoal, color: '#fff', padding: '12px 20px', borderRadius: 12, fontSize: 13.5,
      fontWeight: 600, boxShadow: '0 10px 30px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', gap: 8,
      animation: 'tvn-toast-in .25s ease', borderLeft: `4px solid ${tones[toast.tone] || C.green}`, maxWidth: '90vw',
    }}>
      {toast.msg}
    </div>
  );
}

/* ============================== NAVBAR ============================== */
function Navbar({ view, go, notifOpen, setNotifOpen, menuOpen, setMenuOpen }) {
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const unread = notifs.filter(n => n.unread).length;
  const navItem = (label, target) => (
    <span onClick={() => go(target)} style={{ cursor: 'pointer', fontSize: 14, fontWeight: 700, color: view === target ? C.green : C.charcoal, opacity: view === target ? 1 : 0.75 }}>{label}</span>
  );
  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(251,246,236,0.92)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div onClick={() => go('landing')} style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={16} color={C.gold} />
          </div>
          <span style={{ fontWeight: 900, fontSize: 17, letterSpacing: 0.3, color: C.greenDark }}>THIRUVONAM</span>
        </div>
        <div className="tvn-desktop-nav" style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          {navItem('Home', 'landing')}
          {navItem('Plan Journey', 'landing')}
          {navItem('My Journey', 'myjourney')}
          {navItem('Travel Groups', 'groups')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ position: 'relative' }}>
            <div onClick={() => setNotifOpen(o => !o)} style={{ position: 'relative', cursor: 'pointer', width: 36, height: 36, borderRadius: '50%', background: '#fff', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={16} color={C.charcoal} />
              {unread > 0 && <span style={{ position: 'absolute', top: 6, right: 7, width: 8, height: 8, borderRadius: '50%', background: C.error, border: '1.5px solid #fff' }} />}
            </div>
            {notifOpen && (
              <div style={{ position: 'absolute', right: 0, top: 44, width: 300, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, boxShadow: shadowLg, overflow: 'hidden', zIndex: 50 }}>
                <div style={{ padding: '12px 16px', fontWeight: 800, fontSize: 13, borderBottom: `1px solid ${C.border}` }}>Notifications</div>
                {notifs.map(n => (
                  <div key={n.id} onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, unread: false } : x))}
                    style={{ padding: '11px 16px', fontSize: 13, display: 'flex', gap: 9, cursor: 'pointer', borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: n.unread ? C.gold : 'transparent', marginTop: 5, flexShrink: 0 }} />
                    <span style={{ color: n.unread ? C.charcoal : C.gray, fontWeight: n.unread ? 700 : 500 }}>{n.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div onClick={() => go('profile')} style={{ width: 36, height: 36, borderRadius: '50%', background: C.goldSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: `1px solid ${C.border}` }}>
            <User size={16} color={C.greenDark} />
          </div>
          <span className="tvn-mobile-only" onClick={() => setMenuOpen(o => !o)} style={{ cursor: 'pointer', display: 'none' }}><Menu size={22} /></span>
        </div>
      </div>
      {menuOpen && (
        <div className="tvn-mobile-only" style={{ borderTop: `1px solid ${C.border}`, padding: '10px 20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['Home', 'landing'], ['My Journey', 'myjourney'], ['Travel Groups', 'groups'], ['Notifications', 'landing'], ['Profile', 'profile'], ['Admin', 'admin']].map(([l, t]) => (
            <span key={l} onClick={() => { go(t); setMenuOpen(false); }} style={{ fontWeight: 700, fontSize: 14.5, color: C.charcoal }}>{l}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function Footer() {
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 60, padding: '40px 20px 30px', textAlign: 'center' }}>
      <Pookalam size={54} opacity={0.85} />
      <div style={{ fontWeight: 900, fontSize: 15, color: C.greenDark, marginTop: 10 }}>THIRUVONAM</div>
      <div style={{ fontSize: 13, color: C.gray, marginTop: 4 }}>Every journey leads back home.</div>
      <div style={{ fontSize: 11.5, color: C.grayLight, marginTop: 14 }}>Made for every journey that leads back home.</div>
    </div>
  );
}

/* ============================== LANDING ============================== */
function Landing({ search, setSearch, onSearch, loading, errors }) {
  const [openField, setOpenField] = useState(null);
  return (
    <div>
      <div style={{ position: 'relative', overflow: 'hidden', padding: '54px 20px 200px', textAlign: 'center' }}>
        <div style={{ position: 'absolute', top: -60, right: -40, opacity: 0.16 }}><Pookalam size={340} spin /></div>
        <div style={{ position: 'absolute', bottom: -80, left: -60, opacity: 0.1 }}><Pookalam size={260} /></div>
        <Badge tone="gold">ONAM HOMECOMING 2026</Badge>
        <h1 style={{ fontFamily: FONT, fontSize: 'clamp(34px,6vw,58px)', fontWeight: 900, color: C.greenDark, lineHeight: 1.08, margin: '20px 0 0', letterSpacing: -0.5 }}>
          Pack your bags.<br />Home is waiting.
        </h1>
        <p style={{ maxWidth: 480, margin: '18px auto 0', color: C.gray, fontSize: 16.5, lineHeight: 1.55 }}>
          Find your ride home this Onam, book your seat, and travel together.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
          <Btn size="lg" icon={ArrowRight} iconRight onClick={() => document.getElementById('tvn-search-card').scrollIntoView({ behavior: 'smooth' })}>Find My Way Home</Btn>
          <Btn size="lg" variant="ghost">Explore Routes</Btn>
        </div>
      </div>

      <div id="tvn-search-card" style={{ maxWidth: 920, margin: '-170px auto 0', padding: '0 20px', position: 'relative', zIndex: 10 }}>
        <Card style={{ padding: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14 }}>
            <Field label="From">
              <div style={{ position: 'relative' }}>
                <input style={inputStyle} placeholder="Leaving from" value={search.from}
                  onFocus={() => setOpenField('from')} onChange={e => setSearch(s => ({ ...s, from: e.target.value }))} />
                {openField === 'from' && (
                  <div style={{ position: 'absolute', top: 46, left: 0, right: 0, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 10, boxShadow: shadowLg, zIndex: 30, maxHeight: 200, overflowY: 'auto' }}>
                    {CITIES.filter(c => c.toLowerCase().includes(search.from.toLowerCase())).map(c => (
                      <div key={c} onMouseDown={() => { setSearch(s => ({ ...s, from: c })); setOpenField(null); }} style={{ padding: '9px 13px', fontSize: 13.5, cursor: 'pointer' }}>{c}</div>
                    ))}
                  </div>
                )}
              </div>
              <ErrorText>{errors.from}</ErrorText>
            </Field>
            <Field label="To">
              <div style={{ position: 'relative' }}>
                <input style={inputStyle} placeholder="Going to" value={search.to}
                  onFocus={() => setOpenField('to')} onChange={e => setSearch(s => ({ ...s, to: e.target.value }))} />
                {openField === 'to' && (
                  <div style={{ position: 'absolute', top: 46, left: 0, right: 0, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 10, boxShadow: shadowLg, zIndex: 30, maxHeight: 200, overflowY: 'auto' }}>
                    <div style={{ padding: '7px 13px', fontSize: 11, fontWeight: 700, color: C.gray }}>Popular destinations</div>
                    {['Kochi', 'Thrissur', 'Kozhikode', 'Thiruvananthapuram'].filter(c => c.toLowerCase().includes(search.to.toLowerCase())).map(c => (
                      <div key={c} onMouseDown={() => { setSearch(s => ({ ...s, to: c })); setOpenField(null); }} style={{ padding: '9px 13px', fontSize: 13.5, cursor: 'pointer' }}>{c}</div>
                    ))}
                  </div>
                )}
              </div>
              <ErrorText>{errors.to}</ErrorText>
            </Field>
            <Field label="Date">
              <input type="date" style={inputStyle} value={search.date} onChange={e => setSearch(s => ({ ...s, date: e.target.value }))} />
              <ErrorText>{errors.date}</ErrorText>
            </Field>
            <Field label="Passengers">
              <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{search.passengers} traveler{search.passengers > 1 ? 's' : ''}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span onClick={() => setSearch(s => ({ ...s, passengers: Math.max(1, s.passengers - 1) }))} style={{ cursor: 'pointer', fontWeight: 900, padding: '0 6px' }}>–</span>
                  <span onClick={() => setSearch(s => ({ ...s, passengers: Math.min(6, s.passengers + 1) }))} style={{ cursor: 'pointer', fontWeight: 900, padding: '0 6px' }}>+</span>
                </div>
              </div>
            </Field>
            <Field label="Bus / Train">
              <select style={inputStyle} value={search.mode} onChange={e => setSearch(s => ({ ...s, mode: e.target.value }))}>
                <option value="all">All</option>
                <option value="bus">Bus</option>
                <option value="train">Train</option>
              </select>
            </Field>
          </div>
          <div style={{ marginTop: 16 }}>
            <Btn full size="lg" icon={loading ? Loader2 : Search} onClick={onSearch} disabled={loading}>
              {loading ? 'Finding your way home…' : 'Find My Way Home'}
            </Btn>
          </div>
        </Card>
      </div>

      <div style={{ maxWidth: 920, margin: '54px auto 0', padding: '0 20px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {POPULAR_ROUTES.map(r => (
            <div key={r.from + r.to} onClick={() => setSearch(s => ({ ...s, from: r.from, to: r.to }))}
              style={{ padding: '8px 14px', borderRadius: 999, border: `1px solid ${C.border}`, background: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: C.charcoal }}>
              {r.from} → {r.to}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '70px auto 0', padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 18 }}>
        {[
          { icon: Search, title: 'Search', text: 'Tell us where home is and when you\'re headed there.' },
          { icon: Bus, title: 'Choose & Book', text: 'Compare rides, pick your seat, and lock in your journey.' },
          { icon: HomeIcon, title: 'Go Home', text: 'Coordinate pickup, travel together, and arrive home for Onam.' },
        ].map((s, i) => (
          <Card key={i} style={{ padding: 22, textAlign: 'left' }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <s.icon size={19} color={C.green} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 5 }}>{s.title}</div>
            <div style={{ fontSize: 13.5, color: C.gray, lineHeight: 1.5 }}>{s.text}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============================== RESULTS ============================== */
function ResultCard({ trip, onChoose, onDetails, best }) {
  const Icon = trip.mode === 'bus' ? Bus : Train;
  return (
    <Card style={{ padding: 18, borderColor: best ? C.gold : C.border, borderWidth: best ? 1.5 : 1, position: 'relative' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = shadowLg} onMouseLeave={e => e.currentTarget.style.boxShadow = shadow}>
      {best && (
        <div style={{ position: 'absolute', top: -12, left: 18 }}>
          <Badge tone="gold">★ BEST MATCH</Badge>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={15} color={C.green} /></div>
            <span style={{ fontWeight: 800, fontSize: 14.5 }}>{trip.operator}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 12 }}>
            <div><div style={{ fontWeight: 900, fontSize: 19 }}>{trip.depTime}</div><div style={{ fontSize: 11, color: C.gray }}>{trip.pickup}</div></div>
            <div style={{ flex: 1, textAlign: 'center', minWidth: 60 }}>
              <div style={{ fontSize: 11, color: C.gray }}>{trip.durH}h {trip.durM}m</div>
              <div style={{ height: 1, background: C.grayLight, margin: '4px 0', position: 'relative' }}><div style={{ position: 'absolute', right: 0, top: -3, width: 6, height: 6, borderRadius: '50%', background: C.gold }} /></div>
            </div>
            <div><div style={{ fontWeight: 900, fontSize: 19 }}>{trip.arrTime}</div><div style={{ fontSize: 11, color: C.gray }}>{trip.drop}</div></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge tone="gray"><Star size={10} style={{ display: 'inline', marginRight: 3, marginBottom: -1 }} />{trip.rating}</Badge>
            {trip.amenities.map(a => { const AIcon = AMENITY_ICON[a]; return <span key={a} style={{ color: C.gray }}><AIcon size={14} /></span>; })}
            <span style={{ fontSize: 12.5, color: trip.seatsLeft < 6 ? C.warning : C.gray, fontWeight: 700 }}>{trip.seatsLeft} seats left</span>
          </div>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 900, fontSize: 22, color: C.greenDark }}>{fmtMoney(trip.price)}</div>
            <div style={{ fontSize: 11, color: C.gray }}>per seat</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="ghost" size="sm" onClick={() => onDetails(trip)}>View Details</Btn>
            <Btn size="sm" onClick={() => onChoose(trip)}>Choose Seats</Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Results({ search, trips, onChoose, onDetails, filters, setFilters }) {
  const filtered = useMemo(() => trips.filter(t => {
    if (filters.mode !== 'all' && t.mode !== filters.mode) return false;
    if (filters.ac && !t.amenities.includes('ac')) return false;
    if (t.price > filters.maxPrice) return false;
    return true;
  }), [trips, filters]);
  const best = useMemo(() => {
    if (!filtered.length) return null;
    return [...filtered].sort((a, b) => (b.seatsLeft - a.seatsLeft) + (b.rating - a.rating) * 5 - (a.durMin - b.durMin) / 60)[0];
  }, [filtered]);

  const FilterPanel = (
    <Card style={{ padding: 18 }}>
      <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Filters</div>
      <Field label="Transport">
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'bus', 'train'].map(m => (
            <span key={m} onClick={() => setFilters(f => ({ ...f, mode: m }))}
              style={{ padding: '6px 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', background: filters.mode === m ? C.green : '#F0ECE1', color: filters.mode === m ? '#fff' : C.charcoal, textTransform: 'capitalize' }}>{m}</span>
          ))}
        </div>
      </Field>
      <div style={{ marginTop: 16 }}>
        <Field label={`Max price: ${fmtMoney(filters.maxPrice)}`}>
          <input type="range" min={400} max={2000} step={50} value={filters.maxPrice} onChange={e => setFilters(f => ({ ...f, maxPrice: +e.target.value }))} style={{ width: '100%' }} />
        </Field>
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <input type="checkbox" checked={filters.ac} onChange={e => setFilters(f => ({ ...f, ac: e.target.checked }))} id="ac-only" />
        <label htmlFor="ac-only" style={{ fontSize: 13, fontWeight: 600 }}>A/C only</label>
      </div>
      <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
        <Btn variant="ghost" size="sm" full onClick={() => setFilters({ mode: 'all', ac: false, maxPrice: 2000 })}>Clear all</Btn>
      </div>
    </Card>
  );

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 20px 60px' }}>
      <StepIndicator current={2} />
      <h2 style={{ fontFamily: FONT, fontSize: 24, fontWeight: 900, color: C.greenDark, margin: '4px 0 2px' }}>Your way home</h2>
      <div style={{ fontSize: 14, color: C.gray, marginBottom: 20 }}>{search.from} → {search.to} · {search.date || 'Choose a date'} · {search.passengers} traveler{search.passengers > 1 ? 's' : ''}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 22 }} className="tvn-results-grid">
        <div className="tvn-desktop-only">{FilterPanel}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.gray, marginBottom: 10 }}>{filtered.length} results · Recommended for you</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {best && <ResultCard trip={best} onChoose={onChoose} onDetails={onDetails} best />}
            {filtered.filter(t => t.id !== best?.id).map(t => <ResultCard key={t.id} trip={t} onChoose={onChoose} onDetails={onDetails} />)}
            {filtered.length === 0 && (
              <Card style={{ padding: 40, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, marginBottom: 6 }}>No rides match those filters</div>
                <div style={{ fontSize: 13, color: C.gray, marginBottom: 14 }}>Try widening your price range or transport type.</div>
                <Btn variant="ghost" onClick={() => setFilters({ mode: 'all', ac: false, maxPrice: 2000 })}>Clear filters</Btn>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================== TRIP DETAILS ============================== */
function TripDetails({ trip, onBack, onChoose }) {
  if (!trip) return null;
  const Icon = trip.mode === 'bus' ? Bus : Train;
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <span onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: C.green, cursor: 'pointer', marginBottom: 16 }}><ArrowLeft size={15} /> Back to results</span>
      <Card style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={18} color={C.green} /></div>
          <div><div style={{ fontWeight: 800, fontSize: 16 }}>{trip.operator}</div><div style={{ fontSize: 12, color: C.gray }}>★ {trip.rating} rating</div></div>
        </div>
        <div style={{ display: 'flex', gap: 18, marginBottom: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: C.green }} />
            <div style={{ width: 2, flex: 1, background: C.grayLight, margin: '4px 0' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: C.gold }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 22 }}><div style={{ fontWeight: 800, fontSize: 15 }}>{trip.depTime} · {trip.pickup}</div><div style={{ fontSize: 12, color: C.gray }}>Departure</div></div>
            <div style={{ fontSize: 12, color: C.gray, marginBottom: 22 }}>{trip.durH}h {trip.durM}m on the road</div>
            <div><div style={{ fontWeight: 800, fontSize: 15 }}>{trip.arrTime} · {trip.drop}</div><div style={{ fontSize: 12, color: C.gray }}>Arrival</div></div>
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>Amenities</div>
          <div style={{ display: 'flex', gap: 14 }}>
            {trip.amenities.length ? trip.amenities.map(a => { const AIcon = AMENITY_ICON[a]; return <span key={a} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: C.charcoal }}><AIcon size={14} color={C.green} /> {a.toUpperCase()}</span>; }) : <span style={{ fontSize: 12.5, color: C.gray }}>Standard seating</span>}
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, marginBottom: 20 }}>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>Cancellation policy</div>
          <div style={{ fontSize: 12.5, color: C.gray, lineHeight: 1.6 }}>Free cancellation up to 6 hours before departure. Partial refund within 6 hours. No refund after departure.</div>
        </div>
        <Btn full size="lg" onClick={() => onChoose(trip)}>Choose Seats</Btn>
      </Card>
    </div>
  );
}

/* ============================== SEATS ============================== */
function SeatMap({ seats, selected, onToggle }) {
  const rows = {};
  seats.forEach(s => { rows[s.row] = rows[s.row] || []; rows[s.row].push(s); });
  const seatColor = (s) => {
    if (selected.includes(s.id)) return C.gold;
    if (s.status === 'booked') return '#E3DECF';
    return '#fff';
  };
  return (
    <div>
      <div style={{ fontSize: 11.5, color: C.gray, fontWeight: 700, marginBottom: 10, textAlign: 'center' }}>— DRIVER —</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, alignItems: 'center' }}>
        {Object.keys(rows).map(r => (
          <div key={r} style={{ display: 'flex', gap: 8 }}>
            {rows[r].map((s, ci) => (
              <React.Fragment key={s.id}>
                {ci === 2 && <div style={{ width: 18 }} />}
                <button onClick={() => s.status !== 'booked' && onToggle(s.id)} disabled={s.status === 'booked'}
                  style={{
                    width: 34, height: 34, borderRadius: 9, border: `1.5px solid ${selected.includes(s.id) ? C.gold : s.status === 'booked' ? '#D8D0BF' : C.green}`,
                    background: seatColor(s), color: selected.includes(s.id) ? C.greenDark : s.status === 'booked' ? C.grayLight : C.green,
                    fontSize: 10.5, fontWeight: 800, cursor: s.status === 'booked' ? 'not-allowed' : 'pointer',
                    transition: 'transform .12s ease', transform: selected.includes(s.id) ? 'scale(1.08)' : 'scale(1)',
                  }}>{s.id}</button>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginTop: 22, flexWrap: 'wrap' }}>
        {[['Available', '#fff', C.green], ['Selected', C.gold, C.gold], ['Booked', '#E3DECF', '#D8D0BF']].map(([l, bg, bd]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.gray }}>
            <div style={{ width: 16, height: 16, borderRadius: 5, background: bg, border: `1.5px solid ${bd}` }} />{l}
          </div>
        ))}
      </div>
    </div>
  );
}

function SeatsPage({ trip, seats, setSeats, selected, setSelected, need, onContinue, onBack, showToast }) {
  useEffect(() => {
    const t = setTimeout(() => {
      setSeats(prev => {
        const avail = prev.filter(s => s.status === 'available' && !selected.includes(s.id));
        if (!avail.length) return prev;
        const pick = avail[Math.floor(Math.random() * avail.length)];
        showToast(`Seat ${pick.id} was just booked by another traveler.`, 'warn');
        return prev.map(s => s.id === pick.id ? { ...s, status: 'booked' } : s);
      });
    }, 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [trip?.id]);

  const total = trip.price * selected.length;
  const toggle = (id) => {
    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= need) { showToast(`You can select up to ${need} seat${need > 1 ? 's' : ''}.`, 'warn'); return prev; }
      return [...prev, id];
    });
  };
  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: '24px 20px 120px' }}>
      <StepIndicator current={3} />
      <span onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: C.green, cursor: 'pointer', marginBottom: 6 }}><ArrowLeft size={15} /> Back</span>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, margin: '6px 0 18px' }}>Choose your seats</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 22 }} className="tvn-seats-grid">
        <Card style={{ padding: 22 }}><SeatMap seats={seats} selected={selected} onToggle={toggle} /></Card>
        <div className="tvn-desktop-only">
          <Card style={{ padding: 20, position: 'sticky', top: 90 }}>
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>Booking summary</div>
            <div style={{ fontSize: 13, color: C.gray, marginBottom: 4 }}>{trip.operator}</div>
            <div style={{ fontSize: 12.5, color: C.gray, marginBottom: 14 }}>{trip.depTime} → {trip.arrTime}</div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>Seats: <b>{selected.join(', ') || '—'}</b></div>
            <div style={{ fontSize: 13, marginBottom: 14 }}>Passengers needed: <b>{selected.length}/{need}</b></div>
            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 17 }}>
              <span>Total</span><span>{fmtMoney(total)}</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Btn full disabled={selected.length !== need} onClick={() => onContinue(total)}>Continue to Passengers</Btn>
            </div>
          </Card>
        </div>
      </div>
      <div className="tvn-mobile-only" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: `1px solid ${C.border}`, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, zIndex: 90 }}>
        <div><div style={{ fontWeight: 900, fontSize: 16 }}>{fmtMoney(total)}</div><div style={{ fontSize: 11, color: C.gray }}>{selected.length}/{need} seats</div></div>
        <Btn disabled={selected.length !== need} onClick={() => onContinue(total)}>Continue</Btn>
      </div>
    </div>
  );
}

/* ============================== PASSENGERS ============================== */
function PassengersPage({ seats, passengers, setPassengers, onContinue, onBack }) {
  const [errors, setErrors] = useState({});
  const update = (i, field, val) => setPassengers(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: val } : p));
  const validate = () => {
    const errs = {};
    passengers.forEach((p, i) => {
      if (!p.name.trim()) errs[`${i}-name`] = 'Enter a name';
      if (!p.age || +p.age < 1 || +p.age > 110) errs[`${i}-age`] = 'Enter a valid age';
      if (!p.gender) errs[`${i}-gender`] = 'Select gender';
      if (!/^[0-9]{10}$/.test(p.phone)) errs[`${i}-phone`] = '10-digit phone number';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <StepIndicator current={4} />
      <span onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: C.green, cursor: 'pointer', marginBottom: 6 }}><ArrowLeft size={15} /> Back</span>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, margin: '6px 0 4px' }}>Who is travelling?</h2>
      <div style={{ fontSize: 13.5, color: C.gray, marginBottom: 18 }}>Add details for each seat you selected.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {passengers.map((p, i) => (
          <Card key={i} style={{ padding: 18 }}>
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 12 }}>Passenger {i + 1} · Seat {seats[i]}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Full name">
                  <input style={inputStyle} value={p.name} onChange={e => update(i, 'name', e.target.value)} placeholder="e.g. Anjali Menon" />
                  <ErrorText>{errors[`${i}-name`]}</ErrorText>
                </Field>
              </div>
              <Field label="Age">
                <input style={inputStyle} type="number" value={p.age} onChange={e => update(i, 'age', e.target.value)} placeholder="24" />
                <ErrorText>{errors[`${i}-age`]}</ErrorText>
              </Field>
              <Field label="Gender">
                <select style={inputStyle} value={p.gender} onChange={e => update(i, 'gender', e.target.value)}>
                  <option value="">Select</option><option>Female</option><option>Male</option><option>Other</option>
                </select>
                <ErrorText>{errors[`${i}-gender`]}</ErrorText>
              </Field>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Phone number">
                  <input style={inputStyle} value={p.phone} onChange={e => update(i, 'phone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="9876543210" />
                  <ErrorText>{errors[`${i}-phone`]}</ErrorText>
                </Field>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        <Btn full size="lg" onClick={() => validate() && onContinue()}>Continue to Pickup</Btn>
      </div>
    </div>
  );
}

/* ============================== PICKUP ============================== */
function PickupPage({ pickup, setPickup, onContinue, onBack, showToast }) {
  const [groupMode, setGroupMode] = useState(false);
  const [groupName, setGroupName] = useState('');
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <StepIndicator current={5} />
      <span onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: C.green, cursor: 'pointer', marginBottom: 6 }}><ArrowLeft size={15} /> Back</span>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, margin: '6px 0 4px' }}>Where should we pick you up?</h2>
      <div style={{ fontSize: 13.5, color: C.gray, marginBottom: 18 }}>Join other travelers heading home from the same area.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {PICKUP_POINTS.map(pt => (
          <Card key={pt.name} style={{ padding: 16, borderColor: pickup === pt.name ? C.gold : C.border, borderWidth: pickup === pt.name ? 1.5 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MapPin size={17} color={C.green} /></div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14.5 }}>{pt.name}</div>
                  <div style={{ fontSize: 12, color: C.gray }}>{pt.sub} · Pickup {pt.time}</div>
                  <div style={{ fontSize: 11.5, color: C.gold, fontWeight: 700, marginTop: 2 }}>{pt.travelers} travelers</div>
                </div>
              </div>
              {pickup === pt.name ? <Badge tone="green"><Check size={11} style={{ display: 'inline', marginBottom: -1 }} /> Joined</Badge> :
                <Btn size="sm" variant="ghost" onClick={() => { setPickup(pt.name); showToast(`Joined pickup at ${pt.name}.`); }}>Join Pickup</Btn>}
            </div>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        {!groupMode ? (
          <Btn variant="subtle" full icon={UserPlus} onClick={() => setGroupMode(true)}>Create Pickup Group</Btn>
        ) : (
          <Card style={{ padding: 16 }}>
            <Field label="Group name">
              <input style={inputStyle} value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Koramangala Onam Crew" />
            </Field>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <Btn size="sm" onClick={() => { showToast(`Pickup group "${groupName || 'Onam Crew'}" created.`); setGroupMode(false); }}>Create</Btn>
              <Btn size="sm" variant="ghost" onClick={() => setGroupMode(false)}>Cancel</Btn>
            </div>
          </Card>
        )}
      </div>
      <div style={{ marginTop: 22 }}>
        <Btn full size="lg" disabled={!pickup} onClick={onContinue}>Review My Journey</Btn>
      </div>
    </div>
  );
}

/* ============================== SUMMARY ============================== */
function SummaryPage({ booking, onContinue, onEdit }) {
  const base = booking.total;
  const taxes = Math.round(base * 0.05);
  const fee = 49;
  const grand = base + taxes + fee;
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <StepIndicator current={6} />
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, margin: '6px 0 18px' }}>Review your journey</h2>
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ fontWeight: 800, fontSize: 14.5 }}>Journey</div>
          <span onClick={() => onEdit('results')} style={{ fontSize: 12.5, color: C.green, fontWeight: 700, cursor: 'pointer' }}>Edit</span>
        </div>
        <div style={{ fontSize: 13.5, color: C.gray }}>{booking.trip.operator} · {booking.search.from} → {booking.search.to}</div>
        <div style={{ fontSize: 13.5, color: C.gray }}>{booking.search.date} · {booking.trip.depTime} – {booking.trip.arrTime}</div>
      </Card>
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ fontWeight: 800, fontSize: 14.5 }}>Passengers & Seats</div>
          <span onClick={() => onEdit('passengers')} style={{ fontSize: 12.5, color: C.green, fontWeight: 700, cursor: 'pointer' }}>Edit</span>
        </div>
        {booking.passengers.map((p, i) => (
          <div key={i} style={{ fontSize: 13.5, color: C.gray, display: 'flex', justifyContent: 'space-between' }}>
            <span>{p.name || `Passenger ${i + 1}`}</span><span>Seat {booking.selectedSeats[i]}</span>
          </div>
        ))}
      </Card>
      <Card style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ fontWeight: 800, fontSize: 14.5 }}>Pickup</div>
          <span onClick={() => onEdit('pickup')} style={{ fontSize: 12.5, color: C.green, fontWeight: 700, cursor: 'pointer' }}>Edit</span>
        </div>
        <div style={{ fontSize: 13.5, color: C.gray }}>{booking.pickup}</div>
      </Card>
      <Card style={{ padding: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 14.5, marginBottom: 10 }}>Fare</div>
        {[['Base fare', base], ['Taxes', taxes], ['Service fee', fee]].map(([l, v]) => (
          <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: C.gray, marginBottom: 6 }}><span>{l}</span><span>{fmtMoney(v)}</span></div>
        ))}
        <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 8, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 18 }}>
          <span>Total</span><span>{fmtMoney(grand)}</span>
        </div>
      </Card>
      <div style={{ marginTop: 20 }}>
        <Btn full size="lg" onClick={() => onContinue(grand)}>Continue to Payment</Btn>
      </div>
    </div>
  );
}

/* ============================== PAYMENT ============================== */
function PaymentPage({ amount, onSuccess, onBack }) {
  const [method, setMethod] = useState('upi');
  const [state, setState] = useState('idle'); // idle | loading | failed
  const methods = [
    { id: 'upi', label: 'UPI', icon: Smartphone },
    { id: 'card', label: 'Card', icon: CreditCard },
    { id: 'netbanking', label: 'Net Banking', icon: Building2 },
  ];
  const pay = (forceFail = false) => {
    setState('loading');
    setTimeout(() => {
      if (forceFail) { setState('failed'); return; }
      onSuccess();
    }, 1700);
  };
  if (state === 'loading') {
    return (
      <div style={{ maxWidth: 420, margin: '0 auto', padding: '90px 20px', textAlign: 'center' }}>
        <Loader2 size={34} color={C.green} style={{ animation: 'tvn-spin-fast 1s linear infinite' }} />
        <div style={{ fontWeight: 800, fontSize: 16, marginTop: 16 }}>Securing your seats…</div>
        <div style={{ fontSize: 13, color: C.gray, marginTop: 6 }}>Don't close this window.</div>
      </div>
    );
  }
  if (state === 'failed') {
    return (
      <div style={{ maxWidth: 420, margin: '0 auto', padding: '70px 20px', textAlign: 'center' }}>
        <XCircle size={40} color={C.error} />
        <div style={{ fontWeight: 900, fontSize: 18, marginTop: 14 }}>Payment could not be completed.</div>
        <div style={{ fontSize: 13, color: C.gray, marginTop: 6, marginBottom: 22 }}>Your seats are still held for a few minutes.</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Btn onClick={() => pay(false)}>Try Again</Btn>
          <Btn variant="ghost" onClick={() => setState('idle')}>Change Payment Method</Btn>
        </div>
      </div>
    );
  }
  return (
    <div style={{ maxWidth: 460, margin: '0 auto', padding: '24px 20px 60px' }}>
      <StepIndicator current={6} />
      <span onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: C.green, cursor: 'pointer', marginBottom: 6 }}><ArrowLeft size={15} /> Back</span>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, margin: '6px 0 18px' }}>Pay securely</h2>
      <Card style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {methods.map(m => (
            <span key={m.id} onClick={() => setMethod(m.id)} style={{
              flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 10, cursor: 'pointer',
              border: `1.5px solid ${method === m.id ? C.green : C.border}`, background: method === m.id ? C.greenSoft : '#fff',
            }}>
              <m.icon size={17} color={method === m.id ? C.green : C.gray} style={{ marginBottom: 4 }} />
              <div style={{ fontSize: 11.5, fontWeight: 700, color: method === m.id ? C.green : C.charcoal }}>{m.label}</div>
            </span>
          ))}
        </div>
        {method === 'upi' && <Field label="UPI ID"><input style={inputStyle} placeholder="yourname@upi" /></Field>}
        {method === 'card' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Field label="Card number"><input style={inputStyle} placeholder="1234 5678 9012 3456" /></Field>
            <div style={{ display: 'flex', gap: 10 }}>
              <Field label="Expiry"><input style={inputStyle} placeholder="MM/YY" /></Field>
              <Field label="CVV"><input style={inputStyle} placeholder="***" /></Field>
            </div>
          </div>
        )}
        {method === 'netbanking' && (
          <Field label="Bank">
            <select style={inputStyle}><option>SBI</option><option>HDFC Bank</option><option>ICICI Bank</option><option>Federal Bank</option></select>
          </Field>
        )}
      </Card>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: C.gray, marginBottom: 16 }}>
        <ShieldCheck size={15} color={C.green} /> Payments are encrypted and secure.
      </div>
      <Btn full size="lg" onClick={() => pay(false)}>Pay {fmtMoney(amount)}</Btn>
      <div style={{ textAlign: 'center', marginTop: 14 }}>
        <span onClick={() => pay(true)} style={{ fontSize: 11.5, color: C.grayLight, cursor: 'pointer', textDecoration: 'underline' }}>Simulate a failed payment (demo)</span>
      </div>
    </div>
  );
}

/* ============================== CONFIRMATION ============================== */
function ConfirmationPage({ booking, onTicket, onJourney }) {
  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '50px 20px 60px', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Pookalam size={160} spin /></div>
      <h2 style={{ fontFamily: FONT, fontSize: 27, fontWeight: 900, color: C.greenDark, margin: '10px 0 4px' }}>You're going home! 🏡</h2>
      <div style={{ fontSize: 14.5, color: C.gray, marginBottom: 22 }}>Your Onam journey is confirmed.</div>
      <Card style={{ padding: 22, textAlign: 'left' }}>
        {[['Booking ID', booking.id], ['Journey', `${booking.search.from} → ${booking.search.to}`], ['Passengers', booking.passengers.length], ['Seats', booking.selectedSeats.join(', ')], ['Pickup', booking.pickup], ['Amount paid', fmtMoney(booking.grand)]].map(([l, v]) => (
          <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontSize: 13.5, borderBottom: `1px solid ${C.border}` }}>
            <span style={{ color: C.gray }}>{l}</span><span style={{ fontWeight: 700 }}>{v}</span>
          </div>
        ))}
      </Card>
      <div style={{ display: 'flex', gap: 10, marginTop: 22, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn onClick={onJourney}>View My Journey</Btn>
        <Btn variant="ghost" onClick={onTicket}>View Ticket</Btn>
      </div>
    </div>
  );
}

/* ============================== TICKET ============================== */
function TicketPage({ booking, showToast }) {
  const download = () => {
    const lines = [
      'THIRUVONAM — Digital Ticket', `Booking ID: ${booking.id}`, `${booking.search.from} -> ${booking.search.to}`,
      `Date: ${booking.search.date}`, `Departure: ${booking.trip.depTime}  Arrival: ${booking.trip.arrTime}`,
      `Operator: ${booking.trip.operator}`, `Seats: ${booking.selectedSeats.join(', ')}`, `Pickup: ${booking.pickup}`,
      `Passengers: ${booking.passengers.map(p => p.name).join(', ')}`, `Amount paid: ${fmtMoney(booking.grand)}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `THIRUVONAM-${booking.id}.txt`; a.click();
    URL.revokeObjectURL(url);
    showToast('Ticket downloaded.');
  };
  const share = () => {
    if (navigator.share) { navigator.share({ title: 'My THIRUVONAM ticket', text: `Booking ${booking.id}: ${booking.search.from} → ${booking.search.to}` }).catch(() => {}); }
    else { navigator.clipboard?.writeText(`THIRUVONAM booking ${booking.id}: ${booking.search.from} → ${booking.search.to} on ${booking.search.date}`); showToast('Ticket details copied.'); }
  };
  return (
    <div style={{ maxWidth: 440, margin: '0 auto', padding: '30px 20px 60px' }}>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ background: C.green, padding: '20px 22px', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 900, letterSpacing: 0.5 }}>THIRUVONAM</span>
            <TicketIcon size={18} color={C.goldLight} />
          </div>
          <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>Booking ID {booking.id}</div>
        </div>
        <div style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><div style={{ fontWeight: 900, fontSize: 20 }}>{booking.search.from}</div><div style={{ fontSize: 11, color: C.gray }}>{booking.trip.depTime}</div></div>
            <ArrowRight color={C.gold} />
            <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 900, fontSize: 20 }}>{booking.search.to}</div><div style={{ fontSize: 11, color: C.gray }}>{booking.trip.arrTime}</div></div>
          </div>
          <div style={{ fontSize: 12, color: C.gray, textAlign: 'center', margin: '10px 0 16px' }}>{booking.search.date} · {booking.trip.operator}</div>
          <div style={{ borderTop: `1px dashed ${C.border}`, paddingTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
            <div><div style={{ color: C.gray }}>Passenger</div><div style={{ fontWeight: 700 }}>{booking.passengers[0]?.name || '—'}{booking.passengers.length > 1 ? ` +${booking.passengers.length - 1}` : ''}</div></div>
            <div><div style={{ color: C.gray }}>Seats</div><div style={{ fontWeight: 700 }}>{booking.selectedSeats.join(', ')}</div></div>
            <div style={{ gridColumn: '1 / -1' }}><div style={{ color: C.gray }}>Pickup</div><div style={{ fontWeight: 700 }}>{booking.pickup}</div></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
            <div style={{ padding: 8, border: `1px solid ${C.border}`, borderRadius: 10 }}><QrMark seed={booking.id} /></div>
          </div>
        </div>
      </Card>
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <Btn full icon={Share2} variant="ghost" onClick={share}>Share Ticket</Btn>
        <Btn full icon={Download} onClick={download}>Download</Btn>
      </div>
    </div>
  );
}

/* ============================== MY JOURNEY ============================== */
const STATUS_STEPS = ['Booking Confirmed', 'Pickup Confirmed', 'Boarding', 'On The Way', 'Arrived'];
function Countdown({ target }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / 86400000), h = Math.floor((diff / 3600000) % 24), m = Math.floor((diff / 60000) % 60), s = Math.floor((diff / 1000) % 60);
  return (
    <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
      {[[d, 'Days'], [h, 'Hours'], [m, 'Minutes'], [s, 'Seconds']].map(([v, l]) => (
        <div key={l} style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 900, fontSize: 26, color: C.greenDark }}>{pad(v)}</div>
          <div style={{ fontSize: 10.5, color: C.gray, fontWeight: 700 }}>{l}</div>
        </div>
      ))}
    </div>
  );
}
function MyJourney({ booking, statusIdx, setStatusIdx, onTicket, onPickup, onCancel, showToast, go }) {
  if (!booking) {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '90px 20px', textAlign: 'center' }}>
        <Pookalam size={90} opacity={0.5} />
        <div style={{ fontWeight: 900, fontSize: 18, marginTop: 14 }}>No upcoming journeys.</div>
        <div style={{ fontSize: 13.5, color: C.gray, marginTop: 6, marginBottom: 20 }}>Your next journey home starts here.</div>
        <Btn onClick={() => go('landing')}>Plan a Journey</Btn>
      </div>
    );
  }
  const target = new Date(booking.search.date + 'T' + booking.trip.depTime).getTime() || Date.now() + 86400000 * 2;
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, marginBottom: 18 }}>My Journey</h2>
      <Card style={{ padding: 22, marginBottom: 16, textAlign: 'center' }}>
        <div style={{ fontSize: 12.5, color: C.gray, fontWeight: 700, marginBottom: 10 }}>Your journey begins in…</div>
        <Countdown target={target} />
        <div style={{ marginTop: 16, fontSize: 14, fontWeight: 800 }}>{booking.search.from} → {booking.search.to}</div>
        <div style={{ fontSize: 12.5, color: C.gray }}>{booking.search.date} · Seats {booking.selectedSeats.join(', ')}</div>
      </Card>
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Status</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {STATUS_STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: i <= statusIdx ? C.green : '#F0ECE1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {i <= statusIdx && <Check size={11} color="#fff" />}
                </div>
                <div style={{ fontSize: 9.5, color: i <= statusIdx ? C.charcoal : C.gray, marginTop: 5, textAlign: 'center', fontWeight: i === statusIdx ? 800 : 500 }}>{s}</div>
              </div>
              {i < STATUS_STEPS.length - 1 && <div style={{ height: 2, flex: 1, background: i < statusIdx ? C.green : '#F0ECE1', marginBottom: 16 }} />}
            </React.Fragment>
          ))}
        </div>
        {statusIdx < STATUS_STEPS.length - 1 && (
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <Btn size="sm" variant="ghost" icon={RefreshCw} onClick={() => { setStatusIdx(i => Math.min(STATUS_STEPS.length - 1, i + 1)); showToast(`Status updated: ${STATUS_STEPS[statusIdx + 1]}`); }}>Simulate next update</Btn>
          </div>
        )}
      </Card>
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 12 }}>Journey timeline</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: C.gray, textAlign: 'center' }}>
          {['Home', 'Pickup', 'Travel', 'Destination', 'Home'].map((s, i) => (
            <React.Fragment key={i}>
              <div>{s}</div>{i < 4 && <ArrowRight size={13} />}
            </React.Fragment>
          ))}
        </div>
      </Card>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Btn variant="ghost" onClick={onTicket}>View Ticket</Btn>
        <Btn variant="ghost" onClick={onPickup}>Change Pickup</Btn>
        <Btn variant="ghost" icon={UserPlus} onClick={() => showToast('Companion request sent.')}>Add Companion</Btn>
        <Btn variant="ghost" icon={Share2} onClick={() => showToast('Trip link copied.')}>Share Trip</Btn>
        <div style={{ gridColumn: '1 / -1' }}><Btn full variant="danger" icon={Trash2} onClick={onCancel}>Cancel Booking</Btn></div>
      </div>
    </div>
  );
}

/* ============================== TRAVEL GROUPS ============================== */
function GroupsPage({ groups, setGroups, showToast }) {
  const [name, setName] = useState('');
  const create = () => {
    if (!name.trim()) return;
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    setGroups(prev => [{ id: Date.now(), name, code, members: [{ name: 'You', status: 'Confirmed' }] }, ...prev]);
    setName('');
    showToast('Travel group created.');
  };
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '24px 20px 60px' }}>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, marginBottom: 4 }}>Who are you travelling with?</h2>
      <div style={{ fontSize: 13.5, color: C.gray, marginBottom: 18 }}>Create a group and invite family and friends along.</div>
      <Card style={{ padding: 18, marginBottom: 20 }}>
        <Field label="Group name">
          <div style={{ display: 'flex', gap: 8 }}>
            <input style={inputStyle} placeholder="e.g. College Friends — Onam 2026" value={name} onChange={e => setName(e.target.value)} />
            <Btn icon={Plus} onClick={create}>Create</Btn>
          </div>
        </Field>
      </Card>
      {groups.length === 0 && (
        <Card style={{ padding: 30, textAlign: 'center' }}>
          <div style={{ fontWeight: 800, marginBottom: 6 }}>No travel groups yet</div>
          <div style={{ fontSize: 13, color: C.gray }}>Start one above to travel home together.</div>
        </Card>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {groups.map(g => (
          <Card key={g.id} style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{g.name}</div>
              <Badge tone="gold">{g.code}</Badge>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
              {g.members.map((m, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.greenSoft, borderRadius: 999, padding: '5px 11px 5px 5px' }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{m.name[0]}</div>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>{m.name}</span>
                  <Badge tone={m.status === 'Confirmed' ? 'green' : 'gray'}>{m.status}</Badge>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <Btn size="sm" variant="ghost" icon={Copy} onClick={() => { navigator.clipboard?.writeText(`https://thiruvonam.app/join/${g.code}`); showToast('Invite link copied.'); }}>Copy invite link</Btn>
              <Btn size="sm" variant="subtle" onClick={() => {
                const names = ['Arjun', 'Anu', 'Devika', 'Rahul', 'Meera'];
                const n = names[Math.floor(Math.random() * names.length)];
                setGroups(prev => prev.map(x => x.id === g.id ? { ...x, members: [...x.members, { name: n, status: 'Pending' }] } : x));
                showToast(`Invited ${n} to the group.`);
              }}>Invite Friends</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============================== PROFILE ============================== */
function ProfilePage({ profile, setProfile, travelers, setTravelers, past }) {
  const [tab, setTab] = useState('info');
  const tabs = [['info', 'Personal'], ['travelers', 'Saved Travelers'], ['trips', 'Past Trips'], ['settings', 'Settings']];
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark, marginBottom: 16 }}>Profile</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {tabs.map(([id, l]) => (
          <span key={id} onClick={() => setTab(id)} style={{ padding: '7px 14px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', background: tab === id ? C.green : '#F0ECE1', color: tab === id ? '#fff' : C.charcoal }}>{l}</span>
        ))}
      </div>
      {tab === 'info' && (
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Field label="Name"><input style={inputStyle} value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></Field>
            <Field label="Email"><input style={inputStyle} value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} /></Field>
            <Field label="Phone"><input style={inputStyle} value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} /></Field>
          </div>
        </Card>
      )}
      {tab === 'travelers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {travelers.length === 0 && <Card style={{ padding: 24, textAlign: 'center', fontSize: 13, color: C.gray }}>No saved travelers yet — they'll appear here after your first booking.</Card>}
          {travelers.map((t, i) => (
            <Card key={i} style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{t.name}</div><div style={{ fontSize: 11.5, color: C.gray }}>{t.age} · {t.gender}</div></div>
              <span onClick={() => setTravelers(prev => prev.filter((_, idx) => idx !== i))} style={{ cursor: 'pointer' }}><Trash2 size={15} color={C.error} /></span>
            </Card>
          ))}
        </div>
      )}
      {tab === 'trips' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {past.length === 0 && <Card style={{ padding: 24, textAlign: 'center', fontSize: 13, color: C.gray }}>No past journeys yet.</Card>}
          {past.map((b, i) => (
            <Card key={i} style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{b.search.from} → {b.search.to}</div><div style={{ fontSize: 11.5, color: C.gray }}>{b.search.date} · {b.trip.operator}</div></div>
              <Badge tone="green">Completed</Badge>
            </Card>
          ))}
        </div>
      )}
      {tab === 'settings' && (
        <Card style={{ padding: 20, fontSize: 13.5, color: C.gray }}>Notification and privacy settings live here.</Card>
      )}
    </div>
  );
}

/* ============================== ADMIN ============================== */
function AdminPage({ allBookings }) {
  const revenue = allBookings.reduce((s, b) => s + b.grand, 0) + 184500;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const seedCounts = [12, 18, 15, 22, 30, 41, 26];
  const maxC = Math.max(...seedCounts, allBookings.length + 5);
  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: '24px 20px 60px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
        <LayoutDashboard size={20} color={C.green} />
        <h2 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: C.greenDark }}>Admin Dashboard</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14, marginBottom: 22 }}>
        {[['Total bookings', 312 + allBookings.length], ['Revenue', fmtMoney(revenue)], ['Active trips', 48], ['Occupancy', '78%']].map(([l, v]) => (
          <Card key={l} style={{ padding: 18 }}>
            <div style={{ fontSize: 11.5, color: C.gray, fontWeight: 700, marginBottom: 6 }}>{l}</div>
            <div style={{ fontWeight: 900, fontSize: 22, color: C.greenDark }}>{v}</div>
          </Card>
        ))}
      </div>
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Bookings over the last 7 days</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 120 }}>
          {seedCounts.map((c, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ height: (c / maxC) * 100, background: i === 5 ? C.gold : C.green, borderRadius: '6px 6px 0 0' }} />
              <div style={{ fontSize: 10.5, color: C.gray, marginTop: 6 }}>{days[i]}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', fontWeight: 800, fontSize: 14, borderBottom: `1px solid ${C.border}` }}>Recent bookings</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
            <thead><tr style={{ background: C.ivory }}>{['Booking ID', 'User', 'Route', 'Date', 'Seats', 'Amount', 'Status'].map(h => <th key={h} style={{ textAlign: 'left', padding: '9px 14px', color: C.gray, fontWeight: 700 }}>{h}</th>)}</tr></thead>
            <tbody>
              {[...allBookings.map(b => ({ id: b.id, user: b.passengers[0]?.name || 'Guest', route: `${b.search.from} → ${b.search.to}`, date: b.search.date, seats: b.selectedSeats.length, amount: b.grand, status: 'Confirmed' })),
                { id: 'TVN-88213', user: 'Devika Nair', route: 'Bengaluru → Kochi', date: '2026-08-27', seats: 2, amount: 3120, status: 'Confirmed' },
                { id: 'TVN-88190', user: 'Rahul Menon', route: 'Chennai → Thrissur', date: '2026-08-26', seats: 1, amount: 940, status: 'Boarding' },
                { id: 'TVN-88104', user: 'Sneha Pillai', route: 'Mumbai → Kochi', date: '2026-08-25', seats: 3, amount: 5460, status: 'Arrived' },
              ].map((r, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${C.border}` }}>
                  {[r.id, r.user, r.route, r.date, r.seats, fmtMoney(r.amount), r.status].map((v, j) => <td key={j} style={{ padding: '10px 14px', color: C.charcoal }}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ============================== APP ============================== */
export default function App() {
  const [view, setView] = useState('landing');
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, showToast] = useToast();

  const [search, setSearch] = useState({ from: '', to: '', date: '', passengers: 1, mode: 'all' });
  const [searchErrors, setSearchErrors] = useState({});
  const [searchLoading, setSearchLoading] = useState(false);
  const [trips, setTrips] = useState([]);
  const [filters, setFilters] = useState({ mode: 'all', ac: false, maxPrice: 2000 });

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatSubtotal, setSeatSubtotal] = useState(0);
  const [passengers, setPassengers] = useState([]);
  const [pickup, setPickup] = useState(null);

  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [pastBookings, setPastBookings] = useState([]);
  const [statusIdx, setStatusIdx] = useState(0);
  const [groups, setGroups] = useState([]);
  const [profile, setProfile] = useState({ name: 'Aparna Krishnan', email: 'aparna@example.com', phone: '9876500000' });
  const [savedTravelers, setSavedTravelers] = useState([]);

  const go = (v) => { setView(v); setNotifOpen(false); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const runSearch = () => {
    const errs = {};
    if (!search.from.trim()) errs.from = 'Where are you travelling from?';
    if (!search.to.trim()) errs.to = 'Where are you travelling to?';
    else if (search.from.trim().toLowerCase() === search.to.trim().toLowerCase()) errs.to = 'Choose a different destination.';
    if (!search.date) errs.date = 'Choose a future travel date.';
    else if (new Date(search.date) < new Date(new Date().toDateString())) errs.date = 'Choose a future travel date.';
    setSearchErrors(errs);
    if (Object.keys(errs).length) return;
    setSearchLoading(true);
    setTimeout(() => {
      const t = generateTrips(search.from.trim(), search.to.trim(), search.date).filter(t => search.mode === 'all' || t.mode === search.mode);
      setTrips(t);
      setFilters({ mode: 'all', ac: false, maxPrice: 2000 });
      setSearchLoading(false);
      go('results');
    }, 900);
  };

  const chooseTrip = (trip) => {
    setSelectedTrip(trip);
    setSeats(seatLayout(trip.id));
    setSelectedSeats([]);
    go('seats');
  };

  const continueFromSeats = (total) => {
    setSeatSubtotal(total);
    setPassengers(selectedSeats.map(() => ({ name: '', age: '', gender: '', phone: '' })));
    go('passengers');
  };

  const continueFromPickupToSummary = () => go('summary');

  const proceedToPayment = (grand) => go('payment');

  const onPaymentSuccess = () => {
    const base = seatSubtotal, taxes = Math.round(base * 0.05), fee = 49, grand = base + taxes + fee;
    const id = 'TVN' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const booking = { id, search, trip: selectedTrip, selectedSeats, passengers, pickup, total: base, taxes, fee, grand };
    setConfirmedBooking(booking);
    setSavedTravelers(prev => [...prev, ...passengers.filter(p => p.name).map(p => ({ name: p.name, age: p.age, gender: p.gender }))]);
    setStatusIdx(0);
    showToast('Booking confirmed. Seats secured!');
    go('confirmation');
  };

  const cancelBooking = () => {
    if (!confirm('Cancel this booking? This cannot be undone.')) return;
    setPastBookings(prev => confirmedBooking ? [confirmedBooking, ...prev] : prev);
    setConfirmedBooking(null);
    showToast('Booking cancelled.', 'warn');
    go('landing');
  };

  const editFromSummary = (target) => go(target);

  return (
    <div style={{ fontFamily: FONT, background: C.ivory, minHeight: '100vh', color: C.charcoal }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        input:focus, select:focus { border-color: ${C.green} !important; box-shadow: 0 0 0 3px ${C.greenSoft}; }
        button:focus-visible, [tabindex]:focus-visible, a:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 2px; }
        @keyframes tvn-spin { from { transform: rotate(0deg);} to { transform: rotate(360deg);} }
        @keyframes tvn-spin-fast { from { transform: rotate(0deg);} to { transform: rotate(360deg);} }
        @keyframes tvn-toast-in { from { opacity:0; transform: translate(-50%,10px);} to { opacity:1; transform: translate(-50%,0);} }
        .tvn-mobile-only { display: none; }
        @media (max-width: 760px) {
          .tvn-desktop-nav, .tvn-desktop-only { display: none !important; }
          .tvn-mobile-only { display: flex !important; }
          .tvn-results-grid, .tvn-seats-grid { grid-template-columns: 1fr !important; }
        }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
      `}</style>

      <Navbar view={view} go={go} notifOpen={notifOpen} setNotifOpen={setNotifOpen} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      {view === 'landing' && <Landing search={search} setSearch={setSearch} onSearch={runSearch} loading={searchLoading} errors={searchErrors} />}
      {view === 'results' && <Results search={search} trips={trips} onChoose={chooseTrip} onDetails={(t) => { setSelectedTrip(t); go('tripdetails'); }} filters={filters} setFilters={setFilters} />}
      {view === 'tripdetails' && <TripDetails trip={selectedTrip} onBack={() => go('results')} onChoose={chooseTrip} />}
      {view === 'seats' && selectedTrip && (
        <SeatsPage trip={selectedTrip} seats={seats} setSeats={setSeats} selected={selectedSeats} setSelected={setSelectedSeats}
          need={search.passengers} onContinue={continueFromSeats} onBack={() => go('results')} showToast={showToast} />
      )}
      {view === 'passengers' && <PassengersPage seats={selectedSeats} passengers={passengers} setPassengers={setPassengers} onContinue={() => go('pickup')} onBack={() => go('seats')} />}
      {view === 'pickup' && <PickupPage pickup={pickup} setPickup={setPickup} onContinue={continueFromPickupToSummary} onBack={() => go('passengers')} showToast={showToast} />}
      {view === 'summary' && selectedTrip && (
        <SummaryPage booking={{ trip: selectedTrip, search, passengers, selectedSeats, pickup, total: seatSubtotal }} onContinue={proceedToPayment} onEdit={editFromSummary} />
      )}
      {view === 'payment' && <PaymentPage amount={seatSubtotal + Math.round(seatSubtotal * 0.05) + 49} onSuccess={onPaymentSuccess} onBack={() => go('summary')} />}
      {view === 'confirmation' && confirmedBooking && <ConfirmationPage booking={confirmedBooking} onTicket={() => go('ticket')} onJourney={() => go('myjourney')} />}
      {view === 'ticket' && confirmedBooking && <TicketPage booking={confirmedBooking} showToast={showToast} />}
      {view === 'myjourney' && <MyJourney booking={confirmedBooking} statusIdx={statusIdx} setStatusIdx={setStatusIdx} onTicket={() => go('ticket')} onPickup={() => go('pickup')} onCancel={cancelBooking} showToast={showToast} go={go} />}
      {view === 'groups' && <GroupsPage groups={groups} setGroups={setGroups} showToast={showToast} />}
      {view === 'profile' && <ProfilePage profile={profile} setProfile={setProfile} travelers={savedTravelers} setTravelers={setSavedTravelers} past={pastBookings} />}
      {view === 'admin' && <AdminPage allBookings={confirmedBooking ? [confirmedBooking, ...pastBookings] : pastBookings} />}

      <div style={{ textAlign: 'center', padding: '10px 0 0' }}>
        <span onClick={() => go('admin')} style={{ fontSize: 11, color: C.grayLight, cursor: 'pointer' }}>Admin dashboard</span>
      </div>

      <Footer />
      <ToastView toast={toast} />
    </div>
  );
}
// THIRUVONAM — Prisma schema
// Postgres. Run: npx prisma migrate dev --name init

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  USER
  ADMIN
}

enum TransportMode {
  BUS
  TRAIN
}

enum SeatStatus {
  AVAILABLE
  HELD
  BOOKED
}

enum BookingStatus {
  PENDING_PAYMENT
  CONFIRMED
  CANCELLED
  EXPIRED
}

enum JourneyStatus {
  BOOKING_CONFIRMED
  PICKUP_CONFIRMED
  BOARDING
  ON_THE_WAY
  ARRIVED
}

enum PaymentMethod {
  UPI
  CARD
  NETBANKING
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
}

enum GroupMemberStatus {
  CONFIRMED
  PENDING
}

model User {
  id            String   @id @default(cuid())
  name          String
  email         String   @unique
  phone         String?
  passwordHash  String
  role          Role     @default(USER)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  passengers      Passenger[]
  bookings        Booking[]
  travelGroups    TravelGroupMember[]
  ownedGroups     TravelGroup[]        @relation("GroupOwner")
  notifications   Notification[]
  pickupMembers   PickupMember[]

  @@index([email])
}

// A saved traveler profile a user can reuse across bookings
model Passenger {
  id        String   @id @default(cuid())
  userId    String
  name      String
  age       Int
  gender    String
  phone     String
  createdAt DateTime @default(now())

  user              User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  bookingPassengers BookingPassenger[]

  @@index([userId])
}

model Route {
  id        String   @id @default(cuid())
  fromCity  String
  toCity    String
  createdAt DateTime @default(now())

  trips Trip[]

  @@unique([fromCity, toCity])
  @@index([fromCity, toCity])
}

model Bus {
  id           String   @id @default(cuid())
  operatorName String
  busType      String // e.g. "AC Sleeper", "Non-AC Seater"
  totalSeats   Int
  amenities    String[] // e.g. ["ac","charging","wifi"]

  trips Trip[]
}

model Train {
  id           String   @id @default(cuid())
  operatorName String
  trainNumber  String
  totalSeats   Int
  amenities    String[]

  trips Trip[]
}

// A specific scheduled departure — either bus-backed or train-backed
model Trip {
  id            String        @id @default(cuid())
  routeId       String
  mode          TransportMode
  busId         String?
  trainId       String?
  departureAt   DateTime
  arrivalAt     DateTime
  basePrice     Int // in paise or whole rupees, keep consistent
  pickupPoint   String
  dropPoint     String
  rating        Float         @default(4.0)
  createdAt     DateTime      @default(now())

  route    Route          @relation(fields: [routeId], references: [id])
  bus      Bus?           @relation(fields: [busId], references: [id])
  train    Train?         @relation(fields: [trainId], references: [id])
  seats    Seat[]
  bookings Booking[]
  pickups  PickupPoint[]

  @@index([routeId, departureAt])
  @@index([mode])
}

model Seat {
  id        String     @id @default(cuid())
  tripId    String
  seatCode  String // e.g. "12A"
  status    SeatStatus @default(AVAILABLE)
  heldUntil DateTime? // temporary hold expiry during checkout
  heldBy    String? // sessionId or userId holding the seat

  trip              Trip               @relation(fields: [tripId], references: [id], onDelete: Cascade)
  bookingPassengers BookingPassenger[]

  @@unique([tripId, seatCode])
  @@index([tripId, status])
}

model Booking {
  id          String        @id @default(cuid())
  userId      String
  tripId      String
  status      BookingStatus @default(PENDING_PAYMENT)
  journeyStatus JourneyStatus @default(BOOKING_CONFIRMED)
  pickupGroupId String?
  travelGroupId String?
  baseFare    Int
  taxes       Int
  serviceFee  Int
  totalAmount Int
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  user              User               @relation(fields: [userId], references: [id])
  trip              Trip               @relation(fields: [tripId], references: [id])
  pickupGroup       PickupGroup?       @relation(fields: [pickupGroupId], references: [id])
  travelGroup       TravelGroup?       @relation(fields: [travelGroupId], references: [id])
  bookingPassengers BookingPassenger[]
  payment           Payment?

  @@index([userId, status])
  @@index([tripId])
}

// Join table: which seat + which passenger for a given booking
model BookingPassenger {
  id          String @id @default(cuid())
  bookingId   String
  seatId      String
  passengerId String?
  name        String
  age         Int
  gender      String
  phone       String

  booking   Booking    @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  seat      Seat       @relation(fields: [seatId], references: [id])
  passenger Passenger? @relation(fields: [passengerId], references: [id])

  @@unique([bookingId, seatId])
}

model PickupPoint {
  id        String @id @default(cuid())
  tripId    String
  name      String
  subLabel  String
  pickupTime DateTime

  trip          Trip           @relation(fields: [tripId], references: [id], onDelete: Cascade)
  pickupGroups  PickupGroup[]

  @@index([tripId])
}

model PickupGroup {
  id            String   @id @default(cuid())
  pickupPointId String
  name          String?
  createdAt     DateTime @default(now())

  pickupPoint PickupPoint    @relation(fields: [pickupPointId], references: [id])
  members     PickupMember[]
  bookings    Booking[]
}

model PickupMember {
  id            String   @id @default(cuid())
  pickupGroupId String
  userId        String
  joinedAt      DateTime @default(now())

  pickupGroup PickupGroup @relation(fields: [pickupGroupId], references: [id], onDelete: Cascade)
  user        User        @relation(fields: [userId], references: [id])

  @@unique([pickupGroupId, userId])
}

model TravelGroup {
  id         String   @id @default(cuid())
  name       String
  inviteCode String   @unique
  ownerId    String
  createdAt  DateTime @default(now())

  owner    User                 @relation("GroupOwner", fields: [ownerId], references: [id])
  members  TravelGroupMember[]
  bookings Booking[]
}

model TravelGroupMember {
  id            String            @id @default(cuid())
  travelGroupId String
  userId        String
  status        GroupMemberStatus @default(PENDING)
  joinedAt      DateTime          @default(now())

  travelGroup TravelGroup @relation(fields: [travelGroupId], references: [id], onDelete: Cascade)
  user        User        @relation(fields: [userId], references: [id])

  @@unique([travelGroupId, userId])
}

model Payment {
  id        String        @id @default(cuid())
  bookingId String        @unique
  method    PaymentMethod
  status    PaymentStatus @default(PENDING)
  amount    Int
  reference String? // gateway transaction id
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  booking Booking @relation(fields: [bookingId], references: [id], onDelete: Cascade)
}

model Notification {
  id        String   @id @default(cuid())
  userId    String
  message   String
  read      Boolean  @default(false)
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, read])
}
# THIRUVONAM — Backend Architecture Reference

This is the real backend contract to pair with `schema.prisma`. The interactive
demo (`thiruvonam.jsx`) simulates all of this client-side with in-memory state
so it's fully clickable without a server; this document is what to build when
you wire it to an actual Next.js + PostgreSQL + Prisma project.

## Project structure

```
app/
  (marketing)/page.tsx            landing
  search/page.tsx                 results
  trip/[id]/page.tsx              trip details
  book/[tripId]/seats/page.tsx
  book/[tripId]/passengers/page.tsx
  book/[tripId]/pickup/page.tsx
  book/[tripId]/summary/page.tsx
  book/[tripId]/payment/page.tsx
  book/[tripId]/confirmation/page.tsx
  ticket/[bookingId]/page.tsx
  my-journey/page.tsx
  groups/page.tsx
  profile/page.tsx
  admin/page.tsx
  api/                              route handlers, see below
components/
lib/
  db.ts                            prisma client singleton
  auth.ts                          session helpers
  booking.ts                       seat-hold + transaction logic
server/
  actions/                         server actions used by forms
prisma/
  schema.prisma
types/
hooks/
```

## Auth

- `POST /api/auth/register` — { name, email, phone, password } → creates User (bcrypt hash), sets session cookie.
- `POST /api/auth/login` — { email, password } → verifies, sets session cookie.
- `POST /api/auth/logout` — clears session.
- `GET /api/auth/session` — returns current user or null.
- Session: signed, httpOnly cookie holding a session id resolved server-side (e.g. via `iron-session` or a `Session` table). All `/api/*` routes below except search/routes require a valid session; admin routes additionally require `role === ADMIN`.

## Search & catalog

- `GET /api/routes?from=&to=` — matching routes.
- `GET /api/trips?from=&to=&date=&mode=&passengers=` — trips for a route/date, joined with live seat availability counts. This is what powers Results.
- `GET /api/trips/:id` — full trip detail (amenities, cancellation policy, pickup/drop).

## Seats — the core transaction-safety concern

Seat selection must never double-book. Flow:

1. `POST /api/trips/:id/seats/hold` — { seatCodes: string[], sessionId }
   - Inside a single Prisma `$transaction`, re-select the target `Seat` rows with a row lock semantics (Postgres `SELECT ... FOR UPDATE` via `prisma.$queryRaw` or by re-checking `status` inside the transaction before update).
   - Any seat not `AVAILABLE` → abort the whole call, return 409 with the list of unavailable seat codes ("This seat was just booked. Please choose another.").
   - Otherwise set `status = HELD`, `heldBy = sessionId`, `heldUntil = now + 5 minutes`.
2. A background job (cron route `/api/cron/release-holds`, or a `setInterval` in a long-running worker) runs every minute: any `Seat` with `status = HELD` and `heldUntil < now` reverts to `AVAILABLE`. This is the "release temporary seat hold after timeout" requirement.
3. `POST /api/bookings` (see below) is the only path that turns `HELD` seats into `BOOKED` — and only for the session that holds them.
4. If payment fails, `POST /api/bookings/:id/release` reverts the booking's seats from `HELD`/`BOOKED` back to `AVAILABLE` and marks the booking `CANCELLED`.

## Booking

- `POST /api/bookings` — { tripId, seatCodes, passengers: [{name,age,gender,phone,seatCode}], pickupPointId, travelGroupId? }
  - Requires the seats to currently be `HELD` by this session.
  - In one transaction: create `Booking` (`status = PENDING_PAYMENT`), create `BookingPassenger` rows, leave seats `HELD` (they become `BOOKED` only on payment success).
  - Returns `{ bookingId, baseFare, taxes, serviceFee, totalAmount }`.
- `GET /api/bookings/:id` — full booking detail (for summary/confirmation/ticket/my-journey).
- `PATCH /api/bookings/:id/status` — admin/internal only, advances `journeyStatus` (`BOOKING_CONFIRMED → PICKUP_CONFIRMED → BOARDING → ON_THE_WAY → ARRIVED`).
- `DELETE /api/bookings/:id` — cancel; releases seats, sets `status = CANCELLED`, writes a `Notification`.

## Payment (mock gateway for the demo; swap for Razorpay/Stripe in production)

- `POST /api/bookings/:id/payment` — { method: 'UPI'|'CARD'|'NETBANKING' }
  - Creates a `Payment` row (`status = PENDING`).
  - Calls the gateway; on success in a transaction: `Payment.status = SUCCESS`, `Booking.status = CONFIRMED`, all held `Seat`s → `BOOKED`, write a `Notification` ("Your seat 14A is confirmed.").
  - On failure: `Payment.status = FAILED`, booking stays `PENDING_PAYMENT`, seats remain `HELD` until their hold expires (so "Try Again" can reuse them without re-selecting).

## Passengers (saved travelers)

- `GET /api/passengers` — the current user's saved travelers.
- `POST /api/passengers` — add one.
- `PATCH /api/passengers/:id` / `DELETE /api/passengers/:id`.

## Pickup

- `GET /api/trips/:id/pickup-points` — points with live traveler counts (`count(PickupMember)` per `PickupGroup` at that point).
- `POST /api/pickup-groups` — { pickupPointId, name? } → creates a group, adds creator as member.
- `POST /api/pickup-groups/:id/join` — adds current user as `PickupMember`.

## Travel groups

- `POST /api/travel-groups` — { name } → creates group + unique `inviteCode`, owner auto-joins as `CONFIRMED`.
- `POST /api/travel-groups/join` — { inviteCode } → adds member as `PENDING` (or `CONFIRMED` if auto-approve).
- `GET /api/travel-groups/:id` — members, statuses, linked bookings.

## Notifications

- `GET /api/notifications` — current user's, newest first.
- `PATCH /api/notifications/:id/read`.

## Profile

- `GET /api/profile` / `PATCH /api/profile`.
- `GET /api/bookings?scope=upcoming|past` — for My Journey / Past Trips.

## Admin

- `GET /api/admin/overview` — total bookings, revenue, active trips, occupancy (aggregate queries).
- `GET /api/admin/bookings` — paginated table.
- `GET /api/admin/analytics?range=7d` — bookings/day, revenue/day, bus vs train split, popular routes.
- All `/api/admin/*` routes check `session.user.role === 'ADMIN'` server-side before querying — never trust a client-sent role.

## Validation & security

- Validate every request body server-side with a schema library (e.g. Zod) before touching Prisma — never trust client-supplied totals or seat status.
- Hash passwords with bcrypt/argon2; never store or log plaintext.
- Wrap seat-hold + booking + payment-confirmation each in a Prisma `$transaction` so partial writes can't leave seats in an inconsistent state.
- Rate-limit `/api/auth/*` and `/api/bookings` to blunt abuse.
- Keep `DATABASE_URL`, session secret, and payment gateway keys in environment variables only, never committed.

## Deployment sketch

- App: Vercel (Next.js) or any Node host.
- DB: managed Postgres (Neon, Supabase, RDS).
- Run `prisma migrate deploy` on release.
- Seed demo data (`prisma/seed.ts`) with the routes/operators/prices listed in the product brief, plus the two demo accounts (`demo@thiruvonam.app` / `admin@thiruvonam.app`) so judges can log in immediately.
- Background hold-release job: either a Vercel Cron hitting `/api/cron/release-holds` every minute, or a small worker process if self-hosting.

