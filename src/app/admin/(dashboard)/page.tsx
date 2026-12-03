import React from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
} from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { Badge } from '@/components/ui/Badge';
import { AdminOverviewCharts } from '@/components/admin/AdminOverviewCharts';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Booking, Payment } from '@/types/database';

export default async function AdminOverviewPage() {
  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="rounded-2xl border border-forest/15 bg-white p-8">
        <h1 className="font-serif text-2xl font-bold text-forest">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-sm text-charcoal/75">
          Supabase service role key is required to load live admin analytics.
        </p>
      </div>
    );
  }

  const admin = createAdminClient();
  await admin.rpc('release_expired_bookings');

  const [bookingsRes, paymentsRes, customersRes] = await Promise.all([
    admin
      .from('bookings')
      .select('*, package:packages(title_en)')
      .order('created_at', { ascending: false }),
    admin.from('payments').select('*').eq('status', 'verified'),
    admin.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
  ]);

  const bookings = (bookingsRes.data ?? []) as Array<
    Booking & { package?: { title_en?: string } | null }
  >;
  const verifiedPayments = (paymentsRes.data ?? []) as Payment[];

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(
    (b) => b.booking_status === 'pending_payment'
  ).length;
  const confirmedBookings = bookings.filter(
    (b) => b.booking_status === 'confirmed' || b.booking_status === 'completed'
  ).length;

  const verifiedRevenueIdr = verifiedPayments.reduce((sum, p) => {
    const val = Number(p.amount || 0);
    return sum + (p.currency === 'USD' ? val * 15500 : val);
  }, 0);

  const uniqueGuestEmails = new Set(bookings.map((b) => b.customer_email));
  const totalCustomers = Math.max(
    customersRes.count ?? 0,
    uniqueGuestEmails.size
  );

  // Aggregate trends by month
  const monthMap = new Map<string, { month: string; bookings: number; revenueM: number }>();
  for (const b of bookings) {
    const m = b.created_at.slice(0, 7);
    const prev = monthMap.get(m) ?? { month: m, bookings: 0, revenueM: 0 };
    prev.bookings += 1;
    if (b.payment_status === 'verified') {
      const idr = b.currency === 'USD' ? Number(b.total_price) * 15500 : Number(b.total_price);
      prev.revenueM += Math.round(idr / 1_000_000);
    }
    monthMap.set(m, prev);
  }
  const trends = Array.from(monthMap.values()).slice(-6);

  const pkgMap = new Map<string, number>();
  for (const b of bookings) {
    const name = b.package?.title_en ?? 'Expedition';
    pkgMap.set(name, (pkgMap.get(name) ?? 0) + 1);
  }
  const popularPackages = Array.from(pkgMap.entries())
    .map(([name, count]) => ({ name: name.slice(0, 26), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const stats = [
    {
      label: 'Total Bookings',
      value: String(totalBookings),
      icon: CalendarCheck,
    },
    {
      label: 'Pending Bookings',
      value: String(pendingBookings),
      icon: Clock,
    },
    {
      label: 'Confirmed Bookings',
      value: String(confirmedBookings),
      icon: CheckCircle2,
    },
    {
      label: 'Verified Revenue (Est. IDR)',
      value: formatCurrency(verifiedRevenueIdr, 'IDR', 'en'),
      icon: DollarSign,
    },
    {
      label: 'Total Customers',
      value: String(totalCustomers),
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Real-time reservations, verified manual transfers, and package demand.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-forest/12 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-charcoal/70">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-orangutan" />
              </div>
              <p className="mt-3 font-serif text-2xl font-bold text-forest">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <AdminOverviewCharts
        trends={trends.length > 0 ? trends : [{ month: 'Current', bookings: 0, revenueM: 0 }]}
        popularPackages={
          popularPackages.length > 0
            ? popularPackages
            : [{ name: 'No bookings yet', count: 0 }]
        }
      />

      <div className="rounded-2xl border border-forest/12 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-forest">
            Recent Bookings
          </h2>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold text-orangutan hover:underline"
          >
            View All Bookings →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-forest/10 text-xs uppercase text-charcoal/65">
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {bookings.slice(0, 8).map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-forest">
                    {b.booking_code}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-forest">{b.customer_name}</p>
                    <p className="text-xs text-charcoal/65">{b.customer_email}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {b.package?.title_en ?? '-'}
                  </td>
                  <td className="py-3 pr-4 font-medium">
                    {formatCurrency(b.total_price, b.currency, 'en')}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        b.booking_status === 'confirmed'
                          ? 'success'
                          : b.booking_status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {b.booking_status}
                    </Badge>
                  </td>
                  <td className="py-3 text-xs text-charcoal/65">
                    {formatDisplayDate(b.created_at, 'en')}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-charcoal/65">
                    No bookings recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
