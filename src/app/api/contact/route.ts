import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { contactMessageSchema } from '@/lib/validations/schemas';
import { checkRateLimit } from '@/lib/utils/security';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const rate = checkRateLimit(`contact:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before trying again.' },
      { status: 429 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          'Database is not configured yet. Please configure Supabase environment variables.',
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin.from('contact_messages').insert({
      name: parsed.data.name,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      locale: parsed.data.locale,
      status: 'new',
    });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to submit contact message.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process request.' },
      { status: 400 }
    );
  }
}
