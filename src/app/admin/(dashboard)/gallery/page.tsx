import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { GalleryManager } from '@/components/admin/GalleryManager';
import type { GalleryItem } from '@/types/database';

export default async function AdminGalleryPage() {
  let items: GalleryItem[] = [];
  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from('gallery')
      .select('*')
      .order('sort_order')
      .order('created_at', { ascending: false });
    items = (data ?? []) as GalleryItem[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Gallery Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Upload photography, manage bilingual captions, categorize, and remove images.
        </p>
      </div>
      <GalleryManager items={items} />
    </div>
  );
}
