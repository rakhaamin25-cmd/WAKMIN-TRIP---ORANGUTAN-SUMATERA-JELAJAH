'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface TrendPoint {
  month: string;
  bookings: number;
  revenueM: number;
}

interface PackageStat {
  name: string;
  count: number;
}

export function AdminOverviewCharts({
  trends,
  popularPackages,
}: {
  trends: TrendPoint[];
  popularPackages: PackageStat[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-forest/12 bg-white p-6">
        <h3 className="font-serif text-lg font-semibold text-forest">
          Monthly Booking Trends
        </h3>
        <p className="mt-1 text-xs text-charcoal/65">
          Total reservations & verified IDR revenue (in millions)
        </p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EFE9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#303A35' }} />
              <YAxis tick={{ fontSize: 12, fill: '#303A35' }} />
              <Tooltip />
              <Bar dataKey="bookings" name="Bookings" fill="#173D30" radius={[6, 6, 0, 0]} />
              <Bar dataKey="revenueM" name="Verified (IDR M)" fill="#B77845" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-forest/12 bg-white p-6">
        <h3 className="font-serif text-lg font-semibold text-forest">
          Popular Tour Packages
        </h3>
        <p className="mt-1 text-xs text-charcoal/65">
          Bookings distribution across expedition packages
        </p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={popularPackages} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EFE9" />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#303A35' }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: '#303A35' }}
              />
              <Tooltip />
              <Bar dataKey="count" name="Bookings" fill="#285A43" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
