import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentUserProfile } from '@/lib/auth/session';
import { createBookingSchema } from '@/lib/validations/schemas';
import {
  checkRateLimit,
  generateSecureToken,
  hashAccessToken,
} from '@/lib/utils/security';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const rate = checkRateLimit(`booking:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many booking attempts. Please wait a moment.' },
      { status: 429 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          'Supabase database is not configured. Please configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid booking fields.' },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUserProfile();
    const rawToken = generateSecureToken();
    const tokenHash = hashAccessToken(rawToken);

    const admin = createAdminClient();
    const { data, error } = await admin.rpc('create_booking_atomic', {
      p_user_id: currentUser?.id ?? null,
      p_package_id: parsed.data.packageId,
      p_departure_id: parsed.data.departureId,
      p_customer_name: parsed.data.customerName,
      p_customer_email: parsed.data.customerEmail,
      p_customer_whatsapp: parsed.data.customerWhatsapp,
      p_emergency_contact: parsed.data.emergencyContact || null,
      p_participant_count: parsed.data.participantCount,
      p_currency: parsed.data.currency,
      p_special_requests: parsed.data.specialRequests || null,
      p_token_hash: tokenHash,
      p_participants: parsed.data.participants ?? [],
    });

    if (error) {
      const msg = error.message || '';
      if (msg.includes('INSUFFICIENT_CAPACITY')) {
        return NextResponse.json(
          { error: 'Not enough seats remaining on this departure date.' },
          { status: 409 }
        );
      }
      if (msg.includes('EXCEEDS_MAX_GROUP_SIZE')) {
        return NextResponse.json(
          { error: 'Participant count exceeds maximum group capacity.' },
          { status: 400 }
        );
      }
      if (msg.includes('DEPARTURE_NOT_OPEN') || msg.includes('DEPARTURE_IN_PAST')) {
        return NextResponse.json(
          { error: 'Selected departure date is no longer open for booking.' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: 'Could not complete reservation. Please verify your selection.' },
        { status: 400 }
      );
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      return NextResponse.json(
        { error: 'Unexpected response while creating reservation.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        bookingId: row.booking_id,
        bookingCode: row.booking_code,
        unitPrice: row.unit_price,
        totalPrice: row.total_price,
        expiresAt: row.expires_at,
        accessToken: rawToken,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Invalid booking payload.' },
      { status: 400 }
    );
  }
}
