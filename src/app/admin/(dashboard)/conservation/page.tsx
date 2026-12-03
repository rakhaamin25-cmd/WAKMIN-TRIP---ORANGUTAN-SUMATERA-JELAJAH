import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { ConservationManager } from '@/components/admin/ConservationManager';
import type { ConservationProgram } from '@/types/database';

export default async function AdminConservationPage() {
  let programs: ConservationProgram[] = [];
  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from('conservation_programs')
      .select('*')
      .order('sort_order');
    programs = (data ?? []) as ConservationProgram[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Conservation Content Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Manage bilingual conservation education topics, visitor guidelines, and imagery.
        </p>
      </div>
      <ConservationManager programs={programs} />
    </div>
  );
}
