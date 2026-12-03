-- WAKMIN TRIP – ORANGUTAN SUMATERA JELAJAH
-- Migration 001: Initial Database Schema (18 Tables)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Sequence for human-readable unique booking codes (WAK-YYYY-00001)
CREATE SEQUENCE IF NOT EXISTS public.booking_code_seq START WITH 1 INCREMENT BY 1;

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  whatsapp TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. destinations
CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_id TEXT NOT NULL,
  name_en TEXT NOT NULL,
  region TEXT NOT NULL,
  tagline_id TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  description_id TEXT NOT NULL,
  description_en TEXT NOT NULL,
  activities_id TEXT[] NOT NULL DEFAULT '{}',
  activities_en TEXT[] NOT NULL DEFAULT '{}',
  travel_info_id TEXT NOT NULL DEFAULT '',
  travel_info_en TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL,
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_destinations_published ON public.destinations(is_published, is_featured);

CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. packages
CREATE TABLE IF NOT EXISTS public.packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_id TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  overview_id TEXT NOT NULL,
  overview_en TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  duration_nights INTEGER NOT NULL CHECK (duration_nights >= 0),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'moderate', 'challenging')),
  price_idr BIGINT NOT NULL CHECK (price_idr > 0),
  price_usd NUMERIC(10, 2) NOT NULL CHECK (price_usd > 0),
  max_participants INTEGER NOT NULL CHECK (max_participants > 0),
  meeting_point_id TEXT NOT NULL DEFAULT '',
  meeting_point_en TEXT NOT NULL DEFAULT '',
  included_id TEXT[] NOT NULL DEFAULT '{}',
  included_en TEXT[] NOT NULL DEFAULT '{}',
  excluded_id TEXT[] NOT NULL DEFAULT '{}',
  excluded_en TEXT[] NOT NULL DEFAULT '{}',
  preparation_id TEXT[] NOT NULL DEFAULT '{}',
  preparation_en TEXT[] NOT NULL DEFAULT '{}',
  guidelines_id TEXT[] NOT NULL DEFAULT '{}',
  guidelines_en TEXT[] NOT NULL DEFAULT '{}',
  cover_image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_packages_destination ON public.packages(destination_id);
CREATE INDEX IF NOT EXISTS idx_packages_published ON public.packages(is_published, is_featured);

CREATE TRIGGER trg_packages_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. package_images
CREATE TABLE IF NOT EXISTS public.package_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_id TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_package_images_pkg ON public.package_images(package_id, sort_order);

-- 5. itineraries
CREATE TABLE IF NOT EXISTS public.itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number > 0),
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_id TEXT NOT NULL,
  description_en TEXT NOT NULL,
  meals TEXT,
  accommodation_id TEXT,
  accommodation_en TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (package_id, day_number)
);

-- 6. package_departures
CREATE TABLE IF NOT EXISTS public.package_departures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  departure_date DATE NOT NULL,
  total_capacity INTEGER NOT NULL CHECK (total_capacity > 0),
  reserved_seats INTEGER NOT NULL DEFAULT 0 CHECK (reserved_seats >= 0),
  booked_seats INTEGER NOT NULL DEFAULT 0 CHECK (booked_seats >= 0),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_departure_capacity CHECK (reserved_seats + booked_seats <= total_capacity),
  UNIQUE (package_id, departure_date)
);

CREATE INDEX IF NOT EXISTS idx_departures_package_date ON public.package_departures(package_id, departure_date);

CREATE TRIGGER trg_departures_updated_at
  BEFORE UPDATE ON public.package_departures
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. bookings (guest bookings allowed: user_id is nullable)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE RESTRICT,
  departure_id UUID NOT NULL REFERENCES public.package_departures(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_whatsapp TEXT NOT NULL,
  emergency_contact TEXT,
  participant_count INTEGER NOT NULL CHECK (participant_count > 0),
  currency TEXT NOT NULL CHECK (currency IN ('IDR', 'USD')),
  unit_price NUMERIC(14, 2) NOT NULL CHECK (unit_price > 0),
  total_price NUMERIC(14, 2) NOT NULL CHECK (total_price > 0),
  special_requests TEXT,
  booking_status TEXT NOT NULL DEFAULT 'pending_payment'
    CHECK (booking_status IN ('pending_payment', 'confirmed', 'cancelled', 'completed')),
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'under_review', 'verified', 'rejected')),
  expires_at TIMESTAMPTZ NOT NULL,
  confirmed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(booking_status, payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_expires ON public.bookings(expires_at) WHERE booking_status = 'pending_payment';

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. booking_participants
CREATE TABLE IF NOT EXISTS public.booking_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  nationality TEXT,
  dietary_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_participants_booking ON public.booking_participants(booking_id);

-- 9. payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL CHECK (currency IN ('IDR', 'USD')),
  bank_name TEXT,
  account_holder TEXT,
  transfer_date DATE,
  proof_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'under_review', 'verified', 'rejected')),
  rejection_reason TEXT,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. gallery
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  caption_id TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  alt_id TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Wildlife',
  image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_gallery_updated_at
  BEFORE UPDATE ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. journal_categories
CREATE TABLE IF NOT EXISTS public.journal_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_id TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. journal_posts
CREATE TABLE IF NOT EXISTS public.journal_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.journal_categories(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'Editorial Team',
  cover_image_url TEXT NOT NULL,
  reading_time_minutes INTEGER NOT NULL DEFAULT 5 CHECK (reading_time_minutes > 0),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_posts_published ON public.journal_posts(is_published, published_at DESC);

CREATE TRIGGER trg_journal_posts_updated_at
  BEFORE UPDATE ON public.journal_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. journal_translations
CREATE TABLE IF NOT EXISTS public.journal_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.journal_posts(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('id', 'en')),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, locale)
);

CREATE TRIGGER trg_journal_translations_updated_at
  BEFORE UPDATE ON public.journal_translations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. conservation_programs
CREATE TABLE IF NOT EXISTS public.conservation_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_id TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  content_id TEXT NOT NULL,
  content_en TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Education',
  cover_image_url TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_conservation_programs_updated_at
  BEFORE UPDATE ON public.conservation_programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. conservation_contributions
CREATE TABLE IF NOT EXISTS public.conservation_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.conservation_programs(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  contributor_name TEXT NOT NULL,
  amount_idr BIGINT NOT NULL CHECK (amount_idr > 0),
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('id', 'en')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL DEFAULT 'WAKMIN TRIP',
  full_brand_name TEXT NOT NULL DEFAULT 'WAKMIN TRIP – ORANGUTAN SUMATERA JELAJAH',
  tagline_id TEXT NOT NULL DEFAULT 'Into the Wild, Beyond the Ordinary.',
  tagline_en TEXT NOT NULL DEFAULT 'Into the Wild, Beyond the Ordinary.',
  contact_email TEXT NOT NULL DEFAULT 'hello@wakmintrip.com',
  whatsapp_number TEXT NOT NULL DEFAULT '+6281200000000',
  instagram_url TEXT,
  youtube_url TEXT,
  address_id TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account_number TEXT NOT NULL DEFAULT '',
  bank_account_holder TEXT NOT NULL DEFAULT '',
  bank_branch TEXT,
  default_locale TEXT NOT NULL DEFAULT 'en' CHECK (default_locale IN ('id', 'en')),
  seo_title_id TEXT NOT NULL DEFAULT '',
  seo_title_en TEXT NOT NULL DEFAULT '',
  seo_description_id TEXT NOT NULL DEFAULT '',
  seo_description_en TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 18. booking_access_tokens (for secure guest booking access)
CREATE TABLE IF NOT EXISTS public.booking_access_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_tokens_booking ON public.booking_access_tokens(booking_id);
