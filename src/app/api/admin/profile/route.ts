import { NextRequest, NextResponse } from 'next/server';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';

export async function PATCH(req: NextRequest) {
  let profile;
  try {
    profile = await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('profiles')
      .update({
        full_name: body.full_name,
        phone: body.phone || null,
        whatsapp: body.whatsapp || null,
      })
      .eq('id', profile.id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Profile update failed' }, { status: 400 });
  }
}
