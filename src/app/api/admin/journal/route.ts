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

    if (body.kind === 'category') {
      const { data, error } = await admin
        .from('journal_categories')
        .insert({
          slug: body.slug,
          name_id: body.name_id,
          name_en: body.name_en,
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data }, { status: 201 });
    }

    const { data: post, error: postErr } = await admin
      .from('journal_posts')
      .insert({
        slug: body.slug,
        category_id: body.category_id || null,
        author_name: body.author_name || 'Wakmin Editorial',
        author_role: body.author_role || 'Field Team',
        cover_image_url: body.cover_image_url || '/images/journal-habitat.svg',
        reading_time_minutes: Number(body.reading_time_minutes || 5),
        is_featured: Boolean(body.is_featured),
        is_published: Boolean(body.is_published),
        published_at: body.is_published ? new Date().toISOString() : null,
      })
      .select('*')
      .single();

    if (postErr || !post) {
      return NextResponse.json(
        { error: postErr?.message ?? 'Failed to create post' },
        { status: 400 }
      );
    }

    const translations = [
      {
        post_id: post.id,
        locale: 'en',
        title: body.title_en,
        excerpt: body.excerpt_en,
        content: body.content_en,
        seo_title: body.seo_title_en || body.title_en,
        seo_description: body.seo_description_en || body.excerpt_en,
      },
      {
        post_id: post.id,
        locale: 'id',
        title: body.title_id,
        excerpt: body.excerpt_id,
        content: body.content_id,
        seo_title: body.seo_title_id || body.title_id,
        seo_description: body.seo_description_id || body.excerpt_id,
      },
    ];

    const { error: trErr } = await admin
      .from('journal_translations')
      .insert(translations);

    if (trErr) {
      return NextResponse.json({ error: trErr.message }, { status: 400 });
    }

    return NextResponse.json({ data: post }, { status: 201 });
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
    const { id, is_published } = body;
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const admin = createAdminClient();
    const updateData: Record<string, unknown> = {
      is_published: Boolean(is_published),
    };
    if (is_published) {
      updateData.published_at = new Date().toISOString();
    }

    const { data, error } = await admin
      .from('journal_posts')
      .update(updateData)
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
  const { error } = await admin.from('journal_posts').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
