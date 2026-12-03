import { NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdminProfile } from '@/lib/auth/session';

export async function POST() {
  try {
    await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Supabase not configured' },
      { status: 503 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc('release_expired_bookings');
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ releasedCount: data ?? 0 });
}
