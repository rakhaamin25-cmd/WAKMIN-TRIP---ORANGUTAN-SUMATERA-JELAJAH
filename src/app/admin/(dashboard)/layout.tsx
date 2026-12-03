import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/auth/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();

  if (!profile || profile.role !== 'admin') {
    redirect('/admin/login');
  }

  let pendingPaymentsCount = 0;
  let unreadMessagesCount = 0;

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const [payRes, msgRes] = await Promise.all([
      admin
        .from('payments')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'under_review'),
      admin
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new'),
    ]);
    pendingPaymentsCount = payRes.count ?? 0;
    unreadMessagesCount = msgRes.count ?? 0;
  }

  return (
    <AdminShell
      profile={profile}
      pendingPaymentsCount={pendingPaymentsCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      {children}
    </AdminShell>
  );
}
