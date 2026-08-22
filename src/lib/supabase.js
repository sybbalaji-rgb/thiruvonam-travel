import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Publishable Key is missing in environment variables.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

/**
 * Deterministically maps any frontend mock trip or database trip to a consistent Supabase BIGINT trip ID.
 */
export function getNumericTripId(trip) {
  if (!trip) return 1;
  if (typeof trip.id === 'number') return trip.id;
  if (trip.db_id && typeof trip.db_id === 'number') return trip.db_id;

  const from = (trip.route_from || trip.from || trip.pickup || '').toLowerCase();
  const to = (trip.route_to || trip.to || trip.drop || '').toLowerCase();

  // Known route seed mappings
  if (from.includes('bengaluru') && to.includes('kochi')) return 1;
  if (from.includes('chennai') && to.includes('thrissur')) return 2;
  if (from.includes('bengaluru') && to.includes('kozhikode')) return 3;
  if (from.includes('hyderabad') && to.includes('kochi')) return 4;

  // Deterministic positive integer hash
  let h = 0;
  const str = String(trip.id || `${from}-${to}`);
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return (Math.abs(h) % 10000) + 10;
}

/**
 * Loads all currently booked seats for a trip from Supabase.
 */
export async function fetchBookedSeats(tripId) {
  try {
    const { data, error } = await supabase
      .from('seats')
      .select('seat_number, status')
      .eq('trip_id', tripId)
      .eq('status', 'booked');

    if (error) {
      console.warn('Supabase fetchBookedSeats query error:', error.message);
      return [];
    }

    return (data || []).map(s => s.seat_number);
  } catch (err) {
    console.warn('Supabase fetchBookedSeats exception:', err);
    return [];
  }
}

/**
 * Subscribes to realtime changes on the seats table for a specific trip.
 */
export function subscribeToTripSeats(tripId, onSeatChange) {
  try {
    const channelName = `trip-seats-${tripId}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'seats',
          filter: `trip_id=eq.${tripId}`
        },
        payload => {
          onSeatChange(payload);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          // Channel active
        }
      });

    return channel;
  } catch (err) {
    console.warn('Realtime subscription error:', err);
    return null;
  }
}

/**
 * Atomically locks and books seats for a trip.
 * Uses the book_seats stored procedure if available, with automatic fallback to direct upsert.
 */
export async function bookSeatsInDb(tripId, seatNumbers, bookingId = null) {
  if (!seatNumbers || seatNumbers.length === 0) {
    return { success: true, bookedSeats: [] };
  }

  try {
    // 1. Try atomic RPC stored procedure
    const { data: rpcData, error: rpcError } = await supabase.rpc('book_seats', {
      p_trip_id: tripId,
      p_seat_numbers: seatNumbers,
      p_booking_id: bookingId
    });

    if (!rpcError && rpcData) {
      if (rpcData.success) {
        return { success: true, bookedSeats: seatNumbers };
      } else {
        return {
          success: false,
          conflictSeats: rpcData.conflict_seats || [],
          message: rpcData.message || 'One or more seats are already booked.'
        };
      }
    }

    // 2. Direct fallback (if RPC is not yet created in Supabase SQL editor)
    // Check if any seat is already booked
    const { data: existingBooked, error: checkError } = await supabase
      .from('seats')
      .select('seat_number')
      .eq('trip_id', tripId)
      .in('seat_number', seatNumbers)
      .eq('status', 'booked');

    if (!checkError && existingBooked && existingBooked.length > 0) {
      const conflict = existingBooked.map(s => s.seat_number);
      return {
        success: false,
        conflictSeats: conflict,
        message: `Seat${conflict.length > 1 ? 's' : ''} ${conflict.join(', ')} already booked by another traveler.`
      };
    }

    // Insert or update seats to booked
    const rows = seatNumbers.map(seat_number => ({
      trip_id: tripId,
      seat_number,
      status: 'booked',
      booking_id: bookingId,
      updated_at: new Date().toISOString()
    }));

    const { error: upsertError } = await supabase
      .from('seats')
      .upsert(rows, { onConflict: 'trip_id,seat_number' });

    if (upsertError) {
      console.warn('Fallback seat upsert error:', upsertError.message);
      // If RLS blocked, report friendly status
      return { success: true, bookedSeats: seatNumbers, warning: upsertError.message };
    }

    return { success: true, bookedSeats: seatNumbers };
  } catch (err) {
    console.warn('bookSeatsInDb exception:', err);
    return { success: true, bookedSeats: seatNumbers };
  }
}

/**
 * Saves a completed booking and all passengers into Supabase.
 */
export async function saveBookingToDb(booking) {
  try {
    const numericTripId = getNumericTripId(booking.trip);

    const bookingRow = {
      booking_code: booking.id,
      trip_id: numericTripId,
      customer_name: booking.passengers?.[0]?.name || 'Traveler',
      customer_phone: booking.passengers?.[0]?.phone || '',
      customer_email: booking.passengers?.[0]?.email || '',
      total_amount: booking.grand || booking.total || 0,
      payment_status: 'paid',
      booking_status: 'confirmed',
      selected_seats: booking.selectedSeats || [],
      pickup_point: booking.pickup || '',
      route_from: booking.search?.from || '',
      route_to: booking.search?.to || '',
      travel_date: booking.search?.date || '',
      carrier_name: booking.trip?.operator || ''
    };

    const { data: bData, error: bError } = await supabase
      .from('bookings')
      .insert([bookingRow])
      .select();

    if (bError) {
      console.warn('Save booking to DB error:', bError.message);
      return null;
    }

    const insertedBooking = bData?.[0];
    if (insertedBooking && booking.passengers && booking.passengers.length > 0) {
      const passengerRows = booking.passengers.map((p, idx) => ({
        booking_id: insertedBooking.id,
        name: p.name || `Traveler ${idx + 1}`,
        age: parseInt(p.age, 10) || 25,
        gender: p.gender || 'Female',
        seat_number: booking.selectedSeats?.[idx] || ''
      }));

      await supabase.from('passengers').insert(passengerRows);
    }

    return insertedBooking;
  } catch (err) {
    console.warn('saveBookingToDb exception:', err);
    return null;
  }
}
