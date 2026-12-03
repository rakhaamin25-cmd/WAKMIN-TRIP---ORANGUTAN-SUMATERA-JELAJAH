import { NextRequest, NextResponse } from 'next/server';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const { id, ...fields } = body;
    const admin = createAdminClient();
    const targetId = id || '00000000-0000-0000-0000-000000000001';

    const { data, error } = await admin
      .from('site_settings')
      .upsert({ id: targetId, ...fields })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 400 });
  }
}
