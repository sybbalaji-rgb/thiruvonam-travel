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
import { LoginPage } from './components/LoginPage';
import { EmailVerifiedPage } from './components/EmailVerifiedPage';
import { supabase, createBookingInDb, cancelBookingInDb, fetchUserBookings, generateBookingRef, releaseSeatAtomic, getTripUUID } from './lib/supabase';
import { AuthProvider, useAuth } from './context/AuthContext';

/* Toast Notification Hook */
function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = (msg, tone = 'default') => {
    clearTimeout(timer.current);
    setToast({ msg, tone, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3500);
  };

  return [toast, showToast];
}

/* Toast View Component */
function ToastView({ toast }) {
  if (!toast) return null;
  const tones = {
    default: '#164A32',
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
        borderLeft: `5px solid ${tones[toast.tone] || '#164A32'}`,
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
      <div style={{ fontFamily: FONT_HEADING, fontWeight: 900, fontSize: 18, color: '#164A32', letterSpacing: 0.5 }}>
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
          color: C.gray,
          flexWrap: 'wrap'
        }}
      >
        <span onClick={() => go('landing')} style={{ cursor: 'pointer', fontWeight: 600 }}>Home</span>
        <span>·</span>
        <span onClick={() => go('groups')} style={{ cursor: 'pointer', fontWeight: 600 }}>Travel Groups</span>
        <span>·</span>
        <span onClick={() => go('myjourney')} style={{ cursor: 'pointer', fontWeight: 600 }}>My Journey</span>
        <span>·</span>
        <span onClick={() => go('profile')} style={{ cursor: 'pointer', fontWeight: 600 }}>My Profile</span>
      </div>

      <div style={{ fontSize: 11, color: C.gray, marginTop: 18 }}>
        Made with ♥ for the worldwide Malayalee community returning home to God's Own Country.
      </div>
    </footer>
  );
}

function MainApp() {
  const { user, isAuthenticated, isAdmin, loading } = useAuth();

  // Navigation View State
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
  const [pickup, setPickup] = useState('Silk Board Hub');

  // Persistence State
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [pastBookings, setPastBookings] = useState(INITIAL_PAST_BOOKINGS);
  const [statusIdx, setStatusIdx] = useState(0);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    homeTown: user?.homeTown || ''
  });
  const [savedTravelers, setSavedTravelers] = useState(INITIAL_SAVED_TRAVELERS);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFICATIONS);

  // Detect email confirmation redirect & verified parameter from URL
  useEffect(() => {
    const searchParams = window.location.search || '';
    const hash = window.location.hash || '';

    if (searchParams.includes('verified=true')) {
      setView('email-verified');
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } else if (
      hash.includes('access_token') ||
      hash.includes('type=signup') ||
      hash.includes('type=email_change') ||
      searchParams.includes('type=signup')
    ) {
      showToast("Email confirmed! You're now logged in.");
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, document.title, window.location.pathname);
      }
    }
  }, []);

  // Sync profile when auth user updates
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || user.email?.split('@')[0] || 'Traveler',
        email: user.email || '',
        phone: user.phone || '',
        homeTown: user.homeTown || ''
      });

      // Load user's real bookings from Supabase
      if (user.id) {
        fetchUserBookings(user.id).then(bList => {
          if (bList && Array.isArray(bList)) {
            setPastBookings(bList);
          }
        }).catch(() => {});
      }
    }
  }, [user]);

  // Protected Navigation Helper
  const go = (targetView) => {
    if (!isAuthenticated && targetView !== 'login' && targetView !== 'email-verified') {
      setView('login');
      return;
    }

    if (targetView === 'admin' && !isAdmin) {
      showToast('Admin access required.', 'error');
      setView('landing');
      return;
    }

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

  // Payment Success: Persist confirmed booking & upgrade seat locks to booked
  const handlePaymentSuccess = async () => {
    const base = seatSubtotal;
    const taxes = Math.round(base * 0.05);
    const fee = 49;
    const grand = base + taxes + fee;
    const bookingRef = generateBookingRef();

    const newBooking = {
      id: bookingRef,
      booking_reference: bookingRef,
      search,
      trip: selectedTrip,
      selectedSeats,
      passengers,
      pickup,
      total: base,
      taxes,
      fee,
      grand,
      status: 'Confirmed',
      payment_status: 'Paid'
    };

    setConfirmedBooking(newBooking);
    setStatusIdx(0);

    // Save into real Supabase database
    const dbRes = await createBookingInDb({
      bookingRef,
      tripId: selectedTrip?.id,
      userId: user?.id || null,
      totalAmount: grand,
      pickupPoint: pickup,
      customerName: passengers[0]?.name || profile.name,
      customerPhone: passengers[0]?.phone || profile.phone,
      customerEmail: profile.email,
      seatNumbers: selectedSeats,
      passengers: passengers,
      routeFrom: search.from || selectedTrip?.pickup || 'Bengaluru',
      routeTo: search.to || selectedTrip?.drop || 'Kochi',
      travelDate: search.date || '2026-08-26',
      carrierName: selectedTrip?.operator || 'KSRTC Swift Garuda Maharaja AC'
    });

    if (!dbRes.success) {
      console.warn('[Booking] Database record warning:', dbRes.error);
    }

    // Send booking confirmation email via Supabase Edge Function (Resend API)
    try {
      if (supabase && (profile.email || user?.email)) {
        await supabase.functions.invoke('send-booking-email', {
          body: {
            bookingId: bookingRef,
            passengerName: passengers[0]?.name || profile.name || 'Traveler',
            customerEmail: profile.email || user?.email,
            journeyDate: search.date || selectedTrip?.date || '2026-08-26',
            fromLocation: search.from || selectedTrip?.pickup || 'Bengaluru',
            toLocation: search.to || selectedTrip?.drop || 'Kochi',
            departureTime: selectedTrip?.departure || selectedTrip?.depTime || '21:00',
            arrivalTime: selectedTrip?.arrival || selectedTrip?.arrTime || '06:30',
            seatNumbers: selectedSeats,
            passengerCount: selectedSeats.length || passengers.length || 1,
            totalAmount: grand,
            bookingStatus: 'Confirmed'
          }
        });
      }
    } catch (emailErr) {
      console.warn('[Booking] Confirmation email send error:', emailErr);
    }

    try {
      localStorage.setItem('TVN_LAST_BOOKING_CODE', bookingRef);
    } catch (e) {}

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
        text: `Booking ${bookingRef} confirmed: Seats ${selectedSeats.join(', ')} to ${search.to}!`,
        time: 'Just now',
        unread: true
      },
      ...prev
    ]);

    showToast(`Payment successful! Confirmed ${selectedSeats.join(', ')}.`);
    go('confirmation');
  };

  // Cancel Booking in Supabase & local state
  const handleCancelBooking = async () => {
    if (window.confirm('Are you sure you want to cancel this booking? This will release your seats in Supabase.')) {
      if (confirmedBooking) {
        setPastBookings(prev => [
          { ...confirmedBooking, status: 'Cancelled' },
          ...prev
        ]);

        await cancelBookingInDb(
          confirmedBooking.booking_reference || confirmedBooking.id,
          confirmedBooking.trip?.id,
          confirmedBooking.selectedSeats
        );
      }
      setConfirmedBooking(null);
      try {
        localStorage.removeItem('TVN_LAST_BOOKING_CODE');
      } catch (e) {}
      showToast('Booking has been cancelled in database.', 'warn');
      go('landing');
    }
  };

  // 0. AUTH INITIALIZATION LOADING SCREEN
  if (loading) {
    return (
      <div
        style={{
          fontFamily: FONT,
          backgroundColor: C.ivory,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#164A32'
        }}
      >
        <Pookalam size={64} spin speed={25} />
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: '#164A32' }}>
          Loading THIRUVONAM…
        </div>
      </div>
    );
  }

  // 1. NOT AUTHENTICATED -> Render Login Page or Email Verified Page
  if (!isAuthenticated) {
    if (view === 'email-verified') {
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
          <EmailVerifiedPage onContinue={() => go('landing')} />
          <ToastView toast={toast} />
        </div>
      );
    }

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
        <LoginPage
          onLoginSuccess={(u) => {
            if (u?.role === 'admin') {
              setView('admin');
            } else {
              setView('landing');
            }
          }}
          showToast={showToast}
          go={go}
        />
        <ToastView toast={toast} />
      </div>
    );
  }

  // 2. AUTHENTICATED ADMIN -> Render Dedicated Admin Experience
  if (isAdmin) {
    return (
      <div
        style={{
          fontFamily: FONT,
          minHeight: '100vh',
          backgroundColor: '#F8F9FA'
        }}
      >
        <AdminPage
          go={go}
          showToast={showToast}
        />
        <ToastView toast={toast} />
      </div>
    );
  }

  // 3. AUTHENTICATED USER -> Render User Travel Experience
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
      {/* User Navbar */}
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
        showToast={showToast}
      />

      {/* Main User View Router */}
      <main style={{ flex: 1 }}>
        {view === 'email-verified' && (
          <EmailVerifiedPage onContinue={() => go('landing')} />
        )}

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
            go={go}
          />
        )}
      </main>

      {/* Global User Footer */}
      <Footer go={go} />

      {/* Global Toast Alert */}
      <ToastView toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
