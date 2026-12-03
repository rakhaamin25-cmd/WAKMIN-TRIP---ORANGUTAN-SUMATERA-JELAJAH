-- Migration 004: Supabase Storage Buckets & Security Policies

-- Public visual asset buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('package-images', 'package-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('destination-images', 'destination-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('gallery', 'gallery', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('journal', 'journal', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('conservation', 'conservation', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  -- Strictly PRIVATE payment proof bucket
  ('payment-proofs', 'payment-proofs', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Public read access ONLY for public buckets
CREATE POLICY "Public read for public media buckets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('package-images', 'destination-images', 'gallery', 'journal', 'conservation'));

-- Admin full management on public media buckets
CREATE POLICY "Admin writes public media buckets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('package-images', 'destination-images', 'gallery', 'journal', 'conservation')
    AND public.is_admin()
  );

CREATE POLICY "Admin updates public media buckets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('package-images', 'destination-images', 'gallery', 'journal', 'conservation')
    AND public.is_admin()
  );

CREATE POLICY "Admin deletes public media buckets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('package-images', 'destination-images', 'gallery', 'journal', 'conservation')
    AND public.is_admin()
  );

-- Private payment-proofs bucket: ONLY admin can read directly via RLS; uploads/signed URLs go through server routes
CREATE POLICY "Admin reads private payment proofs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-proofs' AND public.is_admin());
