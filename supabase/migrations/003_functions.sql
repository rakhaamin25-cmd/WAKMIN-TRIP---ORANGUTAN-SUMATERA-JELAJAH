-- Migration 003: PostgreSQL Transactional Functions & Auth Triggers

-- Auto-create profile when a Supabase Auth user registers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Generate unique booking code: WAK-YYYY-NNNNN
CREATE OR REPLACE FUNCTION public.generate_booking_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  seq_val BIGINT;
BEGIN
  seq_val := nextval('public.booking_code_seq');
  RETURN 'WAK-' || to_char(NOW(), 'YYYY') || '-' || LPAD(seq_val::TEXT, 5, '0');
END;
$$;

-- Release expired unpaid reservations and return reserved seats atomically
CREATE OR REPLACE FUNCTION public.release_expired_bookings()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec RECORD;
  released_count INTEGER := 0;
BEGIN
  FOR rec IN
    SELECT id, departure_id, participant_count
    FROM public.bookings
    WHERE booking_status = 'pending_payment'
      AND payment_status IN ('pending', 'rejected')
      AND expires_at < NOW()
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.bookings
    SET booking_status = 'cancelled',
        cancelled_at = NOW()
    WHERE id = rec.id;

    UPDATE public.package_departures
    SET reserved_seats = GREATEST(0, reserved_seats - rec.participant_count),
        status = CASE
          WHEN status = 'full' AND (total_capacity - GREATEST(0, reserved_seats - rec.participant_count) - booked_seats) > 0
          THEN 'open'
          ELSE status
        END
    WHERE id = rec.departure_id;

    released_count := released_count + 1;
  END LOOP;

  RETURN released_count;
END;
$$;

-- Check remaining capacity on a departure after releasing expired holds
CREATE OR REPLACE FUNCTION public.check_departure_capacity(p_departure_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
BEGIN
  PERFORM public.release_expired_bookings();

  SELECT GREATEST(0, total_capacity - reserved_seats - booked_seats)
  INTO v_available
  FROM public.package_departures
  WHERE id = p_departure_id AND status = 'open';

  RETURN COALESCE(v_available, 0);
END;
$$;

-- Atomically reserve seats and create booking + participants + pending payment + token hash
CREATE OR REPLACE FUNCTION public.create_booking_atomic(
  p_user_id UUID,
  p_package_id UUID,
  p_departure_id UUID,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_whatsapp TEXT,
  p_emergency_contact TEXT,
  p_participant_count INTEGER,
  p_currency TEXT,
  p_special_requests TEXT,
  p_token_hash TEXT,
  p_participants JSONB DEFAULT '[]'::JSONB
)
RETURNS TABLE (
  booking_id UUID,
  booking_code TEXT,
  unit_price NUMERIC,
  total_price NUMERIC,
  expires_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pkg RECORD;
  v_dep RECORD;
  v_available INTEGER;
  v_unit_price NUMERIC(14, 2);
  v_total_price NUMERIC(14, 2);
  v_booking_id UUID;
  v_booking_code TEXT;
  v_expires_at TIMESTAMPTZ;
  v_part JSONB;
BEGIN
  IF p_participant_count IS NULL OR p_participant_count <= 0 THEN
    RAISE EXCEPTION 'INVALID_PARTICIPANT_COUNT';
  END IF;

  IF p_currency NOT IN ('IDR', 'USD') THEN
    RAISE EXCEPTION 'INVALID_CURRENCY';
  END IF;

  -- Clean up expired holds first
  PERFORM public.release_expired_bookings();

  -- Lock authoritative package
  SELECT * INTO v_pkg
  FROM public.packages
  WHERE id = p_package_id AND is_published = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PACKAGE_NOT_FOUND';
  END IF;

  IF p_participant_count > v_pkg.max_participants THEN
    RAISE EXCEPTION 'EXCEEDS_MAX_GROUP_SIZE';
  END IF;

  -- Lock departure row to prevent overbooking race condition
  SELECT * INTO v_dep
  FROM public.package_departures
  WHERE id = p_departure_id AND package_id = p_package_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'DEPARTURE_NOT_FOUND';
  END IF;

  IF v_dep.status <> 'open' THEN
    RAISE EXCEPTION 'DEPARTURE_NOT_OPEN';
  END IF;

  IF v_dep.departure_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'DEPARTURE_IN_PAST';
  END IF;

  v_available := v_dep.total_capacity - v_dep.reserved_seats - v_dep.booked_seats;
  IF v_available < p_participant_count THEN
    RAISE EXCEPTION 'INSUFFICIENT_CAPACITY';
  END IF;

  -- Authoritative server-side price snapshot
  v_unit_price := CASE WHEN p_currency = 'USD' THEN v_pkg.price_usd ELSE v_pkg.price_idr END;
  v_total_price := v_unit_price * p_participant_count;
  v_booking_code := public.generate_booking_code();
  v_expires_at := NOW() + INTERVAL '24 hours';

  -- Reserve seats atomically
  UPDATE public.package_departures
  SET reserved_seats = reserved_seats + p_participant_count,
      status = CASE
        WHEN (total_capacity - (reserved_seats + p_participant_count) - booked_seats) <= 0 THEN 'full'
        ELSE 'open'
      END
  WHERE id = p_departure_id;

  -- Insert booking
  INSERT INTO public.bookings (
    booking_code,
    user_id,
    package_id,
    departure_id,
    customer_name,
    customer_email,
    customer_whatsapp,
    emergency_contact,
    participant_count,
    currency,
    unit_price,
    total_price,
    special_requests,
    booking_status,
    payment_status,
    expires_at
  )
  VALUES (
    v_booking_code,
    p_user_id,
    p_package_id,
    p_departure_id,
    p_customer_name,
    p_customer_email,
    p_customer_whatsapp,
    p_emergency_contact,
    p_participant_count,
    p_currency,
    v_unit_price,
    v_total_price,
    p_special_requests,
    'pending_payment',
    'pending',
    v_expires_at
  )
  RETURNING id INTO v_booking_id;

  -- Insert participants
  IF jsonb_typeof(p_participants) = 'array' AND jsonb_array_length(p_participants) > 0 THEN
    FOR v_part IN SELECT * FROM jsonb_array_elements(p_participants)
    LOOP
      INSERT INTO public.booking_participants (booking_id, full_name, nationality, dietary_notes)
      VALUES (
        v_booking_id,
        COALESCE(v_part->>'full_name', p_customer_name),
        v_part->>'nationality',
        v_part->>'dietary_notes'
      );
    END LOOP;
  ELSE
    INSERT INTO public.booking_participants (booking_id, full_name)
    VALUES (v_booking_id, p_customer_name);
  END IF;

  -- Create initial pending payment record
  INSERT INTO public.payments (booking_id, amount, currency, status)
  VALUES (v_booking_id, v_total_price, p_currency, 'pending');

  -- Store hashed secure guest access token
  INSERT INTO public.booking_access_tokens (booking_id, token_hash, expires_at)
  VALUES (v_booking_id, p_token_hash, NOW() + INTERVAL '180 days');

  RETURN QUERY SELECT v_booking_id, v_booking_code, v_unit_price, v_total_price, v_expires_at;
END;
$$;

-- Atomically verify or reject a manual bank transfer payment (Admin only)
CREATE OR REPLACE FUNCTION public.verify_payment_atomic(
  p_payment_id UUID,
  p_admin_id UUID,
  p_action TEXT,
  p_rejection_reason TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin BOOLEAN;
  v_payment RECORD;
  v_booking RECORD;
  v_dep RECORD;
BEGIN
  SELECT (role = 'admin') INTO v_is_admin
  FROM public.profiles
  WHERE id = p_admin_id;

  IF NOT COALESCE(v_is_admin, FALSE) THEN
    RAISE EXCEPTION 'UNAUTHORIZED_ADMIN';
  END IF;

  IF p_action NOT IN ('verify', 'reject') THEN
    RAISE EXCEPTION 'INVALID_ACTION';
  END IF;

  SELECT * INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PAYMENT_NOT_FOUND';
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = v_payment.booking_id
  FOR UPDATE;

  SELECT * INTO v_dep
  FROM public.package_departures
  WHERE id = v_booking.departure_id
  FOR UPDATE;

  IF p_action = 'verify' THEN
    IF v_payment.status = 'verified' THEN
      RETURN;
    END IF;

    -- Move reserved seats to booked seats (or re-allocate if reservation had expired)
    IF v_booking.booking_status = 'cancelled' THEN
      IF (v_dep.total_capacity - v_dep.reserved_seats - v_dep.booked_seats) < v_booking.participant_count THEN
        RAISE EXCEPTION 'INSUFFICIENT_CAPACITY_TO_CONFIRM';
      END IF;
      UPDATE public.package_departures
      SET booked_seats = booked_seats + v_booking.participant_count,
          status = CASE
            WHEN (total_capacity - reserved_seats - (booked_seats + v_booking.participant_count)) <= 0 THEN 'full'
            ELSE 'open'
          END
      WHERE id = v_dep.id;
    ELSE
      UPDATE public.package_departures
      SET reserved_seats = GREATEST(0, reserved_seats - v_booking.participant_count),
          booked_seats = booked_seats + v_booking.participant_count,
          status = CASE
            WHEN (total_capacity - GREATEST(0, reserved_seats - v_booking.participant_count) - (booked_seats + v_booking.participant_count)) <= 0 THEN 'full'
            ELSE 'open'
          END
      WHERE id = v_dep.id;
    END IF;

    UPDATE public.payments
    SET status = 'verified',
        rejection_reason = NULL,
        verified_by = p_admin_id,
        verified_at = NOW()
    WHERE id = p_payment_id;

    UPDATE public.bookings
    SET payment_status = 'verified',
        booking_status = 'confirmed',
        confirmed_at = NOW(),
        cancelled_at = NULL
    WHERE id = v_booking.id;
  ELSE
    UPDATE public.payments
    SET status = 'rejected',
        rejection_reason = COALESCE(NULLIF(TRIM(p_rejection_reason), ''), 'Transfer proof could not be verified.'),
        verified_by = p_admin_id,
        verified_at = NOW()
    WHERE id = p_payment_id;

    UPDATE public.bookings
    SET payment_status = 'rejected',
        expires_at = GREATEST(expires_at, NOW() + INTERVAL '24 hours')
    WHERE id = v_booking.id;
  END IF;
END;
$$;

-- Atomically cancel a booking and release capacity (Admin only)
CREATE OR REPLACE FUNCTION public.cancel_booking_atomic(
  p_booking_id UUID,
  p_admin_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin BOOLEAN;
  v_booking RECORD;
BEGIN
  SELECT (role = 'admin') INTO v_is_admin
  FROM public.profiles
  WHERE id = p_admin_id;

  IF NOT COALESCE(v_is_admin, FALSE) THEN
    RAISE EXCEPTION 'UNAUTHORIZED_ADMIN';
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'BOOKING_NOT_FOUND';
  END IF;

  IF v_booking.booking_status = 'cancelled' THEN
    RETURN;
  END IF;

  IF v_booking.booking_status = 'pending_payment' THEN
    UPDATE public.package_departures
    SET reserved_seats = GREATEST(0, reserved_seats - v_booking.participant_count),
        status = CASE WHEN status = 'full' THEN 'open' ELSE status END
    WHERE id = v_booking.departure_id;
  ELSIF v_booking.booking_status = 'confirmed' THEN
    UPDATE public.package_departures
    SET booked_seats = GREATEST(0, booked_seats - v_booking.participant_count),
        status = CASE WHEN status = 'full' THEN 'open' ELSE status END
    WHERE id = v_booking.departure_id;
  END IF;

  UPDATE public.bookings
  SET booking_status = 'cancelled',
      cancelled_at = NOW()
  WHERE id = p_booking_id;
END;
$$;
