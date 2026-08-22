/* ============================== ONAM DISTINCTIVE DESIGN TOKENS ============================== */
export const C = {
  // Core Onam Palette
  green: '#064E3B',         // Kerala Deep Green (Primary)
  greenDark: '#022C22',     // Ultra Deep Green
  greenSoft: '#ECFDF5',     // Soft Mint Green Tint
  greenLight: '#047857',    // Deep Emerald Green
  emerald: '#059669',       // Emerald Green (Secondary)

  gold: '#D4AF37',          // Kasavu Gold
  goldLight: '#FDE047',     // Bright Kasavu Gold
  goldSoft: '#FEF9C3',      // Soft Kasavu Glow
  goldDark: '#A16207',      // Deep Mustard Gold

  sunYellow: '#FACC15',     // Onam Sun Yellow
  marigold: '#F97316',      // Marigold Orange
  marigoldLight: '#FFEDD5', // Soft Marigold Tint
  pookalamPink: '#EC4899',  // Pookalam Pink
  pookalamPinkSoft: '#FCE7F3', // Soft Pookalam Pink Tint
  flowerRed: '#DC2626',     // Flower Red
  keralaEarth: '#78350F',   // Kerala Earth Wood
  sunset: '#FB923C',        // Warm Sunset Orange

  jasmineWhite: '#FFFDF5',  // Jasmine White
  ivory: '#FFF8E7',         // Warm Ivory (Foundation)
  ivoryWarm: '#FEF3C7',     // Rich Warm Cream
  surface: '#FFFFFF',       // Clean White Surface
  charcoal: '#1F2937',      // Premium Deep Slate Charcoal
  gray: '#6B7280',          // Slate Gray
  grayLight: '#E5E7EB',     // Border Gray
  graySubtle: '#F9FAFB',    // Subtle Gray

  success: '#059669',
  successBg: '#ECFDF5',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  error: '#DC2626',
  errorBg: '#FEE2E2',
  border: '#E5E0D0',
  borderSubtle: '#F3EEDB',
};

export const FONT = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
export const FONT_HEADING = "'Outfit', 'Plus Jakarta Sans', sans-serif";

export const shadow = '0 2px 8px rgba(6, 78, 59, 0.04), 0 1px 3px rgba(0,0,0,0.02)';
export const shadowLg = '0 10px 30px -5px rgba(6, 78, 59, 0.1), 0 4px 12px rgba(212, 175, 55, 0.08)';
export const shadowXl = '0 20px 48px -10px rgba(6, 78, 59, 0.18), 0 8px 24px rgba(212, 175, 55, 0.12)';

/* ============================== FESTIVAL METADATA ============================== */
export const ONAM_DAYS = [
  { label: 'Uthradam (1st Onam)', date: '2026-08-26', desc: 'Pre-Onam evening rush', surge: 'High Demand' },
  { label: 'Thiruvonam (Main Day)', date: '2026-08-27', desc: 'The Grand Homecoming', surge: 'Peak Rush' },
  { label: 'Avittom (3rd Onam)', date: '2026-08-28', desc: 'Family feasts & boat races', surge: 'Moderate' },
  { label: 'Chathayam (4th Onam)', date: '2026-08-29', desc: 'Sree Narayana Guru Jayanti', surge: 'Available' },
];

/* ============================== 6-STEP JOURNEY TIMELINE ============================== */
export const JOURNEY_TIMELINE_STEPS = [
  {
    step: '01',
    emoji: '🏡',
    phase: 'PACK & PREPARE',
    title: 'Home Prep',
    subtitle: 'From workspace to festive spirit',
    desc: 'Kasavu Mundu packed, gifts for family, sweet chips & excited countdown.',
    tag: 'Step 1',
    accentColor: '#059669', // Emerald Green
    accentBg: '#ECFDF5'
  },
  {
    step: '02',
    emoji: '📍',
    phase: 'HUB GATHERING',
    title: 'Boarding Pickup',
    subtitle: 'Silk Board & Majestic Hubs',
    desc: 'Fellow Malayalees gather with festive smiles & hot chai before departure.',
    tag: 'Step 2',
    accentColor: '#D4AF37', // Kasavu Gold
    accentBg: '#FEF9C3'
  },
  {
    step: '03',
    emoji: '🚌',
    phase: 'NIGHT HIGHWAY',
    title: 'Express Journey',
    subtitle: 'Cruising through Palakkad Gap',
    desc: 'AC Volvo sleeper glides past misty Western Ghats under the starlit sky.',
    tag: 'Step 3',
    accentColor: '#F97316', // Marigold Orange
    accentBg: '#FFEDD5'
  },
  {
    step: '04',
    emoji: '🌴',
    phase: 'BORDER CROSS',
    title: 'Entering Kerala',
    subtitle: 'God’s Own Country at Dawn',
    desc: 'Waking up to lush coconut palms, morning rain mist, and fresh filter coffee.',
    tag: 'Step 4',
    accentColor: '#064E3B', // Deep Green
    accentBg: '#ECFDF5'
  },
  {
    step: '05',
    emoji: '🌼',
    phase: 'FESTIVE RITUAL',
    title: 'Pookalam Morning',
    subtitle: 'Floral Courtyard Celebration',
    desc: 'Laying out fresh marigold & jasmine petals while the Nilavilakku burns bright.',
    tag: 'Step 5',
    accentColor: '#EC4899', // Pookalam Pink
    accentBg: '#FCE7F3'
  },
  {
    step: '06',
    emoji: '❤️',
    phase: 'REUNION & FEAST',
    title: 'Home Sweet Home',
    subtitle: 'Grand 26-Dish Onasadya',
    desc: 'Amma’s warm hug, sitting together on mats for the feast with the whole family.',
    tag: 'Arrival',
    accentColor: '#DC2626', // Flower Red
    accentBg: '#FEE2E2'
  }
];

/* ============================== CITIES & ROUTES ============================== */
export const POPULAR_ROUTES = [
  { from: 'Bengaluru', to: 'Kochi', time: '8h 30m', tag: 'Most Booked', price: '₹950', buses: 42, scenic: 'Via Salem - Palakkad Pass' },
  { from: 'Bengaluru', to: 'Thrissur', time: '7h 15m', tag: 'Fastest Route', price: '₹880', buses: 36, scenic: 'Via Coimbatore Bypass' },
  { from: 'Bengaluru', to: 'Kozhikode', time: '6h 45m', tag: 'Ghats Highway', price: '₹820', buses: 28, scenic: 'Via Wayanad Churam' },
  { from: 'Bengaluru', to: 'Thiruvananthapuram', time: '11h 00m', tag: 'Luxury Sleeper', price: '₹1,250', buses: 24, scenic: 'Via Nagercoil / Madurai' },
  { from: 'Chennai', to: 'Kochi', time: '10h 15m', tag: 'Popular', price: '₹990', buses: 19, scenic: 'Via Trichy - Pollachi' },
  { from: 'Chennai', to: 'Thrissur', time: '9h 00m', tag: 'Overnight Express', price: '₹920', buses: 18, scenic: 'Via Erode - Walayar' },
  { from: 'Hyderabad', to: 'Kochi', time: '15h 30m', tag: 'Long Haul Volvos', price: '₹1,650', buses: 14, scenic: 'Via Kurnool - Bangalore' },
  { from: 'Mumbai', to: 'Kochi', time: '22h 00m', tag: 'Special Trains', price: '₹1,850', buses: 12, scenic: 'Scenic Konkan Railway' },
  { from: 'Coimbatore', to: 'Kozhikode', time: '4h 30m', tag: 'Direct Shuttle', price: '₹480', buses: 31, scenic: 'Palakkad Gap Scenic Highway' },
];

export const CITIES = [
  'Bengaluru',
  'Chennai',
  'Hyderabad',
  'Mumbai',
  'Coimbatore',
  'Kochi',
  'Thrissur',
  'Kozhikode',
  'Thiruvananthapuram',
  'Kannur',
  'Kottayam',
  'Palakkad',
  'Alappuzha',
  'Kollam',
  'Malappuram'
];

export const BUS_OPERATORS = [
  { name: 'KSRTC Swift Garuda Premium A/C', type: 'Multi-Axle Volvo Sleeper', rating: 4.8, amenities: ['ac', 'charging', 'wifi', 'blanket', 'water', 'live_tracking'] },
  { name: 'Kallada G4 Travels Gold Class', type: 'Mercedes Multi-Axle Sleeper', rating: 4.5, amenities: ['ac', 'charging', 'wifi', 'blanket', 'live_tracking'] },
  { name: 'Kerala Lines Ultra-Luxury Sleeper', type: 'Scania Metrolink A/C', rating: 4.7, amenities: ['ac', 'charging', 'wifi', 'blanket', 'water', 'reading_light'] },
  { name: 'SRS Travels Crown Executive', type: 'Volvo B11R Multi-Axle', rating: 4.3, amenities: ['ac', 'charging', 'blanket'] },
  { name: 'Parveen Travels Royal Seater', type: 'Semi-Sleeper A/C', rating: 4.4, amenities: ['ac', 'charging', 'live_tracking'] },
  { name: 'Southern Grand Non-A/C Executive', type: 'Push-back Seater', rating: 3.9, amenities: ['charging'] },
];

export const TRAIN_OPERATORS = [
  { name: 'Vande Bharat Express (Special)', trainNo: '20632', type: 'Chair Car / Executive', rating: 4.9, amenities: ['ac', 'charging', 'wifi', 'water', 'meals'] },
  { name: 'Kochuveli Superfast Express', trainNo: '16315', type: '3AC / 2AC / Sleeper', rating: 4.5, amenities: ['charging', 'meals'] },
  { name: 'Venad Special Express', trainNo: '16301', type: 'AC Chair / 2S', rating: 4.3, amenities: ['charging'] },
  { name: 'Trivandrum Rajdhani Express', trainNo: '12432', type: '1AC / 2AC / 3AC', rating: 4.8, amenities: ['ac', 'charging', 'wifi', 'meals', 'blanket'] },
  { name: 'Kanyakumari Island Express', trainNo: '16526', type: '3AC / Sleeper', rating: 4.2, amenities: ['charging'] },
];

export const PICKUP_POINTS = [
  { id: 'p1', name: 'Silk Board', sub: 'Near Silk Board Metro Gate 2', travelers: 38, time: '09:45 PM', mapQuery: 'Silk Board Junction Bengaluru' },
  { id: 'p2', name: 'Majestic', sub: 'KSRTC Inter-State Terminal Gate 4', travelers: 54, time: '09:15 PM', mapQuery: 'Majestic Bus Terminal Bengaluru' },
  { id: 'p3', name: 'Electronic City', sub: 'Elevated Toll Plaza Pillar 114', travelers: 29, time: '10:15 PM', mapQuery: 'Electronic City Toll Gate Bengaluru' },
  { id: 'p4', name: 'Shanthinagar', sub: 'BMTC Double Road Terminal', travelers: 18, time: '09:30 PM', mapQuery: 'Shanthinagar Bus Stand' },
  { id: 'p5', name: 'Marathahalli', sub: 'Opposite Kalamandir Bridge', travelers: 24, time: '08:50 PM', mapQuery: 'Marathahalli Bridge Bengaluru' },
  { id: 'p6', name: 'Madiwala', sub: 'Near Total Mall Police Booth', travelers: 42, time: '09:55 PM', mapQuery: 'Madiwala Bengaluru' },
];

/* ============================== RANDOM / SEED HELPERS ============================== */
export function seededRand(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function pad(n) {
  return n.toString().padStart(2, '0');
}

export function fmtMoney(n) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function generateTrips(from, to, dateStr) {
  const key = `${from}-${to}-${dateStr || '2026-08-26'}`;
  const seed = hashStr(key);
  const trips = [];
  const nBus = 5, nTrain = 3;

  // Generate Bus Trips
  for (let i = 0; i < nBus; i++) {
    const op = BUS_OPERATORS[(seed + i) % BUS_OPERATORS.length];
    const depHour = (18 + i * 2) % 24;
    const depMin = (i * 15) % 60;
    const durMin = 460 + Math.floor(seededRand(seed + i * 7) * 220);
    const price = 750 + Math.floor(seededRand(seed + i * 3) * 950);
    const seatsLeft = 3 + Math.floor(seededRand(seed + i * 11) * 28);
    const pickups = ['Silk Board', 'Majestic Gate 4', 'Electronic City Toll', 'Madiwala'];

    trips.push({
      id: `BUS-${seed.toString(36).toUpperCase()}-${i + 1}`,
      mode: 'bus',
      operator: op.name,
      busType: op.type,
      rating: op.rating,
      amenities: op.amenities,
      depHour,
      depMin,
      durMin,
      price,
      seatsLeft,
      pickup: pickups[i % pickups.length],
      drop: `${to} Central Bus Terminal`,
      cancellation: 'Free cancellation up to 6 hours before departure. 50% refund after.',
      liveTracking: true,
      restStops: 2,
    });
  }

  // Generate Train Trips
  for (let i = 0; i < nTrain; i++) {
    const op = TRAIN_OPERATORS[(seed + i) % TRAIN_OPERATORS.length];
    const depHour = (6 + i * 7) % 24;
    const depMin = (i * 20) % 60;
    const durMin = 520 + Math.floor(seededRand(seed + i * 13) * 280);
    const price = 480 + Math.floor(seededRand(seed + i * 5) * 800);
    const seatsLeft = 1 + Math.floor(seededRand(seed + i * 17) * 19);

    trips.push({
      id: `TRN-${seed.toString(36).toUpperCase()}-${i + 1}`,
      mode: 'train',
      operator: op.name,
      trainNo: op.trainNo,
      busType: op.type,
      rating: op.rating,
      amenities: op.amenities,
      depHour,
      depMin,
      durMin,
      price,
      seatsLeft,
      pickup: `${from} Junction (SBC)`,
      drop: `${to} Central (ERS/TVC)`,
      cancellation: 'IRCTC Standard Cancellation rules apply.',
      liveTracking: true,
      restStops: 12,
    });
  }

  return trips.map(t => {
    const totalDepMin = t.depHour * 60 + t.depMin;
    const totalArrMin = totalDepMin + t.durMin;
    const arrHour = Math.floor(totalArrMin / 60) % 24;
    const arrMin = totalArrMin % 60;
    return {
      ...t,
      depTime: `${pad(t.depHour)}:${pad(t.depMin)}`,
      arrTime: `${pad(arrHour)}:${pad(arrMin)}`,
      durH: Math.floor(t.durMin / 60),
      durM: t.durMin % 60,
    };
  }).sort((a, b) => a.depHour - b.depHour);
}

export function seatLayout(tripId) {
  const seed = hashStr(tripId || 'trip-default');
  const rows = 10;
  const cols = ['A', 'B', 'C', 'D'];
  const seats = [];
  let i = 0;

  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols.length; c++) {
      i++;
      const id = `${r}${cols[c]}`;
      const isSleeper = (r > 6);
      const isWindow = (cols[c] === 'A' || cols[c] === 'D');
      const booked = seededRand(seed + i * 3.1) < 0.32;
      seats.push({
        id,
        row: r,
        col: c,
        colLetter: cols[c],
        type: isSleeper ? 'sleeper' : 'seater',
        isWindow,
        status: booked ? 'booked' : 'available'
      });
    }
  }
  return seats;
}

export const INITIAL_NOTIFICATIONS = [
  { id: 1, text: 'Your Thiruvonam special coach is running on schedule.', time: '10m ago', unread: true },
  { id: 2, text: 'Silk Board pickup point confirmed with 38 fellow travelers.', time: '1h ago', unread: true },
  { id: 3, text: 'Anu Menon and 2 friends joined your Onam Travel Group.', time: '3h ago', unread: true },
  { id: 4, text: 'Seat 14A has been held. Complete checkout within 5 minutes.', time: '5h ago', unread: false },
  { id: 5, text: 'Onam 2026 festive promo ONAMBONANZA applied (₹150 off).', time: '1d ago', unread: false },
];

export const INITIAL_GROUPS = [
  {
    id: 101,
    name: 'Bengaluru Techies Homebound — Onam 2026',
    code: 'ONAM26',
    destination: 'Kochi & Thrissur',
    members: [
      { name: 'You (Organizer)', status: 'Confirmed', role: 'Leader' },
      { name: 'Anu Menon', status: 'Confirmed', role: 'Member' },
      { name: 'Rahul Varma', status: 'Pending', role: 'Member' },
      { name: 'Devika Nair', status: 'Confirmed', role: 'Member' }
    ]
  },
  {
    id: 102,
    name: 'MEC College Alumni Van Express',
    code: 'MEC99',
    destination: 'Kozhikode',
    members: [
      { name: 'You', status: 'Confirmed', role: 'Member' },
      { name: 'Siddharth P', status: 'Confirmed', role: 'Leader' },
      { name: 'Harish K', status: 'Confirmed', role: 'Member' }
    ]
  }
];

export const INITIAL_SAVED_TRAVELERS = [
  { id: 't1', name: 'Aparna Krishnan', age: 26, gender: 'Female', phone: '9876543210' },
  { id: 't2', name: 'Gopika Anilkumar', age: 24, gender: 'Female', phone: '9845012345' },
  { id: 't3', name: 'Vishnu Mohan', age: 29, gender: 'Male', phone: '9741234567' },
];

export const INITIAL_PAST_BOOKINGS = [
  {
    id: 'TVN-92841',
    search: { from: 'Bengaluru', to: 'Kochi', date: '2025-08-30' },
    trip: {
      operator: 'KSRTC Swift Garuda Premium A/C',
      mode: 'bus',
      depTime: '21:00',
      arrTime: '06:30',
      pickup: 'Silk Board',
      drop: 'Vytilla Mobility Hub Kochi'
    },
    selectedSeats: ['12A', '12B'],
    passengers: [{ name: 'Aparna Krishnan' }, { name: 'Gopika Anilkumar' }],
    pickup: 'Silk Board',
    grand: 2840,
    status: 'Completed'
  },
  {
    id: 'TVN-87102',
    search: { from: 'Chennai', to: 'Thrissur', date: '2025-08-28' },
    trip: {
      operator: 'Venad Special Express',
      mode: 'train',
      depTime: '19:30',
      arrTime: '05:45',
      pickup: 'Chennai Central',
      drop: 'Thrissur Railway Station'
    },
    selectedSeats: ['B4-21'],
    passengers: [{ name: 'Aparna Krishnan' }],
    pickup: 'Chennai Central',
    grand: 890,
    status: 'Completed'
  }
];
