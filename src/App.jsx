import React, { useState, useEffect, useRef } from 'react';
import {
  C, FONT, FONT_HEADING, generateTrips, seatLayout,
  INITIAL_NOTIFICATIONS, INITIAL_GROUPS, INITIAL_SAVED_TRAVELERS,
  INITIAL_PAST_BOOKINGS, fmtMoney
} from './data/mockData';
import { Navbar } from './components/Navbar';
import { Pookalam } from './components/Pookalam';
import { Landing } from './components/Landing';
import { Results } from './components/Results';
import { TripDetails } from './components/TripDetails';
import { SeatsPage } from './components/SeatsPage';
import { PassengersPage } from './components/PassengersPage';
import { PickupPage } from './components/PickupPage';
import { SummaryPage } from './components/SummaryPage';
import { PaymentPage } from './components/PaymentPage';
import { ConfirmationPage } from './components/ConfirmationPage';
import { TicketPage } from './components/TicketPage';
import { MyJourney } from './components/MyJourney';
import { GroupsPage } from './components/GroupsPage';
import { ProfilePage } from './components/ProfilePage';
import { AdminPage } from './components/AdminPage';
import { saveBookingToDb } from './lib/supabase';

/* Toast Notification Hook */
function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = (msg, tone = 'default') => {
    clearTimeout(timer.current);
    setToast({ msg, tone, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3000);
  };

  return [toast, showToast];
}

/* Toast View Component */
function ToastView({ toast }) {
  if (!toast) return null;
  const tones = {
    default: C.green,
    error: C.error,
    warn: C.warning
  };

  return (
    <div
      key={toast.key}
      className="tvn-toast"
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        background: C.charcoal,
        color: '#ffffff',
        padding: '12px 22px',
        borderRadius: 14,
        fontSize: 13.5,
        fontWeight: 600,
        boxShadow: '0 10px 32px rgba(0,0,0,0.28)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        animation: 'tvn-toast-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        borderLeft: `5px solid ${tones[toast.tone] || C.green}`,
        maxWidth: '92vw'
      }}
    >
      <span>{toast.msg}</span>
    </div>
  );
}

/* Footer Component */
function Footer({ go }) {
  return (
    <footer
      style={{
        borderTop: `1px solid ${C.border}`,
        marginTop: 60,
        padding: '48px 20px 36px',
        textAlign: 'center',
        background: 'linear-gradient(180deg, rgba(251, 246, 236, 0.4) 0%, rgba(246, 237, 211, 0.35) 100%)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
        <Pookalam size={58} spin speed={36} opacity={0.9} />
      </div>
      <div style={{ fontFamily: FONT_HEADING, fontWeight: 900, fontSize: 18, color: C.greenDark, letterSpacing: 0.5 }}>
        THIRUVONAM
      </div>
      <div style={{ fontSize: 13.5, color: C.gray, marginTop: 4 }}>
        Every journey leads back home. Onam 2026.
      </div>

      <div
        style={{
          display: 'flex',
          gap: 18,
          justifyContent: 'center',
          marginTop: 18,
          fontSize: 12.5,
          color: C.gray
        }}
      >
        <span onClick={() => go('landing')} style={{ cursor: 'pointer', fontWeight: 600 }}>Home</span>
        <span>·</span>
        <span onClick={() => go('groups')} style={{ cursor: 'pointer', fontWeight: 600 }}>Travel Groups</span>
        <span>·</span>
        <span onClick={() => go('profile')} style={{ cursor: 'pointer', fontWeight: 600 }}>My Profile</span>
        <span>·</span>
        <span onClick={() => go('admin')} style={{ cursor: 'pointer', fontWeight: 600 }}>Fleet Admin</span>
      </div>

      <div style={{ fontSize: 11, color: C.grayLight, marginTop: 18 }}>
        Made with ♥ for the worldwide Malayalee community returning home to God's Own Country.
      </div>
    </footer>
  );
}

export default function App() {
  const [view, setView] = useState('landing');
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, showToast] = useToast();

  // Search State
  const [search, setSearch] = useState({
    from: 'Bengaluru',
    to: 'Kochi',
    date: '2026-08-26',
    passengers: 1,
    mode: 'all'
  });
  const [searchErrors, setSearchErrors] = useState({});
  const [searchLoading, setSearchLoading] = useState(false);
  const [trips, setTrips] = useState(() => generateTrips('Bengaluru', 'Kochi', '2026-08-26'));
  const [filters, setFilters] = useState({ mode: 'all', ac: false, maxPrice: 2000 });

  // Booking Flow State
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatSubtotal, setSeatSubtotal] = useState(0);
  const [passengers, setPassengers] = useState([]);
  const [pickup, setPickup] = useState('Silk Board');

  // Persistence State
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [pastBookings, setPastBookings] = useState(INITIAL_PAST_BOOKINGS);
  const [statusIdx, setStatusIdx] = useState(0);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [profile, setProfile] = useState({
    name: 'Aparna Krishnan',
    email: 'aparna.krishnan@example.com',
    phone: '9876543210',
    homeTown: 'Ernakulam, Kerala'
  });
  const [savedTravelers, setSavedTravelers] = useState(INITIAL_SAVED_TRAVELERS);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFICATIONS);
  const [isAdmin, setIsAdmin] = useState(false);

  // Router navigation helper
  const go = (targetView) => {
    setView(targetView);
    setNotifOpen(false);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Search execution
  const runSearch = () => {
    const errs = {};
    if (!search.from || !search.from.trim()) {
      errs.from = 'Where are you departing from?';
    }
    if (!search.to || !search.to.trim()) {
      errs.to = 'Where in Kerala are you headed?';
    } else if (search.from.trim().toLowerCase() === search.to.trim().toLowerCase()) {
      errs.to = 'Departure and destination cannot be identical.';
    }
    if (!search.date) {
      errs.date = 'Please pick a travel date.';
    }

    setSearchErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSearchLoading(true);
    setTimeout(() => {
      const generated = generateTrips(search.from.trim(), search.to.trim(), search.date)
        .filter(t => search.mode === 'all' || t.mode === search.mode);
      setTrips(generated);
      setFilters({ mode: 'all', ac: false, maxPrice: 2000 });
      setSearchLoading(false);
      go('results');
    }, 700);
  };

  // Choose Trip -> Navigate to Seats
  const chooseTrip = (trip) => {
    setSelectedTrip(trip);
    setSeats(seatLayout(trip.id));
    setSelectedSeats([]);
    go('seats');
  };

  // Continue from Seats -> Navigate to Passengers
  const continueFromSeats = (total) => {
    setSeatSubtotal(total);
    setPassengers(
      selectedSeats.map((seatId, idx) => {
        const saved = savedTravelers[idx];
        return {
          name: saved ? saved.name : (idx === 0 ? profile.name : ''),
          age: saved ? saved.age.toString() : (idx === 0 ? '26' : ''),
          gender: saved ? saved.gender : 'Female',
          phone: saved ? saved.phone : (idx === 0 ? profile.phone : '')
        };
      })
    );
    go('passengers');
  };

  // Continue from Passengers -> Navigate to Pickup
  const continueFromPassengers = () => {
    go('pickup');
  };

  // Continue from Pickup -> Navigate to Summary
  const continueFromPickup = () => {
    go('summary');
  };

  // Continue from Summary -> Navigate to Payment
  const proceedToPayment = () => {
    go('payment');
  };

  // Payment Success
  const handlePaymentSuccess = () => {
    const base = seatSubtotal;
    const taxes = Math.round(base * 0.05);
    const fee = 49;
    const grand = base + taxes + fee;
    const bookingId = 'TVN-' + Math.random().toString(36).substring(2, 7).toUpperCase();

    const newBooking = {
      id: bookingId,
      search,
      trip: selectedTrip,
      selectedSeats,
      passengers,
      pickup,
      total: base,
      taxes,
      fee,
      grand,
      status: 'Confirmed'
    };

    setConfirmedBooking(newBooking);
    setStatusIdx(0);

    // Persist confirmed booking & passengers to Supabase
    saveBookingToDb(newBooking).catch(err => console.warn('Supabase booking save error:', err));
    try {
      localStorage.setItem('TVN_LAST_BOOKING_CODE', bookingId);
    } catch (e) {
      // storage quota fallback
    }

    // Save passengers to saved travelers list if new
    passengers.forEach(p => {
      if (p.name && !savedTravelers.some(s => s.name.toLowerCase() === p.name.toLowerCase())) {
        setSavedTravelers(prev => [
          ...prev,
          { id: `t-${Date.now()}-${Math.random()}`, name: p.name, age: parseInt(p.age, 10), gender: p.gender, phone: p.phone }
        ]);
      }
    });

    // Add confirmed notification
    setNotifs(prev => [
      {
        id: Date.now(),
        text: `Booking ${bookingId} confirmed: Seats ${selectedSeats.join(', ')} to ${search.to}!`,
        time: 'Just now',
        unread: true
      },
      ...prev
    ]);

    showToast('Payment successful! Seats confirmed.');
    go('confirmation');
  };

  // Cancel Booking
  const handleCancelBooking = () => {
    if (window.confirm('Are you sure you want to cancel this booking? This will release your held seats.')) {
      if (confirmedBooking) {
        setPastBookings(prev => [
          { ...confirmedBooking, status: 'Cancelled' },
          ...prev
        ]);
      }
      setConfirmedBooking(null);
      try {
        localStorage.removeItem('TVN_LAST_BOOKING_CODE');
      } catch (e) {}
      showToast('Booking has been cancelled.', 'warn');
      go('landing');
    }
  };


  return (
    <div
      style={{
        fontFamily: FONT,
        backgroundColor: C.ivory,
        minHeight: '100vh',
        color: C.charcoal,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top Sticky Navbar */}
      <Navbar
        view={view}
        go={go}
        notifs={notifs}
        setNotifs={setNotifs}
        notifOpen={notifOpen}
        setNotifOpen={setNotifOpen}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        hasActiveBooking={!!confirmedBooking}
        currentUser={profile}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
      />

      {/* Main View Router */}
      <main style={{ flex: 1 }}>
        {view === 'landing' && (
          <Landing
            search={search}
            setSearch={setSearch}
            onSearch={runSearch}
            loading={searchLoading}
            errors={searchErrors}
            go={go}
          />
        )}

        {view === 'results' && (
          <Results
            search={search}
            trips={trips}
            onChoose={chooseTrip}
            onDetails={(t) => {
              setSelectedTrip(t);
              go('tripdetails');
            }}
            filters={filters}
            setFilters={setFilters}
            onEditSearch={() => go('landing')}
          />
        )}

        {view === 'tripdetails' && (
          <TripDetails
            trip={selectedTrip}
            onBack={() => go('results')}
            onChoose={chooseTrip}
          />
        )}

        {view === 'seats' && selectedTrip && (
          <SeatsPage
            trip={selectedTrip}
            seats={seats}
            setSeats={setSeats}
            selected={selectedSeats}
            setSelected={setSelectedSeats}
            need={search.passengers}
            onContinue={continueFromSeats}
            onBack={() => go('results')}
            showToast={showToast}
          />
        )}

        {view === 'passengers' && (
          <PassengersPage
            seats={selectedSeats}
            passengers={passengers}
            setPassengers={setPassengers}
            savedTravelers={savedTravelers}
            onContinue={continueFromPassengers}
            onBack={() => go('seats')}
            showToast={showToast}
          />
        )}

        {view === 'pickup' && (
          <PickupPage
            pickup={pickup}
            setPickup={setPickup}
            onContinue={continueFromPickup}
            onBack={() => go('passengers')}
            showToast={showToast}
          />
        )}

        {view === 'summary' && selectedTrip && (
          <SummaryPage
            booking={{
              trip: selectedTrip,
              search,
              passengers,
              selectedSeats,
              pickup,
              total: seatSubtotal
            }}
            onContinue={proceedToPayment}
            onEdit={(step) => go(step)}
            showToast={showToast}
          />
        )}

        {view === 'payment' && (
          <PaymentPage
            amount={seatSubtotal + Math.round(seatSubtotal * 0.05) + 49}
            onSuccess={handlePaymentSuccess}
            onBack={() => go('summary')}
          />
        )}

        {view === 'confirmation' && confirmedBooking && (
          <ConfirmationPage
            booking={confirmedBooking}
            onTicket={() => go('ticket')}
            onJourney={() => go('myjourney')}
          />
        )}

        {view === 'ticket' && confirmedBooking && (
          <TicketPage
            booking={confirmedBooking}
            onBack={() => go('myjourney')}
            showToast={showToast}
          />
        )}

        {view === 'myjourney' && (
          <MyJourney
            booking={confirmedBooking}
            statusIdx={statusIdx}
            setStatusIdx={setStatusIdx}
            onTicket={() => go('ticket')}
            onPickup={() => go('pickup')}
            onCancel={handleCancelBooking}
            showToast={showToast}
            go={go}
          />
        )}

        {view === 'groups' && (
          <GroupsPage
            groups={groups}
            setGroups={setGroups}
            showToast={showToast}
          />
        )}

        {view === 'profile' && (
          <ProfilePage
            profile={profile}
            setProfile={setProfile}
            travelers={savedTravelers}
            setTravelers={setSavedTravelers}
            pastBookings={pastBookings}
            showToast={showToast}
          />
        )}

        {view === 'admin' && (
          <AdminPage
            allBookings={confirmedBooking ? [confirmedBooking, ...pastBookings] : pastBookings}
            go={go}
          />
        )}
      </main>

      {/* Global Footer */}
      <Footer go={go} />

      {/* Global Toast Alert */}
      <ToastView toast={toast} />
    </div>
  );
}
