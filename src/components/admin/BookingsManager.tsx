'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Input';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Booking } from '@/types/database';

export function BookingsManager({ initialBookings }: { initialBookings: Booking[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialBookings.filter((b) => {
      if (statusFilter && b.booking_status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.booking_code.toLowerCase().includes(q) ||
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q)
      );
    });
  }, [initialBookings, search, statusFilter]);

  const handleAction = async (
    bookingId: string,
    action: 'confirm' | 'cancel' | 'complete'
  ) => {
    setBusyId(bookingId);
    setError(null);
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to update booking');
      } else {
        router.refresh();
      }
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 rounded-2xl border border-forest/12 bg-white p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-charcoal/50" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking code, customer name, or email..."
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending_payment">Pending Payment</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-forest/12 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-forest/10 bg-sage/35 text-xs uppercase text-charcoal/70">
              <th className="px-4 py-3.5">Booking</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Package & Date</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {filtered.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-4 font-mono text-xs font-bold text-forest">
                  {b.booking_code}
                </td>
                <td className="px-4 py-4">
                  <p className="font-semibold text-forest">{b.customer_name}</p>
                  <p className="text-xs text-charcoal/65">{b.customer_email}</p>
                  <p className="text-xs text-charcoal/65">{b.customer_whatsapp}</p>
                </td>
                <td className="px-4 py-4 text-xs">
                  <p className="font-medium text-forest">
                    {b.package?.title_en ?? '-'}
                  </p>
                  <p className="text-charcoal/65">
                    {b.departure
                      ? formatDisplayDate(b.departure.departure_date, 'en')
                      : '-'}{' '}
                    · {b.participant_count} pax
                  </p>
                </td>
                <td className="px-4 py-4 font-semibold text-forest">
                  {formatCurrency(b.total_price, b.currency, 'en')}
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-col gap-1">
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
                    <Badge variant="cream">{b.payment_status}</Badge>
                  </div>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {b.booking_status === 'pending_payment' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={busyId === b.id}
                        onClick={() => handleAction(b.id, 'confirm')}
                      >
                        Confirm
                      </Button>
                    ) : null}
                    {b.booking_status === 'confirmed' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busyId === b.id}
                        onClick={() => handleAction(b.id, 'complete')}
                      >
                        Complete
                      </Button>
                    ) : null}
                    {b.booking_status !== 'cancelled' &&
                    b.booking_status !== 'completed' ? (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busyId === b.id}
                        onClick={() => handleAction(b.id, 'cancel')}
                      >
                        Cancel
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-charcoal/65">
                  No matching bookings found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
