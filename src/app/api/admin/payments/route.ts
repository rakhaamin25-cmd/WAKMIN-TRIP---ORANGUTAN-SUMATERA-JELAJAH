import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';

const verifyActionSchema = z.object({
  paymentId: z.string().uuid(),
  action: z.enum(['verify', 'reject']),
  rejectionReason: z.string().trim().max(500).optional().nullable(),
});

// Generate short-lived signed URL for private payment proof
export async function GET(req: NextRequest) {
  try {
    await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }

  const proofPath = req.nextUrl.searchParams.get('path');
  if (!proofPath) {
    return NextResponse.json({ error: 'Proof path required' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from('payment-proofs')
    .createSignedUrl(proofPath, 120); // 2-minute signed access only

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: 'Unable to generate secure signed URL.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ signedUrl: data.signedUrl });
}

export async function POST(req: NextRequest) {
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
    const parsed = verifyActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    if (
      parsed.data.action === 'reject' &&
      (!parsed.data.rejectionReason || parsed.data.rejectionReason.length < 3)
    ) {
      return NextResponse.json(
        { error: 'Rejection reason is required when rejecting payment.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin.rpc('verify_payment_atomic', {
      p_payment_id: parsed.data.paymentId,
      p_admin_id: adminProfile.id,
      p_action: parsed.data.action,
      p_rejection_reason: parsed.data.rejectionReason || null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to process action.' }, { status: 400 });
  }
}
