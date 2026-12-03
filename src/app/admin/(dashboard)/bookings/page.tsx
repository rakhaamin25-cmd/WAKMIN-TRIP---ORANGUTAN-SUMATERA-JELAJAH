import React from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { BookingsManager } from '@/components/admin/BookingsManager';
import type { Booking } from '@/types/database';

export default async function AdminBookingsPage() {
  let bookings: Booking[] = [];

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    await admin.rpc('release_expired_bookings');
    const { data } = await admin
      .from('bookings')
      .select('*, package:packages(*), departure:package_departures(*), payments(*)')
      .order('created_at', { ascending: false });
    bookings = (data ?? []) as Booking[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest">
          Booking Management
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Search reservations, confirm verified trips, cancel unpaid holds, and mark completed expeditions.
        </p>
      </div>
      <BookingsManager initialBookings={bookings} />
    </div>
  );
}
