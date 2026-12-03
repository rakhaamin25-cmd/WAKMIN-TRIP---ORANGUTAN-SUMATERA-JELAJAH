import React from 'react';
import { getSiteSettings } from '@/lib/data/public-queries';
import { SettingsManager } from '@/components/admin/SettingsManager';

export default async function AdminWebsiteSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Website Settings
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Configure brand identity, contact details, social links, default locale, and SEO metadata.
        </p>
      </div>
      <SettingsManager initialSettings={settings} mode="website" />
    </div>
  );
}
