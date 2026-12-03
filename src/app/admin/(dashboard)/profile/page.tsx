import React from 'react';
import { requireAdminProfile } from '@/lib/auth/session';
import { AdminProfileForm } from '@/components/admin/AdminProfileForm';

export default async function AdminProfilePage() {
  const profile = await requireAdminProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Admin Profile
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Manage your administrator account details used for verification audit logs.
        </p>
      </div>
      <AdminProfileForm profile={profile} />
    </div>
  );
}
