import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { JournalManager } from '@/components/admin/JournalManager';
import type { JournalCategory, JournalPost } from '@/types/database';

export default async function AdminJournalPage() {
  let posts: JournalPost[] = [];
  let categories: JournalCategory[] = [];

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const [pRes, cRes] = await Promise.all([
      admin
        .from('journal_posts')
        .select('*, category:journal_categories(*), translations:journal_translations(*)')
        .order('created_at', { ascending: false }),
      admin.from('journal_categories').select('*').order('name_en'),
    ]);
    posts = (pRes.data ?? []) as JournalPost[];
    categories = (cRes.data ?? []) as JournalCategory[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Journal Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Author bilingual field notes and conservation stories in Indonesian and English.
        </p>
      </div>
      <JournalManager posts={posts} categories={categories} />
    </div>
  );
}
