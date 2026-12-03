import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Landmark,
  Lock,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/Badge';
import { PaymentUploadForm } from '@/components/payment/PaymentUploadForm';
import { getAuthorizedBooking } from '@/lib/services/booking-service';
import { getSiteSettings } from '@/lib/data/public-queries';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Locale } from '@/types/database';

export default async function BookingPaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale: rawLocale, code } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const { token } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'payment' });
  const bT = await getTranslations({ locale, namespace: 'booking' });

  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Lock className="mx-auto h-10 w-10 text-orangutan" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-forest">
          {locale === 'id'
            ? 'Database Belum Terkonfigurasi'
            : 'Database Not Configured'}
        </h1>
        <p className="mt-2 text-sm text-charcoal/80">
          {locale === 'id'
            ? 'Konfigurasikan variabel lingkungan Supabase terlebih dahulu untuk mengakses data pemesanan.'
            : 'Configure Supabase environment variables to view protected booking records.'}
        </p>
      </div>
    );
  }

  const [{ booking }, settings] = await Promise.all([
    getAuthorizedBooking(code, token),
    getSiteSettings(),
  ]);

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Lock className="mx-auto h-10 w-10 text-orangutan" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-forest">
          {locale === 'id'
            ? 'Akses Pemesanan Dilindungi'
            : 'Protected Booking Access'}
        </h1>
        <p className="mt-2 text-sm text-charcoal/80">
          {locale === 'id'
            ? 'Pemesanan tidak ditemukan atau diperlukan token akses pribadi / login akun pemilik.'
            : 'Booking not found or a valid private access token / owner sign-in is required.'}
        </p>
        <Link
          href="/booking/lookup"
          className="mt-6 inline-flex rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white"
        >
          {bT('lookupTitle')}
        </Link>
      </div>
    );
  }

  const latestPayment = (booking.payments ?? [])[0];
  const canUpload =
    booking.booking_status !== 'cancelled' &&
    booking.payment_status !== 'verified' &&
    booking.payment_status !== 'under_review';

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-forest/10 pb-6">
        <div>
          <p className="font-mono text-sm font-bold text-orangutan">
            {booking.booking_code}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-forest">
            {t('title')}
          </h1>
          <p className="mt-2 text-sm text-charcoal/75">{t('subtitle')}</p>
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
            {bT(`statusLabels.${booking.booking_status}`)}
          </Badge>
          <Badge
            variant={
              booking.payment_status === 'verified'
                ? 'success'
                : booking.payment_status === 'rejected'
                  ? 'danger'
                  : booking.payment_status === 'under_review'
                    ? 'orangutan'
                    : 'cream'
            }
          >
            {bT(`paymentStatusLabels.${booking.payment_status}`)}
          </Badge>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Bank Details */}
          <div className="rounded-2xl bg-forest p-6 text-white">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-gold">
              <Landmark className="h-5 w-5" />
              {t('bankDetailsTitle')}
            </h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-sage/75">{t('bankName')}</dt>
                <dd className="font-semibold">{settings.bank_name}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-sage/75">{t('accountNumber')}</dt>
                <dd className="font-mono font-bold text-gold">
                  {settings.bank_account_number}
                </dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-sage/75">{t('accountHolder')}</dt>
                <dd className="font-semibold">{settings.bank_account_holder}</dd>
              </div>
              {settings.bank_branch ? (
                <div className="flex justify-between">
                  <dt className="text-sage/75">{t('branch')}</dt>
                  <dd>{settings.bank_branch}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {/* Booking Amount & Expiry */}
          <div className="rounded-2xl border border-forest/12 bg-cream/55 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/65">
              {t('amountDue')}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-forest">
              {formatCurrency(booking.total_price, booking.currency, locale)}
            </p>
            <p className="mt-3 text-xs text-charcoal/75">
              {booking.package
                ? locale === 'id'
                  ? booking.package.title_id
                  : booking.package.title_en
                : ''}{' '}
              ·{' '}
              {booking.departure
                ? formatDisplayDate(booking.departure.departure_date, locale)
                : ''}{' '}
              · {booking.participant_count}{' '}
              {locale === 'id' ? 'peserta' : 'participants'}
            </p>
            <p className="mt-4 border-t border-gold/40 pt-3 text-xs text-charcoal/75">
              {t('expiresAt')}:{' '}
              <strong>
                {formatDisplayDate(booking.expires_at, locale, 'dd MMM yyyy HH:mm')}
              </strong>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-forest/15 bg-white p-6 sm:p-8 lg:col-span-7">
          {booking.payment_status === 'verified' ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
              <CheckCircle2 className="h-8 w-8 text-emerald-700" />
              <h2 className="mt-3 font-serif text-xl font-semibold">
                {bT('paymentStatusLabels.verified')}
              </h2>
              <p className="mt-2 text-sm">{t('verifiedNotice')}</p>
            </div>
          ) : booking.payment_status === 'under_review' ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
              <Clock className="h-8 w-8 text-amber-700" />
              <h2 className="mt-3 font-serif text-xl font-semibold">
                {bT('paymentStatusLabels.under_review')}
              </h2>
              <p className="mt-2 text-sm">{t('underReviewNotice')}</p>
            </div>
          ) : booking.booking_status === 'cancelled' ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
              <AlertCircle className="h-8 w-8 text-red-700" />
              <h2 className="mt-3 font-serif text-xl font-semibold">
                {bT('statusLabels.cancelled')}
              </h2>
              <p className="mt-2 text-sm">
                {locale === 'id'
                  ? 'Reservasi ini telah dibatalkan atau kedaluwarsa. Silakan buat pemesanan baru.'
                  : 'This reservation has expired or been cancelled. Please create a new booking.'}
              </p>
            </div>
          ) : (
            <div>
              {booking.payment_status === 'rejected' ? (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
                  <p className="font-semibold">{t('reuploadTitle')}</p>
                  {latestPayment?.rejection_reason ? (
                    <p className="mt-1">
                      <strong>{t('rejectionReason')}:</strong>{' '}
                      {latestPayment.rejection_reason}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <h2 className="font-serif text-2xl font-semibold text-forest">
                {t('uploadTitle')}
              </h2>
              <div className="mt-6">
                {canUpload ? (
                  <PaymentUploadForm
                    bookingCode={booking.booking_code}
                    token={token}
                    locale={locale}
                  />
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
