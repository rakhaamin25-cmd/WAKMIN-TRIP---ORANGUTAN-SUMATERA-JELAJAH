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

    if (body.kind === 'contribution') {
      const { data, error } = await admin
        .from('conservation_contributions')
        .insert({
          program_id: body.program_id || null,
          contributor_name: body.contributor_name,
          amount_idr: Number(body.amount_idr),
          notes: body.notes || null,
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data }, { status: 201 });
    }

    const { data, error } = await admin
      .from('conservation_programs')
      .insert({
        slug: body.slug,
        title_id: body.title_id,
        title_en: body.title_en,
        summary_id: body.summary_id,
        summary_en: body.summary_en,
        content_id: body.content_id,
        content_en: body.content_en,
        category: body.category || 'Education',
        cover_image_url: body.cover_image_url || '/images/conservation-rainforest.svg',
        is_published: body.is_published !== false,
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
      .from('conservation_programs')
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
  const { error } = await admin.from('conservation_programs').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
