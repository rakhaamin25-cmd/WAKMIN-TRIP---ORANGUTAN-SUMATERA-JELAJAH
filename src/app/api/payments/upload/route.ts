import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAuthorizedBooking } from '@/lib/services/booking-service';
import {
  paymentProofMetadataSchema,
  validateProofFile,
} from '@/lib/validations/schemas';
import { checkRateLimit, sanitizeFilename } from '@/lib/utils/security';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const rate = checkRateLimit(`payment-upload:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many upload attempts. Please wait before retrying.' },
      { status: 429 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Supabase storage is not configured.' },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('proofFile');
    const metadataRaw = {
      bookingCode: String(formData.get('bookingCode') ?? ''),
      token: formData.get('token') ? String(formData.get('token')) : null,
      bankName: String(formData.get('bankName') ?? ''),
      accountHolder: String(formData.get('accountHolder') ?? ''),
      transferDate: String(formData.get('transferDate') ?? ''),
      notes: formData.get('notes') ? String(formData.get('notes')) : null,
    };

    const parsed = paymentProofMetadataSchema.safeParse(metadataRaw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid payment form data.' },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Payment proof file is required.' },
        { status: 400 }
      );
    }

    const fileCheck = validateProofFile({ type: file.type, size: file.size });
    if (!fileCheck.valid) {
      return NextResponse.json({ error: fileCheck.error }, { status: 400 });
    }

    const { booking } = await getAuthorizedBooking(
      parsed.data.bookingCode,
      parsed.data.token
    );

    if (!booking) {
      return NextResponse.json(
        { error: 'Unauthorized or booking not found.' },
        { status: 403 }
      );
    }

    if (booking.booking_status === 'cancelled') {
      return NextResponse.json(
        { error: 'This booking has been cancelled or expired.' },
        { status: 409 }
      );
    }

    if (booking.payment_status === 'verified') {
      return NextResponse.json(
        { error: 'Payment for this booking is already verified.' },
        { status: 409 }
      );
    }

    const admin = createAdminClient();
    const safeName = sanitizeFilename(file.name || 'receipt');
    const storagePath = `${booking.booking_code}/${Date.now()}-${safeName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await admin.storage
      .from('payment-proofs')
      .upload(storagePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: 'Failed to store payment proof securely.' },
        { status: 500 }
      );
    }

    const latestPayment = (booking.payments ?? [])[0];
    if (latestPayment) {
      const { error: payErr } = await admin
        .from('payments')
        .update({
          bank_name: parsed.data.bankName,
          account_holder: parsed.data.accountHolder,
          transfer_date: parsed.data.transferDate,
          proof_path: storagePath,
          notes: parsed.data.notes || null,
          status: 'under_review',
          rejection_reason: null,
        })
        .eq('id', latestPayment.id);

      if (payErr) {
        return NextResponse.json(
          { error: 'Failed to update payment record.' },
          { status: 500 }
        );
      }
    } else {
      await admin.from('payments').insert({
        booking_id: booking.id,
        amount: booking.total_price,
        currency: booking.currency,
        bank_name: parsed.data.bankName,
        account_holder: parsed.data.accountHolder,
        transfer_date: parsed.data.transferDate,
        proof_path: storagePath,
        notes: parsed.data.notes || null,
        status: 'under_review',
      });
    }

    // Never verify automatically on upload; set to under_review for manual admin verification
    await admin
      .from('bookings')
      .update({ payment_status: 'under_review' })
      .eq('id', booking.id);

    return NextResponse.json({
      ok: true,
      paymentStatus: 'under_review',
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process payment upload.' },
      { status: 400 }
    );
  }
}
