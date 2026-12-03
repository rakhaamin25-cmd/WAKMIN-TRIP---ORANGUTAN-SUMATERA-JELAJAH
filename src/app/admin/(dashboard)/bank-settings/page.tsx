import React from 'react';
import { getSiteSettings } from '@/lib/data/public-queries';
import { SettingsManager } from '@/components/admin/SettingsManager';

export default async function AdminBankSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Bank Account Settings
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Bank transfer details displayed to guests and customers on manual payment pages.
        </p>
      </div>
      <SettingsManager initialSettings={settings} mode="bank" />
    </div>
  );
}
