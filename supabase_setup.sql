-- =========================================================================
-- ONAM HOMECOMING TRAVEL PLATFORM - PRODUCTION SUPABASE SQL MIGRATION
-- =========================================================================
-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================================================
-- 2. TABLES
-- =========================================================================

-- 2.1 PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  home_district TEXT DEFAULT 'Ernakulam, Kerala',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.2 BUSES TABLE
CREATE TABLE IF NOT EXISTS public.buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number TEXT UNIQUE NOT NULL,
  operator_name TEXT NOT NULL,
  bus_type TEXT NOT NULL DEFAULT 'AC Sleeper (2+1)',
  total_seats INTEGER NOT NULL DEFAULT 36,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.3 SEATS TABLE
CREATE TABLE IF NOT EXISTS public.seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID REFERENCES public.buses(id) ON DELETE CASCADE,
  seat_number TEXT NOT NULL,
  seat_type TEXT NOT NULL DEFAULT 'seater' CHECK (seat_type IN ('seater', 'sleeper')),
  row_number INTEGER NOT NULL DEFAULT 1,
  column_number INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_bus_seat UNIQUE (bus_id, seat_number)
);

CREATE INDEX IF NOT EXISTS idx_seats_bus_id ON public.seats(bus_id);

-- 2.4 ROUTES TABLE
CREATE TABLE IF NOT EXISTS public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  destination TEXT NOT NULL,
  distance_km NUMERIC,
  estimated_duration TEXT,
  base_fare NUMERIC NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.5 TRIPS TABLE
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID REFERENCES public.buses(id) ON DELETE SET NULL,
  route_id REFERENCES public.routes(id) ON DELETE SET NULL,
  travel_date DATE NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  fare NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'boarding', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trips_route_date ON public.trips(route_id, travel_date);
CREATE INDEX IF NOT EXISTS idx_trips_bus_date ON public.trips(bus_id, travel_date);

-- 2.6 BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL,
  booking_code TEXT,
  user_id TEXT,
  trip_id TEXT,
  total_amount NUMERIC NOT NULL DEFAULT 1000,
  booking_status TEXT NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled', 'completed', 'expired')),
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  selected_seats JSONB DEFAULT '[]'::jsonb,
  pickup_point TEXT,
  route_from TEXT,
  route_to TEXT,
  travel_date TEXT,
  carrier_name TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_trip_id ON public.bookings(trip_id);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON public.bookings(booking_reference);

-- 2.7 BOOKING_SEATS TABLE (Active Seat Lock & Reservation Registry)
CREATE TABLE IF NOT EXISTS public.booking_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT,
  trip_id TEXT NOT NULL,
  seat_id TEXT NOT NULL,
  seat_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'booked', 'released')),
  locked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  lock_expires_at TIMESTAMPTZ,
  user_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================================================
-- 3. CRITICAL CONFLICT PREVENTION: PARTIAL UNIQUE INDEX
-- =========================================================================
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_seat_lock 
  ON public.booking_seats (trip_id, seat_number) 
  WHERE status IN ('locked', 'booked');

CREATE INDEX IF NOT EXISTS idx_booking_seats_trip_status ON public.booking_seats(trip_id, status);
CREATE INDEX IF NOT EXISTS idx_booking_seats_expires ON public.booking_seats(lock_expires_at) WHERE status = 'locked';

-- =========================================================================
-- 4. ATOMIC DATABASE FUNCTIONS & STORED PROCEDURES (RPC)
-- =========================================================================

-- 4.1 Check is_admin helper
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND role = 'admin' AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4.2 Automated Seat Generator for Bus
CREATE OR REPLACE FUNCTION public.generate_seats_for_bus(
  p_bus_id UUID,
  p_total_seats INTEGER DEFAULT 36
)
RETURNS INTEGER AS $$
DECLARE
  v_row INTEGER;
  v_col_idx INTEGER;
  v_col_char TEXT;
  v_seat_num TEXT;
  v_seat_type TEXT;
  v_cols TEXT[] := ARRAY['A', 'B', 'C', 'D'];
  v_created INTEGER := 0;
BEGIN
  FOR v_row IN 1..CEIL(p_total_seats::NUMERIC / 4.0)::INTEGER LOOP
    FOR v_col_idx IN 1..4 LOOP
      IF (v_row - 1) * 4 + v_col_idx <= p_total_seats THEN
        v_col_char := v_cols[v_col_idx];
        v_seat_num := v_row::TEXT || v_col_char;
        v_seat_type := CASE WHEN v_row > 5 THEN 'sleeper' ELSE 'seater' END;

        INSERT INTO public.seats (bus_id, seat_number, seat_type, row_number, column_number)
        VALUES (p_bus_id, v_seat_num, v_seat_type, v_row, v_col_idx)
        ON CONFLICT (bus_id, seat_number) DO NOTHING;

        v_created := v_created + 1;
      END IF;
    END LOOP;
  END LOOP;
  RETURN v_created;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4.3 ATOMIC SEAT LOCK FUNCTION (RedBus-Style with 10-Min Expiry)
CREATE OR REPLACE FUNCTION public.lock_seat(
  p_trip_id TEXT,
  p_seat_id TEXT,
  p_seat_number TEXT DEFAULT NULL,
  p_user_id TEXT DEFAULT NULL,
  p_booking_id TEXT DEFAULT NULL,
  p_lock_duration_seconds INTEGER DEFAULT 600
)
RETURNS JSONB AS $$
DECLARE
  v_seat_num TEXT;
  v_existing_status TEXT;
  v_existing_user TEXT;
  v_existing_expires TIMESTAMPTZ;
  v_new_lock_id UUID;
  v_new_expires TIMESTAMPTZ;
BEGIN
  v_seat_num := COALESCE(p_seat_number, p_seat_id);
  IF v_seat_num IS NULL OR trim(v_seat_num) = '' THEN
    RETURN jsonb_build_object('success', false, 'reason', 'INVALID_SEAT', 'message', 'Seat number must be provided.');
  END IF;

  -- 1. Release any expired locks across the trip
  UPDATE public.booking_seats
  SET status = 'released'
  WHERE trip_id = p_trip_id 
    AND status = 'locked' 
    AND lock_expires_at IS NOT NULL
    AND lock_expires_at < now();

  -- 2. Check current active lock/booking on this seat
  SELECT status, user_id, lock_expires_at 
  INTO v_existing_status, v_existing_user, v_existing_expires
  FROM public.booking_seats
  WHERE trip_id = p_trip_id AND seat_number = v_seat_num AND status IN ('locked', 'booked');

  -- If seat is already booked
  IF v_existing_status = 'booked' THEN
    RETURN jsonb_build_object(
      'success', false,
      'conflict', true,
      'reason', 'SEAT_BOOKED',
      'seat_number', v_seat_num,
      'message', 'Seat ' || v_seat_num || ' is already booked by another traveler.'
    );
  END IF;

  -- If seat is locked by another active user and not expired
  IF v_existing_status = 'locked' AND (v_existing_expires IS NULL OR v_existing_expires > now()) AND (v_existing_user IS DISTINCT FROM p_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'conflict', true,
      'reason', 'SEAT_LOCKED',
      'seat_number', v_seat_num,
      'message', 'Seat ' || v_seat_num || ' is temporarily held by another passenger.'
    );
  END IF;

  -- If the same user already owns this active lock, refresh its timer
  IF v_existing_status = 'locked' AND (v_existing_user = p_user_id OR (v_existing_user IS NULL AND p_user_id IS NULL)) THEN
    v_new_expires := now() + (p_lock_duration_seconds || ' seconds')::INTERVAL;
    UPDATE public.booking_seats
    SET lock_expires_at = v_new_expires
    WHERE trip_id = p_trip_id AND seat_number = v_seat_num AND status = 'locked';

    RETURN jsonb_build_object(
      'success', true,
      'refreshed', true,
      'seat_id', p_seat_id,
      'seat_number', v_seat_num,
      'lock_expires_at', v_new_expires
    );
  END IF;

  -- 3. Clean previous released rows
  DELETE FROM public.booking_seats WHERE trip_id = p_trip_id AND seat_number = v_seat_num AND status = 'released';

  -- 4. Insert new atomic lock
  v_new_expires := now() + (p_lock_duration_seconds || ' seconds')::INTERVAL;
  INSERT INTO public.booking_seats (
    trip_id,
    seat_id,
    seat_number,
    status,
    locked_at,
    lock_expires_at,
    user_id
  ) VALUES (
    p_trip_id,
    p_seat_id,
    v_seat_num,
    'locked',
    now(),
    v_new_expires,
    p_user_id
  ) RETURNING id INTO v_new_lock_id;

  RETURN jsonb_build_object(
    'success', true,
    'lock_id', v_new_lock_id,
    'seat_id', p_seat_id,
    'seat_number', v_seat_num,
    'lock_expires_at', v_new_expires
  );

EXCEPTION WHEN unique_violation THEN
  RETURN jsonb_build_object(
    'success', false,
    'conflict', true,
    'reason', 'SEAT_LOCKED',
    'seat_number', v_seat_num,
    'message', 'Race condition detected: Seat ' || v_seat_num || ' was just held by another passenger.'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4.4 ATOMIC RELEASE SEAT LOCK FUNCTION
CREATE OR REPLACE FUNCTION public.release_seat_lock(
  p_trip_id TEXT,
  p_seat_id TEXT,
  p_seat_number TEXT DEFAULT NULL,
  p_user_id TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_seat_num TEXT;
BEGIN
  v_seat_num := COALESCE(p_seat_number, p_seat_id);

  UPDATE public.booking_seats
  SET status = 'released'
  WHERE trip_id = p_trip_id 
    AND (seat_number = v_seat_num OR seat_id = p_seat_id)
    AND status = 'locked'
    AND (user_id = p_user_id OR p_user_id IS NULL);

  RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4.5 ATOMIC CONFIRM BOOKING AND SEATS FUNCTION
CREATE OR REPLACE FUNCTION public.confirm_booking_and_seats(
  p_booking_id TEXT,
  p_trip_id TEXT,
  p_user_id TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_seats_count INTEGER;
BEGIN
  -- 1. Update booking status
  UPDATE public.bookings
  SET booking_status = 'confirmed',
      payment_status = 'paid',
      updated_at = now()
  WHERE booking_reference = p_booking_id OR booking_code = p_booking_id OR id::TEXT = p_booking_id;

  -- 2. Upgrade locked seats to booked and remove expiration timer
  UPDATE public.booking_seats
  SET status = 'booked',
      booking_id = p_booking_id,
      lock_expires_at = NULL
  WHERE trip_id = p_trip_id 
    AND status = 'locked'
    AND (user_id = p_user_id OR p_user_id IS NULL);

  GET DIAGNOSTICS v_seats_count = ROW_COUNT;

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', p_booking_id,
    'confirmed_seats_count', v_seats_count
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================================================
-- 5. AUTH TRIGGER: AUTO-CREATE PROFILE ON SIGNUP
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    role,
    status
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'user',
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    updated_at = now();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_seats ENABLE ROW LEVEL SECURITY;

-- 6.1 PROFILES POLICIES
DROP POLICY IF EXISTS "Public profiles read access" ON public.profiles;
CREATE POLICY "Public profiles read access" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());
DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;
CREATE POLICY "Admins can manage profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- 6.2 BUSES, SEATS, ROUTES, TRIPS
DROP POLICY IF EXISTS "Public can view buses" ON public.buses;
CREATE POLICY "Public can view buses" ON public.buses FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin manage buses" ON public.buses;
CREATE POLICY "Admin manage buses" ON public.buses FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public can view seats" ON public.seats;
CREATE POLICY "Public can view seats" ON public.seats FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin manage seats" ON public.seats;
CREATE POLICY "Admin manage seats" ON public.seats FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public can view routes" ON public.routes;
CREATE POLICY "Public can view routes" ON public.routes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin manage routes" ON public.routes;
CREATE POLICY "Admin manage routes" ON public.routes FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public can view trips" ON public.trips;
CREATE POLICY "Public can view trips" ON public.trips FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin manage trips" ON public.trips;
CREATE POLICY "Admin manage trips" ON public.trips FOR ALL USING (public.is_admin());

-- 6.3 BOOKINGS POLICIES
DROP POLICY IF EXISTS "Public can view bookings" ON public.bookings;
CREATE POLICY "Public can view bookings" ON public.bookings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public can create bookings" ON public.bookings;
CREATE POLICY "Public can create bookings" ON public.bookings FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update bookings" ON public.bookings;
CREATE POLICY "Public can update bookings" ON public.bookings FOR UPDATE USING (true);

-- 6.4 BOOKING_SEATS POLICIES
DROP POLICY IF EXISTS "Public can view seat locks" ON public.booking_seats;
CREATE POLICY "Public can view seat locks" ON public.booking_seats FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public can insert locks" ON public.booking_seats;
CREATE POLICY "Public can insert locks" ON public.booking_seats FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update locks" ON public.booking_seats;
CREATE POLICY "Public can update locks" ON public.booking_seats FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public can delete locks" ON public.booking_seats;
CREATE POLICY "Public can delete locks" ON public.booking_seats FOR DELETE USING (true);

-- =========================================================================
-- 7. REALTIME PUBLICATION
-- =========================================================================
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.booking_seats;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.trips;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =========================================================================
-- 8. PRODUCTION SEED DATA
-- =========================================================================
INSERT INTO public.buses (id, bus_number, operator_name, bus_type, total_seats, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'KL-01-CB-2026', 'KSRTC Swift Garuda Maharaja AC', 'Multi-Axle AC Sleeper (2+1)', 36, 'active'),
  ('22222222-2222-2222-2222-222222222222', 'KL-07-ON-9999', 'Kallada G4 Multi-Axle Diamond', 'AC Sleeper (2+2)', 36, 'active'),
  ('33333333-3333-3333-3333-333333333333', 'KL-04-TR-4567', 'Venad Festive Superfast Coach', 'AC Semi-Sleeper (2+2)', 40, 'active'),
  ('44444444-4444-4444-4444-444444444444', 'KL-09-OR-1234', 'Orange Travels Royal Class', 'Volvo Multi-Axle Sleeper', 36, 'active')
ON CONFLICT (bus_number) DO UPDATE SET
  operator_name = EXCLUDED.operator_name,
  bus_type = EXCLUDED.bus_type;

SELECT public.generate_seats_for_bus('11111111-1111-1111-1111-111111111111', 36);
SELECT public.generate_seats_for_bus('22222222-2222-2222-2222-222222222222', 36);
SELECT public.generate_seats_for_bus('33333333-3333-3333-3333-333333333333', 40);
SELECT public.generate_seats_for_bus('44444444-4444-4444-4444-444444444444', 36);

INSERT INTO public.routes (id, source, destination, distance_km, estimated_duration, base_fare, status)
VALUES
  ('aaaa1111-1111-1111-1111-111111111111', 'Bengaluru', 'Kochi', 548, '9h 30m', 1350, 'active'),
  ('bbbb2222-2222-2222-2222-222222222222', 'Chennai', 'Thrissur', 620, '10h 15m', 980, 'active'),
  ('cccc3333-3333-3333-3333-333333333333', 'Hyderabad', 'Kochi', 1080, '16h 00m', 1850, 'active'),
  ('dddd4444-4444-4444-4444-444444444444', 'Bengaluru', 'Kozhikode', 355, '7h 30m', 950, 'active'),
  ('eeee5555-5555-5555-5555-555555555555', 'Mumbai', 'Kochi', 1320, '20h 30m', 2200, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.trips (id, bus_id, route_id, travel_date, departure_time, arrival_time, fare, status)
VALUES
  ('10101010-1010-1010-1010-101010101010', '11111111-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', '2026-08-26', '2026-08-26 20:30:00+05:30', '2026-08-27 06:00:00+05:30', 1350, 'scheduled'),
  ('20202020-2020-2020-2020-202020202020', '22222222-2222-2222-2222-222222222222', 'bbbb2222-2222-2222-2222-222222222222', '2026-08-26', '2026-08-26 19:15:00+05:30', '2026-08-27 05:30:00+05:30', 980, 'scheduled'),
  ('30303030-3030-3030-3030-303030303030', '33333333-3333-3333-3333-333333333333', 'dddd4444-4444-4444-4444-444444444444', '2026-08-26', '2026-08-26 22:00:00+05:30', '2026-08-27 05:30:00+05:30', 950, 'scheduled'),
  ('40404040-4040-4040-4040-404040404040', '44444444-4444-4444-4444-444444444444', 'cccc3333-3333-3333-3333-333333333333', '2026-08-26', '2026-08-26 16:00:00+05:30', '2026-08-27 08:00:00+05:30', 1850, 'scheduled'),
  ('50505050-5050-5050-5050-505050505050', '11111111-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', '2026-08-27', '2026-08-27 21:00:00+05:30', '2026-08-28 06:30:00+05:30', 1450, 'scheduled')
ON CONFLICT (id) DO NOTHING;
