import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import {
  PaymentsManager,
  type PaymentWithBooking,
} from '@/components/admin/PaymentsManager';

export default async function AdminPaymentsPage() {
  let payments: PaymentWithBooking[] = [];

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from('payments')
      .select('*, booking:bookings(*)')
      .order('updated_at', { ascending: false });
    payments = (data ?? []) as PaymentWithBooking[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Manual Payment Verification
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Inspect private transfer proofs via short-lived signed URLs and record verification or rejection audit details.
        </p>
      </div>
      <PaymentsManager initialPayments={payments} />
    </div>
  );
}
