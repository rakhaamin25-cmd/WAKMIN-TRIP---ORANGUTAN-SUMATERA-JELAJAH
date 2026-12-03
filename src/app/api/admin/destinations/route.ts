import { NextRequest, NextResponse } from 'next/server';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';

export async function POST(req: NextRequest) {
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
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('destinations')
      .insert({
        slug: body.slug,
        name_id: body.name_id,
        name_en: body.name_en,
        region: body.region,
        tagline_id: body.tagline_id,
        tagline_en: body.tagline_en,
        description_id: body.description_id,
        description_en: body.description_en,
        activities_id: body.activities_id ?? [],
        activities_en: body.activities_en ?? [],
        travel_info_id: body.travel_info_id ?? '',
        travel_info_en: body.travel_info_en ?? '',
        cover_image_url: body.cover_image_url || '/images/dest-bukit-lawang.svg',
        is_featured: Boolean(body.is_featured),
        is_published: Boolean(body.is_published),
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
}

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
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('destinations')
      .update(fields)
      .eq('id', id)
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Update failed' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
  const admin = createAdminClient();
  const { error } = await admin.from('destinations').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
