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

    if (body.kind === 'departure') {
      const { data, error } = await admin
        .from('package_departures')
        .insert({
          package_id: body.package_id,
          departure_date: body.departure_date,
          total_capacity: Number(body.total_capacity),
          status: 'open',
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data }, { status: 201 });
    }

    if (body.kind === 'itinerary') {
      const { data, error } = await admin
        .from('itineraries')
        .upsert(
          {
            package_id: body.package_id,
            day_number: Number(body.day_number),
            title_id: body.title_id,
            title_en: body.title_en,
            description_id: body.description_id,
            description_en: body.description_en,
            meals: body.meals || null,
            accommodation_id: body.accommodation_id || null,
            accommodation_en: body.accommodation_en || null,
          },
          { onConflict: 'package_id,day_number' }
        )
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data }, { status: 201 });
    }

    const { data, error } = await admin
      .from('packages')
      .insert({
        slug: body.slug,
        destination_id: body.destination_id || null,
        title_id: body.title_id,
        title_en: body.title_en,
        subtitle_id: body.subtitle_id,
        subtitle_en: body.subtitle_en,
        overview_id: body.overview_id,
        overview_en: body.overview_en,
        duration_days: Number(body.duration_days),
        duration_nights: Number(body.duration_nights),
        difficulty: body.difficulty,
        price_idr: Number(body.price_idr),
        price_usd: Number(body.price_usd),
        max_participants: Number(body.max_participants),
        meeting_point_id: body.meeting_point_id || '',
        meeting_point_en: body.meeting_point_en || '',
        included_id: body.included_id ?? [],
        included_en: body.included_en ?? [],
        excluded_id: body.excluded_id ?? [],
        excluded_en: body.excluded_en ?? [],
        preparation_id: body.preparation_id ?? [],
        preparation_en: body.preparation_en ?? [],
        guidelines_id: body.guidelines_id ?? [],
        guidelines_en: body.guidelines_en ?? [],
        cover_image_url: body.cover_image_url || '/images/orangutan-canopy.svg',
        is_featured: Boolean(body.is_featured),
        is_published: Boolean(body.is_published),
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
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
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    const admin = createAdminClient();
    const { data, error } = await admin
      .from('packages')
      .update(fields)
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Update failed.' }, { status: 400 });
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
  const kind = req.nextUrl.searchParams.get('kind');
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const admin = createAdminClient();
  const table = kind === 'departure' ? 'package_departures' : 'packages';
  const { error } = await admin.from(table).delete().eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
