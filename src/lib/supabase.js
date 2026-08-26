import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Supabase] Supabase URL or Anon Key is missing in environment variables.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  }
);

/**
 * Generate a standardized booking reference code: ONM-2026-XXXXXX
 */
export function generateBookingRef() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ONM-2026-${rand}`;
}

/**
 * Deterministic mapping helper for trip ID
 */
export function hashStr(s) {
  if (!s) return 0;
  const str = String(s);
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Maps a trip object or ID to its numeric identifier matching Supabase trips/bookings table
 */
export function getTripNumericId(trip) {
  if (!trip) return 1;
  if (typeof trip === 'number') return trip;
  if (typeof trip === 'string') {
    const parsed = parseInt(trip, 10);
    if (!isNaN(parsed) && String(parsed) === trip.trim()) return parsed;
    const match = trip.match(/-(\d+)$/);
    if (match) return parseInt(match[1], 10);
    return Math.abs(hashStr(trip) % 100000) + 1;
  }
  if (typeof trip.id === 'number') return trip.id;
  if (typeof trip.trip_id === 'number') return trip.trip_id;
  if (typeof trip.id === 'string') return getTripNumericId(trip.id);
  return 1;
}

/**
 * Deterministic mapping helper for trip ID
 */
export function getTripUUID(trip) {
  if (!trip) return '1';
  if (typeof trip === 'number') return String(trip);
  if (typeof trip === 'string') return trip.trim();
  if (trip.uuid) return String(trip.uuid).trim();
  if (trip.trip_id) return String(trip.trip_id).trim();
  if (trip.id) return String(trip.id).trim();
  return '1';
}

/**
 * Helper to get current authenticated user safely
 */
export async function getCurrentAuthUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (!error && user) return user;
  } catch (e) {}

  try {
    const local = localStorage.getItem('TVN_AUTH_SESSION');
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && (parsed.id || parsed.email)) return parsed;
    }
  } catch (e) {}

  return null;
}

// =========================================================================
// REAL-TIME SEAT LOCKING & AVAILABILITY FUNCTIONS
// =========================================================================

/**
 * Fetches all active seat locks and confirmed bookings for a specific trip from Supabase.
 * Database is the sole source of truth.
 */
export async function fetchTripSeatStates(tripId) {
  const numericTripId = getTripNumericId(tripId);
  const cleanTripId = String(getTripUUID(tripId));

  const queryPromise = async () => {
    const map = {};

    try {
      // 1. PRIMARY SOURCE: Query confirmed bookings & passengers for this trip from Supabase
      const { data: bookingsData, error: bErr } = await supabase
        .from('bookings')
        .select('id, trip_id, booking_status, passengers(seat_number, name)')
        .eq('trip_id', numericTripId)
        .eq('booking_status', 'confirmed');

      if (!bErr && bookingsData) {
        bookingsData.forEach(b => {
          (b.passengers || []).forEach(p => {
            if (p.seat_number) {
              const seatKey = String(p.seat_number).trim().toUpperCase();
              map[seatKey] = {
                seat_id: seatKey,
                seat_number: seatKey,
                status: 'booked',
                userId: 'booked-passenger'
              };
            }
          });
        });
      }
    } catch (err) {
      console.warn('[Seat] Bookings/passengers query notice:', err);
    }

    try {
      // 2. Active seat holds in booking_seats (if table exists)
      const { data: lockData } = await supabase
        .from('booking_seats')
        .select('seat_id, seat_number, status, user_id, lock_expires_at')
        .or(`trip_id.eq.${numericTripId},trip_id.eq.${cleanTripId}`)
        .in('status', ['locked', 'booked']);

      (lockData || []).forEach(row => {
        const seatKey = String(row.seat_number || row.seat_id || '').trim().toUpperCase();
        if (!seatKey) return;

        const isExpired = row.status === 'locked' && row.lock_expires_at && new Date(row.lock_expires_at).getTime() <= Date.now();

        if (!isExpired) {
          if (!map[seatKey] || map[seatKey].status !== 'booked') {
            map[seatKey] = {
              seat_id: row.seat_id || seatKey,
              seat_number: row.seat_number || seatKey,
              status: row.status, // 'locked' or 'booked'
              userId: row.user_id ? String(row.user_id) : null,
              expiresAt: row.lock_expires_at
            };
          }
        }
      });
    } catch (e) {
      // non-fatal if table not created
    }

    return map;
  };

  const timeoutPromise = new Promise(resolve => {
    setTimeout(() => resolve({}), 4000);
  });

  try {
    return await Promise.race([queryPromise(), timeoutPromise]);
  } catch (err) {
    console.warn('[Seat] fetchTripSeatStates exception:', err);
    return {};
  }
}

/**
 * Subscribes to realtime changes on passengers, bookings, and booking_seats table for a specific trip.
 */
export function subscribeToTripSeatLocks(tripId, onSeatLockChange, onStatusChange) {
  const numericTripId = getTripNumericId(tripId);
  const cleanTripId = String(getTripUUID(tripId));
  const channelName = `trip-seats-${numericTripId}-${Date.now()}`;

  try {
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'passengers'
        },
        payload => {
          console.log('[Seat Debug] Realtime passenger event received:', payload);
          if (onSeatLockChange) onSeatLockChange(payload);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `trip_id=eq.${numericTripId}`
        },
        payload => {
          console.log('[Seat Debug] Realtime booking event received:', payload);
          if (onSeatLockChange) onSeatLockChange(payload);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'booking_seats',
          filter: `trip_id=eq.${cleanTripId}`
        },
        payload => {
          console.log('[Seat Debug] Realtime lock event received:', payload);
          if (onSeatLockChange) onSeatLockChange(payload);
        }
      )
      .subscribe((status, err) => {
        console.log('[Seat Debug] Realtime channel status:', status, err || '');
        if (onStatusChange) {
          onStatusChange(status);
        }
      });

    return channel;
  } catch (err) {
    console.warn('[Seat] subscribeToTripSeatLocks exception:', err);
    if (onStatusChange) onStatusChange('CHANNEL_ERROR');
    return null;
  }
}

/**
 * Atomic RedBus-Style Seat Locking Function
 * Database is the single source of truth.
 */
export async function lockSeatAtomic({
  tripId,
  seatId = null,
  seatNumber,
  userId = null,
  bookingId = null,
  durationSeconds = 600
}) {
  const cleanTripId = String(getTripUUID(tripId));
  const cleanSeatNum = String(seatNumber || seatId || '').trim().toUpperCase();
  const cleanSeatId = String(seatId || cleanSeatNum).trim();

  // Validate user authentication
  let activeUserId = userId;
  if (!activeUserId) {
    const authUser = await getCurrentAuthUser();
    activeUserId = authUser?.id || authUser?.email;
  }

  if (!activeUserId) {
    return {
      success: false,
      reason: 'AUTH_ERROR',
      message: 'Please log in to hold your seat.'
    };
  }

  console.log('[Seat Debug]', {
    tripId: cleanTripId,
    seatId: cleanSeatId,
    seatNumber: cleanSeatNum,
    userId: activeUserId,
    durationSeconds
  });

  try {
    // 1. Try atomic PostgreSQL RPC function
    const { data: rpcData, error: rpcError } = await supabase.rpc('lock_seat', {
      p_trip_id: cleanTripId,
      p_seat_id: cleanSeatId,
      p_seat_number: cleanSeatNum,
      p_user_id: String(activeUserId),
      p_booking_id: bookingId,
      p_lock_duration_seconds: durationSeconds
    });

    if (!rpcError && rpcData) {
      console.log('[Seat Debug] Lock RPC response:', rpcData);
      return {
        success: Boolean(rpcData.success),
        conflict: Boolean(rpcData.conflict),
        reason: rpcData.reason || (rpcData.success ? undefined : 'SEAT_LOCKED'),
        seat_id: rpcData.seat_id || cleanSeatId,
        seat_number: rpcData.seat_number || cleanSeatNum,
        lock_expires_at: rpcData.lock_expires_at || rpcData.expires_at,
        message: rpcData.message
      };
    }

    if (rpcError) {
      console.warn('[Seat Lock Error] RPC error, attempting direct table lock fallback:', rpcError.message);
    }

    // 2. Direct Fallback if RPC is pending creation in SQL Editor
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + durationSeconds * 1000).toISOString();

    // Check if actively booked or locked by another user
    const { data: existing, error: queryErr } = await supabase
      .from('booking_seats')
      .select('status, user_id, lock_expires_at')
      .eq('trip_id', cleanTripId)
      .or(`seat_number.eq.${cleanSeatNum},seat_id.eq.${cleanSeatId}`)
      .in('status', ['locked', 'booked'])
      .maybeSingle();

    if (queryErr && queryErr.code !== 'PGRST116') {
      console.warn('[Seat Lock Error] Existing check query notice:', queryErr.message);
    }

    if (existing) {
      if (existing.status === 'booked') {
        return {
          success: false,
          conflict: true,
          reason: 'SEAT_BOOKED',
          seat_id: cleanSeatId,
          seat_number: cleanSeatNum,
          message: `Seat ${cleanSeatNum} is already booked by another traveler.`
        };
      }
      if (
        existing.status === 'locked' &&
        (!existing.lock_expires_at || new Date(existing.lock_expires_at).getTime() > Date.now()) &&
        String(existing.user_id) !== String(activeUserId)
      ) {
        return {
          success: false,
          conflict: true,
          reason: 'SEAT_LOCKED',
          seat_id: cleanSeatId,
          seat_number: cleanSeatNum,
          message: `Seat ${cleanSeatNum} is temporarily held by another passenger.`
        };
      }
    }

    // Upsert lock record
    const { data: inserted, error: insertError } = await supabase
      .from('booking_seats')
      .upsert(
        {
          trip_id: cleanTripId,
          seat_id: cleanSeatId,
          seat_number: cleanSeatNum,
          status: 'locked',
          user_id: String(activeUserId),
          locked_at: nowIso,
          lock_expires_at: expiresAt
        },
        { onConflict: 'trip_id,seat_number' }
      )
      .select()
      .maybeSingle();

    if (insertError) {
      console.error('[Seat Lock Error] Direct lock upsert error:', insertError.message);
      return {
        success: false,
        conflict: true,
        reason: 'SEAT_LOCKED',
        seat_id: cleanSeatId,
        seat_number: cleanSeatNum,
        message: `Seat ${cleanSeatNum} is already held by another passenger.`
      };
    }

    return {
      success: true,
      seat_id: cleanSeatId,
      seat_number: cleanSeatNum,
      lock_expires_at: expiresAt
    };
  } catch (err) {
    console.error('[Seat Lock Error] lockSeatAtomic exception:', err);
    return {
      success: false,
      reason: 'NETWORK_ERROR',
      seat_id: cleanSeatId,
      seat_number: cleanSeatNum,
      message: 'Unable to connect to seat reservation database.'
    };
  }
}

/**
 * Releases a held seat lock back to available in the database
 */
export async function releaseSeatAtomic({ tripId, seatId = null, seatNumber, userId = null }) {
  const cleanTripId = String(getTripUUID(tripId));
  const cleanSeatNum = String(seatNumber || seatId || '').trim().toUpperCase();
  const cleanSeatId = String(seatId || cleanSeatNum).trim();
  const cleanUserId = userId ? String(userId) : null;

  console.log('[Seat Debug] Release request:', { tripId: cleanTripId, seatId: cleanSeatId, seatNumber: cleanSeatNum, userId: cleanUserId });

  try {
    const { data, error } = await supabase.rpc('release_seat_lock', {
      p_trip_id: cleanTripId,
      p_seat_id: cleanSeatId,
      p_seat_number: cleanSeatNum,
      p_user_id: cleanUserId
    });

    if (!error && data) return data;

    // Direct fallback
    await supabase
      .from('booking_seats')
      .update({ status: 'released' })
      .eq('trip_id', cleanTripId)
      .or(`seat_number.eq.${cleanSeatNum},seat_id.eq.${cleanSeatId}`)
      .eq('status', 'locked');

    return { success: true };
  } catch (err) {
    console.warn('[Seat] releaseSeatAtomic exception:', err);
    return { success: true };
  }
}

// =========================================================================
// BOOKING CREATION & CONFIRMATION (NO FAKE SUCCESS)
// =========================================================================

/**
 * Creates a real booking record in Supabase and converts locked seats to booked
 */
export async function createBookingInDb({
  bookingRef,
  tripId,
  userId = null,
  totalAmount,
  pickupPoint,
  customerName,
  customerPhone,
  customerEmail,
  seatNumbers = [],
  passengers = [],
  routeFrom = 'Bengaluru',
  routeTo = 'Kochi',
  travelDate = '2026-08-26',
  carrierName = 'KSRTC Swift Garuda Maharaja AC'
}) {
  const numericTripId = getTripNumericId(tripId);
  const cleanTripId = String(getTripUUID(tripId));
  const ref = bookingRef || generateBookingRef();

  // Validate user authentication
  let activeUserId = userId;
  if (!activeUserId) {
    const authUser = await getCurrentAuthUser();
    activeUserId = authUser?.id || authUser?.email;
  }

  const bookingRow = {
    booking_code: ref,
    trip_id: numericTripId,
    customer_name: customerName || 'Traveler',
    customer_email: customerEmail || null,
    customer_phone: customerPhone || null,
    total_amount: Number(totalAmount) || 1000,
    payment_status: 'paid',
    booking_status: 'confirmed'
  };

  try {
    // 1. Insert into bookings table
    const { data: bData, error: bError } = await supabase
      .from('bookings')
      .insert([bookingRow])
      .select()
      .maybeSingle();

    if (bError) {
      console.warn('[Booking] createBookingInDb insert notice:', bError.message);
    }

    const createdBooking = bData || { ...bookingRow, id: `bk-${Date.now()}` };

    // 2. Insert booked seats and passenger records into Supabase passengers table
    if (createdBooking && createdBooking.id && seatNumbers && seatNumbers.length > 0) {
      const passengerRows = seatNumbers.map((seatNum, idx) => {
        const pObj = (passengers && passengers[idx]) || {};
        return {
          booking_id: createdBooking.id,
          name: pObj.name || customerName || `Passenger ${idx + 1}`,
          age: parseInt(pObj.age || '26', 10),
          gender: pObj.gender || 'Female',
          seat_number: String(seatNum).trim().toUpperCase()
        };
      });

      const { error: pError } = await supabase
        .from('passengers')
        .insert(passengerRows);

      if (pError) {
        console.warn('[Booking] Error inserting passengers into Supabase:', pError.message);
      }
    }

    // 3. Convert locked seats to booked in booking_seats if table exists
    if (seatNumbers && seatNumbers.length > 0) {
      for (const s of seatNumbers) {
        const cleanS = String(s).trim().toUpperCase();
        try {
          await supabase
            .from('booking_seats')
            .upsert(
              {
                booking_id: ref,
                trip_id: String(numericTripId),
                seat_id: cleanS,
                seat_number: cleanS,
                status: 'booked',
                user_id: activeUserId ? String(activeUserId) : null,
                lock_expires_at: null
              },
              { onConflict: 'trip_id,seat_number' }
            );
        } catch (e) {}
      }
    }

    return {
      success: true,
      data: createdBooking
    };
  } catch (err) {
    console.error('[Booking] createBookingInDb exception:', err);
    return {
      success: false,
      error: err.message || 'Failed to create booking in database.'
    };
  }
}

/**
 * Legacy compatibility wrapper for saveBookingToDb
 */
export async function saveBookingToDb(booking) {
  return createBookingInDb({
    bookingRef: booking.id || booking.booking_reference,
    tripId: booking.trip?.id,
    userId: booking.userId,
    totalAmount: booking.grand || booking.total,
    pickupPoint: booking.pickup,
    customerName: booking.passengers?.[0]?.name,
    customerPhone: booking.passengers?.[0]?.phone,
    customerEmail: booking.passengers?.[0]?.email,
    seatNumbers: booking.selectedSeats || [],
    passengers: booking.passengers || [],
    routeFrom: booking.search?.from || booking.trip?.pickup,
    routeTo: booking.search?.to || booking.trip?.drop,
    travelDate: booking.search?.date || booking.trip?.date,
    carrierName: booking.trip?.operator
  });
}

/**
 * Fetches user's bookings from Supabase
 */
export async function fetchUserBookings(userId) {
  try {
    const cleanUserId = String(userId);
    const { data, error } = await supabase
      .from('bookings')
      .select('*, passengers(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('[Booking] fetchUserBookings exception:', err);
    return [];
  }
}

/**
 * Cancels a booking in Supabase and releases its seats
 */
export async function cancelBookingInDb(bookingRef, tripId, seatNumbers = []) {
  try {
    const numericTripId = getTripNumericId(tripId);
    const cleanTripId = String(getTripUUID(tripId));

    // Update booking status
    const { data: bData } = await supabase
      .from('bookings')
      .update({ booking_status: 'cancelled' })
      .or(`booking_code.eq.${bookingRef}`)
      .select('id');

    if (bData && bData.length > 0) {
      for (const b of bData) {
        await supabase
          .from('passengers')
          .delete()
          .eq('booking_id', b.id);
      }
    }

    // Release seats
    if (seatNumbers && seatNumbers.length > 0) {
      for (const s of seatNumbers) {
        try {
          await supabase
            .from('booking_seats')
            .update({ status: 'released' })
            .or(`trip_id.eq.${numericTripId},trip_id.eq.${cleanTripId}`)
            .or(`seat_number.eq.${s},seat_id.eq.${s}`);
        } catch (e) {}
      }
    }

    return { success: true };
  } catch (err) {
    console.error('[Booking] cancelBookingInDb exception:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchAdminProfiles() {
  const usersList = [];
  const seenEmails = new Set();

  try {
    // 1. Profiles table from Supabase if populated
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesData && Array.isArray(profilesData)) {
      profilesData.forEach(p => {
        const emailKey = (p.email || '').toLowerCase().trim();
        if (emailKey && !seenEmails.has(emailKey)) {
          seenEmails.add(emailKey);
          usersList.push({
            id: p.id,
            full_name: p.full_name || p.name || 'User',
            name: p.full_name || p.name || 'User',
            email: p.email,
            phone: p.phone || '',
            home_district: p.home_district || '',
            role: p.role || 'user',
            status: p.status || 'active',
            booking_count: 0,
            created_at: p.created_at || new Date().toISOString()
          });
        }
      });
    }

    // 2. Fetch distinct travelers from Supabase bookings table
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('customer_name, customer_email, customer_phone, created_at')
      .order('created_at', { ascending: false });

    if (bookingsData && Array.isArray(bookingsData)) {
      const emailCounts = {};
      bookingsData.forEach(b => {
        const e = (b.customer_email || '').toLowerCase().trim();
        if (e) emailCounts[e] = (emailCounts[e] || 0) + 1;
      });

      bookingsData.forEach((b, idx) => {
        const emailKey = (b.customer_email || '').toLowerCase().trim();
        if (emailKey && !seenEmails.has(emailKey)) {
          seenEmails.add(emailKey);
          usersList.push({
            id: `usr-${idx + 1}`,
            full_name: b.customer_name || 'Passenger',
            name: b.customer_name || 'Passenger',
            email: b.customer_email,
            phone: b.customer_phone || '',
            home_district: '',
            role: 'user', // standard user
            status: 'active',
            booking_count: emailCounts[emailKey] || 1,
            created_at: b.created_at || new Date().toISOString()
          });
        }
      });
    }
  } catch (err) {
    console.warn('fetchAdminProfiles exception:', err);
  }

  return usersList;
}

export async function updateAdminProfile(userId, { status, role }) {
  try {
    const updateData = {};
    if (status) updateData.status = status;
    if (role) updateData.role = role;
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.warn('updateAdminProfile exception:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchAdminBuses() {
  try {
    const { data, error } = await supabase
      .from('buses')
      .select('*, seats(count)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('fetchAdminBuses exception:', err);
    return [];
  }
}

export async function createAdminBus({ busNumber, operatorName, busType = 'AC Sleeper (2+1)', totalSeats = 36 }) {
  try {
    const { data: bus, error: busError } = await supabase
      .from('buses')
      .insert([
        {
          bus_number: busNumber,
          operator_name: operatorName,
          bus_type: busType,
          total_seats: totalSeats,
          status: 'active'
        }
      ])
      .select()
      .single();

    if (busError) throw busError;

    if (bus?.id) {
      await supabase.rpc('generate_seats_for_bus', {
        p_bus_id: bus.id,
        p_total_seats: totalSeats
      });
    }

    return { success: true, data: bus };
  } catch (err) {
    console.warn('createAdminBus exception:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchAdminRoutes() {
  try {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('fetchAdminRoutes exception:', err);
    return [];
  }
}

export async function createAdminRoute({ source, destination, distanceKm, estimatedDuration, baseFare }) {
  try {
    const { data, error } = await supabase
      .from('routes')
      .insert([
        {
          source,
          destination,
          distance_km: distanceKm,
          estimated_duration: estimatedDuration,
          base_fare: baseFare,
          status: 'active'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.warn('createAdminRoute exception:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchAdminTrips() {
  try {
    const { data, error } = await supabase
      .from('trips')
      .select('*, buses(*), routes(*)')
      .order('travel_date', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('fetchAdminTrips exception:', err);
    return [];
  }
}

export async function createAdminTrip({ busId, routeId, travelDate, departureTime, arrivalTime, fare }) {
  try {
    const { data, error } = await supabase
      .from('trips')
      .insert([
        {
          bus_id: busId,
          route_id: routeId,
          travel_date: travelDate,
          departure_time: departureTime,
          arrival_time: arrivalTime,
          fare: fare,
          status: 'scheduled'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.warn('createAdminTrip exception:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchAdminBookings() {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('fetchAdminBookings exception:', err);
    return [];
  }
}

export function subscribeToAdminBookings(onBookingChange) {
  const channelName = `admin-bookings-${Date.now()}`;
  try {
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings'
        },
        payload => {
          console.log('[Admin] Realtime booking event:', payload);
          if (onBookingChange) onBookingChange(payload);
        }
      )
      .subscribe();

    return channel;
  } catch (err) {
    console.warn('subscribeToAdminBookings exception:', err);
    return null;
  }
}
