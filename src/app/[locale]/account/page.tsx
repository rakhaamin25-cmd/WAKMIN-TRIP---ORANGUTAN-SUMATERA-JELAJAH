import React from 'react';
import NextLink from 'next/link';
import { redirect } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getCurrentUserProfile } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { Badge } from '@/components/ui/Badge';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Booking, Locale } from '@/types/database';

export default async function CustomerAccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect(`/${locale}/auth/login`);
  }

  const navT = await getTranslations({ locale, namespace: 'nav' });
  const bT = await getTranslations({ locale, namespace: 'booking' });

  let bookings: Booking[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('bookings')
      .select('*, package:packages(*), departure:package_departures(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    bookings = (data ?? []) as Booking[];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-forest/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orangutan">
            {navT('account')}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-forest">
            {profile.full_name || profile.email}
          </h1>
          <p className="text-sm text-charcoal/70">{profile.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {profile.role === 'admin' ? (
            <NextLink
              href="/admin"
              className="rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-jungle"
            >
              {locale === 'id' ? 'Buka Dasbor Admin' : 'Open Admin Dashboard'}
            </NextLink>
          ) : null}
          <SignOutButton label={navT('logout')} />
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            {locale === 'id' ? 'Riwayat Pemesanan Saya' : 'My Trip Reservations'}
          </h2>
          <Link
            href="/booking"
            className="rounded-xl bg-orangutan px-4 py-2 text-xs font-semibold text-white hover:bg-[#9E6436]"
          >
            {locale === 'id' ? '+ Pemesanan Baru' : '+ New Booking'}
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-forest/12 bg-sage/30 p-10 text-center">
            <p className="text-sm text-charcoal/80">
              {locale === 'id'
                ? 'Anda belum memiliki pemesanan di akun ini.'
                : 'You do not have any bookings on this account yet.'}
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-flex rounded-xl bg-forest px-5 py-2.5 text-xs font-semibold text-white"
            >
              {locale === 'id' ? 'Jelajahi Paket Wisata' : 'Browse Tour Packages'}
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-forest/12 bg-white p-6 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-forest">
                      {booking.booking_code}
                    </span>
                    <Badge
                      variant={
                        booking.booking_status === 'confirmed'
                          ? 'success'
                          : booking.booking_status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {bT(`statusLabels.${booking.booking_status}`)}
                    </Badge>
                    <Badge variant="cream">
                      {bT(`paymentStatusLabels.${booking.payment_status}`)}
                    </Badge>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-forest">
                    {booking.package
                      ? locale === 'id'
                        ? booking.package.title_id
                        : booking.package.title_en
                      : 'Sumatra Expedition'}
                  </h3>
                  <p className="mt-1 text-xs text-charcoal/75">
                    {booking.departure
                      ? formatDisplayDate(booking.departure.departure_date, locale)
                      : ''}{' '}
                    · {booking.participant_count}{' '}
                    {locale === 'id' ? 'peserta' : 'participants'} ·{' '}
                    <strong>
                      {formatCurrency(booking.total_price, booking.currency, locale)}
                    </strong>
                  </p>
                </div>

                <Link
                  href={`/booking/payment/${booking.booking_code}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-jungle"
                >
                  {locale === 'id' ? 'Lihat / Bayar' : 'View / Pay'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
