import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { DestinationsManager } from '@/components/admin/DestinationsManager';
import type { Destination } from '@/types/database';

export default async function AdminDestinationsPage() {
  let destinations: Destination[] = [];
  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from('destinations')
      .select('*')
      .order('name_en');
    destinations = (data ?? []) as Destination[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Destination Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Manage Sumatra destinations, descriptions, photography, and visibility.
        </p>
      </div>
      <DestinationsManager destinations={destinations} />
    </div>
  );
}
