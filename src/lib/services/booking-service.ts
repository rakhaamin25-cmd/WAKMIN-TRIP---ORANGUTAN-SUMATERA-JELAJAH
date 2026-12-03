import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentUserProfile } from '@/lib/auth/session';
import { hashAccessToken } from '@/lib/utils/security';
import type { Booking } from '@/types/database';

export async function getAuthorizedBooking(
  bookingCode: string,
  rawToken?: string | null
): Promise<{ booking: Booking | null; authorizedBy: 'user' | 'admin' | 'token' | null }> {
  const adminClient = createAdminClient();
  const normalizedCode = bookingCode.trim().toUpperCase();

  // Release any expired holds prior to returning status
  await adminClient.rpc('release_expired_bookings');

  const { data: booking, error } = await adminClient
    .from('bookings')
    .select(
      `
      *,
      package:packages(*, destination:destinations(*)),
      departure:package_departures(*),
      payments(*),
      participants:booking_participants(*)
    `
    )
    .eq('booking_code', normalizedCode)
    .maybeSingle();

  if (error || !booking) {
    return { booking: null, authorizedBy: null };
  }

  // 1. Check authenticated user or admin
  const currentUser = await getCurrentUserProfile();
  if (currentUser) {
    if (currentUser.role === 'admin') {
      return { booking: booking as Booking, authorizedBy: 'admin' };
    }
    if (booking.user_id && booking.user_id === currentUser.id) {
      return { booking: booking as Booking, authorizedBy: 'user' };
    }
  }

  // 2. Check secure guest access token (never expose booking via code alone)
  if (!rawToken || rawToken.trim().length < 16) {
    return { booking: null, authorizedBy: null };
  }

  const tokenHash = hashAccessToken(rawToken.trim());
  const { data: tokenRecord } = await adminClient
    .from('booking_access_tokens')
    .select('*')
    .eq('booking_id', booking.id)
    .eq('token_hash', tokenHash)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (!tokenRecord) {
    return { booking: null, authorizedBy: null };
  }

  await adminClient
    .from('booking_access_tokens')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', tokenRecord.id);

  return { booking: booking as Booking, authorizedBy: 'token' };
}
