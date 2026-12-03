'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Booking, Locale } from '@/types/database';

export function BookingLookupClient({ locale }: { locale: Locale }) {
  const t = useTranslations('booking');
  const [bookingCode, setBookingCode] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setBooking(null);

    try {
      const res = await fetch('/api/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingCode, token }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Booking not found.');
      } else {
        setBooking(json.booking as Booking);
      }
    } catch {
      setError('Network error while checking booking.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleLookup}
        className="space-y-5 rounded-2xl border border-forest/15 bg-white p-6 sm:p-8"
      >
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('bookingCode')} *
            </label>
            <Input
              required
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value)}
              placeholder="WAK-2026-00001"
              className="font-mono uppercase"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('accessToken')} *
            </label>
            <Input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Private token"
              className="font-mono"
            />
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" isLoading={loading}>
          {t('lookupButton')}
        </Button>
      </form>

      {booking ? (
        <div className="rounded-2xl border border-forest/15 bg-sage/35 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-lg font-bold text-forest">
                {booking.booking_code}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                {booking.package
                  ? locale === 'id'
                    ? booking.package.title_id
                    : booking.package.title_en
                  : 'Sumatra Expedition'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  booking.booking_status === 'confirmed'
                    ? 'success'
                    : booking.booking_status === 'cancelled'
                      ? 'danger'
                      : 'warning'
                }
              >
                {t(`statusLabels.${booking.booking_status}`)}
              </Badge>
              <Badge variant="cream">
                {t(`paymentStatusLabels.${booking.payment_status}`)}
              </Badge>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-forest/10 pt-5 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-charcoal/65">{t('departureLabel')}</p>
              <p className="font-semibold text-forest">
                {booking.departure
                  ? formatDisplayDate(booking.departure.departure_date, locale)
                  : '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal/65">{t('participantsLabel')}</p>
              <p className="font-semibold text-forest">
                {booking.participant_count}
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal/65">{t('totalAmount')}</p>
              <p className="font-semibold text-forest">
                {formatCurrency(booking.total_price, booking.currency, locale)}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href={`/booking/payment/${encodeURIComponent(booking.booking_code)}?token=${encodeURIComponent(token.trim())}`}
              className="inline-flex items-center rounded-xl bg-orangutan px-5 py-3 text-sm font-semibold text-white hover:bg-[#9E6436] transition-colors"
            >
              {t('proceedToPayment')}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
