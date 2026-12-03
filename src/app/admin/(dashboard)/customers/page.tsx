import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/format';
import type { Booking, Profile } from '@/types/database';

export default async function AdminCustomersPage() {
  let profiles: Profile[] = [];
  let bookings: Booking[] = [];

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const [pRes, bRes] = await Promise.all([
      admin.from('profiles').select('*').order('created_at', { ascending: false }),
      admin.from('bookings').select('*').order('created_at', { ascending: false }),
    ]);
    profiles = (pRes.data ?? []) as Profile[];
    bookings = (bRes.data ?? []) as Booking[];
  }

  // Group guest + registered bookings by email
  const customerMap = new Map<
    string,
    {
      name: string;
      email: string;
      whatsapp: string;
      registered: boolean;
      bookingCount: number;
      confirmedSpendIdr: number;
    }
  >();

  for (const p of profiles) {
    if (p.role === 'admin') continue;
    customerMap.set(p.email.toLowerCase(), {
      name: p.full_name || p.email,
      email: p.email,
      whatsapp: p.whatsapp || '-',
      registered: true,
      bookingCount: 0,
      confirmedSpendIdr: 0,
    });
  }

  for (const b of bookings) {
    const key = b.customer_email.toLowerCase();
    const entry = customerMap.get(key) ?? {
      name: b.customer_name,
      email: b.customer_email,
      whatsapp: b.customer_whatsapp,
      registered: Boolean(b.user_id),
      bookingCount: 0,
      confirmedSpendIdr: 0,
    };
    entry.bookingCount += 1;
    if (b.payment_status === 'verified') {
      const idr =
        b.currency === 'USD'
          ? Number(b.total_price) * 15500
          : Number(b.total_price);
      entry.confirmedSpendIdr += idr;
    }
    customerMap.set(key, entry);
  }

  const customers = Array.from(customerMap.values());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Customer Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Registered travelers and guest booking contacts with reservation history.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-forest/12 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-forest/10 bg-sage/35 text-xs uppercase text-charcoal/70">
              <th className="px-4 py-3.5">Traveler</th>
              <th className="px-4 py-3.5">WhatsApp</th>
              <th className="px-4 py-3.5">Account Type</th>
              <th className="px-4 py-3.5">Bookings</th>
              <th className="px-4 py-3.5">Verified Value (Est.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {customers.map((c) => (
              <tr key={c.email}>
                <td className="px-4 py-4">
                  <p className="font-semibold text-forest">{c.name}</p>
                  <p className="text-xs text-charcoal/65">{c.email}</p>
                </td>
                <td className="px-4 py-4 text-xs">{c.whatsapp}</td>
                <td className="px-4 py-4">
                  <Badge variant={c.registered ? 'sage' : 'cream'}>
                    {c.registered ? 'Registered' : 'Guest'}
                  </Badge>
                </td>
                <td className="px-4 py-4 font-semibold">{c.bookingCount}</td>
                <td className="px-4 py-4 font-semibold text-forest">
                  {formatCurrency(c.confirmedSpendIdr, 'IDR', 'en')}
                </td>
              </tr>
            ))}
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-charcoal/65">
                  No customers recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
