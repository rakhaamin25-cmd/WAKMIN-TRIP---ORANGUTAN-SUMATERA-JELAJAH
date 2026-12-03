import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { PackagesManager } from '@/components/admin/PackagesManager';
import type { Destination, TourPackage } from '@/types/database';

export default async function AdminPackagesPage() {
  let packages: TourPackage[] = [];
  let destinations: Destination[] = [];

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const [pkgRes, destRes] = await Promise.all([
      admin
        .from('packages')
        .select('*, departures:package_departures(*)')
        .order('created_at', { ascending: false }),
      admin.from('destinations').select('*').order('name_en'),
    ]);
    packages = (pkgRes.data ?? []) as TourPackage[];
    destinations = (destRes.data ?? []) as Destination[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Package Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Create expedition packages, upload photos, configure departure capacity, and control publication status.
        </p>
      </div>
      <PackagesManager packages={packages} destinations={destinations} />
    </div>
  );
}
