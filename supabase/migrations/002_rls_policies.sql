-- Migration 002: Row Level Security (RLS) Policies

-- Helper function to check admin role securely
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Enable RLS on all 18 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_departures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conservation_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conservation_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_access_tokens ENABLE ROW LEVEL SECURITY;

-- 1. profiles
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own safe profile fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()))
    OR public.is_admin()
  );

-- 2. destinations
CREATE POLICY "Public reads published destinations"
  ON public.destinations FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admin manages destinations"
  ON public.destinations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. packages
CREATE POLICY "Public reads published packages"
  ON public.packages FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admin manages packages"
  ON public.packages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. package_images
CREATE POLICY "Public reads images of published packages"
  ON public.package_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.packages p
      WHERE p.id = package_images.package_id AND (p.is_published = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages package_images"
  ON public.package_images FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. itineraries
CREATE POLICY "Public reads itineraries of published packages"
  ON public.itineraries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.packages p
      WHERE p.id = itineraries.package_id AND (p.is_published = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages itineraries"
  ON public.itineraries FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6. package_departures
CREATE POLICY "Public reads departures of published packages"
  ON public.package_departures FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.packages p
      WHERE p.id = package_departures.package_id AND (p.is_published = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages departures"
  ON public.package_departures FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. bookings (strictly isolated: only owner or admin; guest bookings accessed via verified server token)
CREATE POLICY "Customer reads own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR public.is_admin()));

CREATE POLICY "Admin manages all bookings"
  ON public.bookings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 8. booking_participants
CREATE POLICY "Customer reads own booking participants"
  ON public.booking_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_participants.booking_id
        AND (b.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages booking participants"
  ON public.booking_participants FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9. payments
CREATE POLICY "Customer reads own payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id
        AND (b.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages all payments"
  ON public.payments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 10. gallery
CREATE POLICY "Public reads published gallery"
  ON public.gallery FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admin manages gallery"
  ON public.gallery FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 11. journal_categories
CREATE POLICY "Public reads journal categories"
  ON public.journal_categories FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin manages journal categories"
  ON public.journal_categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 12. journal_posts
CREATE POLICY "Public reads published journal posts"
  ON public.journal_posts FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admin manages journal posts"
  ON public.journal_posts FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 13. journal_translations
CREATE POLICY "Public reads published journal translations"
  ON public.journal_translations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.journal_posts jp
      WHERE jp.id = journal_translations.post_id
        AND (jp.is_published = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "Admin manages journal translations"
  ON public.journal_translations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 14. conservation_programs
CREATE POLICY "Public reads published conservation programs"
  ON public.conservation_programs FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admin manages conservation programs"
  ON public.conservation_programs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 15. conservation_contributions (admin only)
CREATE POLICY "Admin manages conservation contributions"
  ON public.conservation_contributions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 16. contact_messages (public insert allowed via server API, admin reads/updates)
CREATE POLICY "Admin manages contact messages"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 17. site_settings (public read for brand/contact/bank transfer display, admin write)
CREATE POLICY "Public reads site settings"
  ON public.site_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin updates site settings"
  ON public.site_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 18. booking_access_tokens (server-only via service role; admin read)
CREATE POLICY "Admin reads booking tokens"
  ON public.booking_access_tokens FOR SELECT
  USING (public.is_admin());
