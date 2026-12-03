import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';

const bookingStatusSchema = z.object({
  bookingId: z.string().uuid(),
  action: z.enum(['confirm', 'cancel', 'complete']),
});

export async function PATCH(req: NextRequest) {
  let adminProfile;
  try {
    adminProfile = await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = bookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const admin = createAdminClient();
    const { bookingId, action } = parsed.data;

    if (action === 'cancel') {
      const { error } = await admin.rpc('cancel_booking_atomic', {
        p_booking_id: bookingId,
        p_admin_id: adminProfile.id,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'confirm') {
      const { data: payment } = await admin
        .from('payments')
        .select('id')
        .eq('booking_id', bookingId)
        .limit(1)
        .maybeSingle();

      if (payment) {
        const { error } = await admin.rpc('verify_payment_atomic', {
          p_payment_id: payment.id,
          p_admin_id: adminProfile.id,
          p_action: 'verify',
          p_rejection_reason: null,
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
      } else {
        await admin
          .from('bookings')
          .update({
            booking_status: 'confirmed',
            confirmed_at: new Date().toISOString(),
          })
          .eq('id', bookingId);
      }
      return NextResponse.json({ ok: true });
    }

    const { error } = await admin
      .from('bookings')
      .update({
        booking_status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', bookingId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update booking.' }, { status: 400 });
  }
}
