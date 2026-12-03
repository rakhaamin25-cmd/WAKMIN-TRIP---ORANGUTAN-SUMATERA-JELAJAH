import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { lookupBookingSchema } from '@/lib/validations/schemas';
import { getAuthorizedBooking } from '@/lib/services/booking-service';
import { checkRateLimit } from '@/lib/utils/security';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const rate = checkRateLimit(`lookup:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many lookup attempts. Please wait a minute.' },
      { status: 429 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = lookupBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid lookup credentials.' },
        { status: 400 }
      );
    }

    const { booking } = await getAuthorizedBooking(
      parsed.data.bookingCode,
      parsed.data.token
    );

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found or access token is invalid/expired.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json(
      { error: 'Invalid lookup request.' },
      { status: 400 }
    );
  }
}
