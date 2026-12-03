import { NextRequest, NextResponse } from 'next/server';
import { requireAdminProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { sanitizeFilename } from '@/lib/utils/security';

const PUBLIC_BUCKETS = new Set([
  'package-images',
  'destination-images',
  'gallery',
  'journal',
  'conservation',
]);

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

export async function POST(req: NextRequest) {
  try {
    await requireAdminProfile();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const bucket = String(formData.get('bucket') ?? '');
    const file = formData.get('file');

    if (!PUBLIC_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: 'Invalid target bucket.' }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File is required.' }, { status: 400 });
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WebP, or SVG images are allowed.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be under 5 MB.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const path = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const bytes = await file.arrayBuffer();

    const { error } = await admin.storage.from(bucket).upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const {
      data: { publicUrl },
    } = admin.storage.from(bucket).getPublicUrl(path);

    return NextResponse.json({ url: publicUrl, path });
  } catch {
    return NextResponse.json({ error: 'Upload failed.' }, { status: 400 });
  }
}
