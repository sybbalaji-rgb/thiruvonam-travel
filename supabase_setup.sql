-- =========================================================================
-- THIRUVONAM / ONAM HOMECOMING TRAVEL PLATFORM - SUPABASE DATABASE SETUP
-- =========================================================================
-- Instructions:
-- Run this entire script in your Supabase SQL Editor (https://supabase.com/dashboard/project/fmhgxnlodcwzbidaegly/sql).
-- It creates all tables, indexes, constraints, RLS policies, realtime subscriptions,
-- and atomic booking RPC functions.
-- =========================================================================

-- 1. TRIPS TABLE
CREATE TABLE IF NOT EXISTS public.trips (
  id BIGSERIAL PRIMARY KEY,
  operator TEXT NOT NULL,
  route_from TEXT NOT NULL,
  route_to TEXT NOT NULL,
  departure_time TEXT,
  arrival_time TEXT,
  duration TEXT,
  vehicle_type TEXT DEFAULT 'Bus',
  bus_type TEXT,
  price NUMERIC NOT NULL DEFAULT 1000,
  seats_available INTEGER DEFAULT 40,
  total_seats INTEGER DEFAULT 40,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SEATS TABLE (With unique constraint on trip_id + seat_number)
CREATE TABLE IF NOT EXISTS public.seats (
  id BIGSERIAL PRIMARY KEY,
  trip_id BIGINT NOT NULL,
  seat_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available', -- 'available' | 'booked' | 'held'
  booking_id BIGINT,
  user_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_trip_seat UNIQUE (trip_id, seat_number)
);

CREATE INDEX IF NOT EXISTS idx_seats_trip_status ON public.seats(trip_id, status);

-- 3. PICKUP POINTS TABLE
CREATE TABLE IF NOT EXISTS public.pickup_points (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  pickup_time TEXT,
  travelers_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id BIGSERIAL PRIMARY KEY,
  booking_code TEXT UNIQUE NOT NULL,
  trip_id BIGINT,
  pickup_id BIGINT,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  total_amount NUMERIC NOT NULL,
  payment_status TEXT DEFAULT 'paid',
  booking_status TEXT DEFAULT 'confirmed',
  selected_seats TEXT[],
  pickup_point TEXT,
  route_from TEXT,
  route_to TEXT,
  travel_date TEXT,
  carrier_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_code ON public.bookings(booking_code);

-- 5. PASSENGERS TABLE
CREATE TABLE IF NOT EXISTS public.passengers (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT REFERENCES public.bookings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  seat_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TRAVEL GROUPS TABLES
CREATE TABLE IF NOT EXISTS public.travel_groups (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  destination TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.group_members (
  id BIGSERIAL PRIMARY KEY,
  group_id BIGINT REFERENCES public.travel_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'Confirmed',
  role TEXT DEFAULT 'Member',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to avoid conflicts
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Allow public select on trips" ON public.trips;
  DROP POLICY IF EXISTS "Allow public insert on trips" ON public.trips;
  DROP POLICY IF EXISTS "Allow public update on trips" ON public.trips;

  DROP POLICY IF EXISTS "Allow public select on seats" ON public.seats;
  DROP POLICY IF EXISTS "Allow public insert on seats" ON public.seats;
  DROP POLICY IF EXISTS "Allow public update on seats" ON public.seats;
  DROP POLICY IF EXISTS "Allow public delete on seats" ON public.seats;

  DROP POLICY IF EXISTS "Allow public select on pickup_points" ON public.pickup_points;
  DROP POLICY IF EXISTS "Allow public insert on pickup_points" ON public.pickup_points;

  DROP POLICY IF EXISTS "Allow public select on bookings" ON public.bookings;
  DROP POLICY IF EXISTS "Allow public insert on bookings" ON public.bookings;
  DROP POLICY IF EXISTS "Allow public update on bookings" ON public.bookings;

  DROP POLICY IF EXISTS "Allow public select on passengers" ON public.passengers;
  DROP POLICY IF EXISTS "Allow public insert on passengers" ON public.passengers;

  DROP POLICY IF EXISTS "Allow public select on travel_groups" ON public.travel_groups;
  DROP POLICY IF EXISTS "Allow public insert on travel_groups" ON public.travel_groups;

  DROP POLICY IF EXISTS "Allow public select on group_members" ON public.group_members;
  DROP POLICY IF EXISTS "Allow public insert on group_members" ON public.group_members;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Trips policies
CREATE POLICY "Allow public select on trips" ON public.trips FOR SELECT USING (true);
CREATE POLICY "Allow public insert on trips" ON public.trips FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on trips" ON public.trips FOR UPDATE USING (true);

-- Seats policies (Allow full anonymous seat management and booking)
CREATE POLICY "Allow public select on seats" ON public.seats FOR SELECT USING (true);
CREATE POLICY "Allow public insert on seats" ON public.seats FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on seats" ON public.seats FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on seats" ON public.seats FOR DELETE USING (true);

-- Pickup points policies
CREATE POLICY "Allow public select on pickup_points" ON public.pickup_points FOR SELECT USING (true);
CREATE POLICY "Allow public insert on pickup_points" ON public.pickup_points FOR INSERT WITH CHECK (true);

-- Bookings policies
CREATE POLICY "Allow public select on bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Allow public insert on bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on bookings" ON public.bookings FOR UPDATE USING (true);

-- Passengers policies
CREATE POLICY "Allow public select on passengers" ON public.passengers FOR SELECT USING (true);
CREATE POLICY "Allow public insert on passengers" ON public.passengers FOR INSERT WITH CHECK (true);

-- Travel Groups policies
CREATE POLICY "Allow public select on travel_groups" ON public.travel_groups FOR SELECT USING (true);
CREATE POLICY "Allow public insert on travel_groups" ON public.travel_groups FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public select on group_members" ON public.group_members FOR SELECT USING (true);
CREATE POLICY "Allow public insert on group_members" ON public.group_members FOR INSERT WITH CHECK (true);

-- =========================================================================
-- REALTIME ENABLEMENT
-- =========================================================================

-- Enable Realtime publication for live cross-device updates
DO $$ 
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.seats;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN OTHERS THEN NULL;
END $$;

DO $$ 
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN OTHERS THEN NULL;
END $$;

-- Set replica identity to full so update events receive all columns
ALTER TABLE public.seats REPLICA IDENTITY FULL;

-- =========================================================================
-- ATOMIC SEAT BOOKING STORED PROCEDURE (Prevents Double-Booking)
-- =========================================================================

CREATE OR REPLACE FUNCTION public.book_seats(
  p_trip_id BIGINT,
  p_seat_numbers TEXT[],
  p_booking_id BIGINT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_conflict_seats TEXT[];
  v_seat TEXT;
BEGIN
  -- 1. Check if any requested seat is already marked as booked
  SELECT ARRAY_AGG(seat_number)
  INTO v_conflict_seats
  FROM public.seats
  WHERE trip_id = p_trip_id
    AND seat_number = ANY(p_seat_numbers)
    AND status = 'booked';

  IF v_conflict_seats IS NOT NULL AND array_length(v_conflict_seats, 1) > 0 THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'One or more selected seats were just booked by another traveler.',
      'conflict_seats', v_conflict_seats
    );
  END IF;

  -- 2. Upsert each seat into public.seats as booked
  FOREACH v_seat IN ARRAY p_seat_numbers
  LOOP
    INSERT INTO public.seats (trip_id, seat_number, status, booking_id, updated_at)
    VALUES (p_trip_id, v_seat, 'booked', p_booking_id, NOW())
    ON CONFLICT (trip_id, seat_number)
    DO UPDATE SET
      status = 'booked',
      booking_id = EXCLUDED.booking_id,
      updated_at = NOW();
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Seats successfully booked.',
    'booked_seats', p_seat_numbers
  );
END;
$$;

-- =========================================================================
-- SEED DATA (If not already present)
-- =========================================================================

INSERT INTO public.trips (id, operator, route_from, route_to, departure_time, arrival_time, duration, vehicle_type, bus_type, price, seats_available, total_seats)
VALUES
  (1, 'KSRTC Swift Garuda Premium A/C', 'Bengaluru', 'Kochi', '10:30 PM', '07:15 AM', '8h 45m', 'Bus', 'Multi-Axle Volvo Sleeper', 1250, 14, 40),
  (2, 'Kallada G4 Travels Gold Class', 'Chennai', 'Thrissur', '09:45 PM', '06:30 AM', '8h 45m', 'Bus', 'Mercedes Multi-Axle Sleeper', 1100, 18, 40),
  (3, 'Kerala Lines Ultra-Luxury Sleeper', 'Bengaluru', 'Kozhikode', '09:00 PM', '07:00 AM', '10h 00m', 'Bus', 'Scania Metrolink A/C', 1450, 9, 36),
  (4, 'Vande Bharat Express (Special)', 'Hyderabad', 'Kochi', '06:30 PM', '09:00 AM', '14h 30m', 'Train', 'Executive / 3AC', 1800, 21, 45)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pickup_points (id, name, location, pickup_time, travelers_count)
VALUES
  (1, 'Silk Board', 'Near Metro Gate 2, Silk Board Junction, Bengaluru', '09:45 PM', 38),
  (2, 'Electronic City', 'Elevated Toll Plaza Pillar 114, Bengaluru', '10:15 PM', 29),
  (3, 'Majestic', 'KSRTC Inter-State Terminal Gate 4, Bengaluru', '09:15 PM', 54),
  (4, 'Madiwala', 'Near Total Mall Police Booth, Bengaluru', '09:55 PM', 42)
ON CONFLICT (id) DO NOTHING;

-- Grant execution permission on stored procedure
GRANT EXECUTE ON FUNCTION public.book_seats(BIGINT, TEXT[], BIGINT) TO anon, authenticated, service_role;
