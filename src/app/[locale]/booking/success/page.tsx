import React from 'react';
import { CheckCircle2, KeyRound, ShieldAlert } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/types/database';

export default async function BookingSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ code?: string; token?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const { code, token } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'booking' });

  const paymentHref =
    code && token
      ? `/booking/payment/${encodeURIComponent(code)}?token=${encodeURIComponent(token)}`
      : code
        ? `/booking/payment/${encodeURIComponent(code)}`
        : '/booking/lookup';

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="rounded-3xl border border-forest/15 bg-white p-8 sm:p-10 text-center shadow-sm">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-sage text-jungle">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-bold text-forest">
          {t('successTitle')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
          {t('successSubtitle')}
        </p>

        {code ? (
          <div className="mt-8 space-y-4 rounded-2xl border border-forest/12 bg-sage/35 p-6 text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/65">
                {t('bookingCode')}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-forest">
                {code}
              </p>
            </div>
            {token ? (
              <div className="border-t border-forest/10 pt-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal/65">
                  <KeyRound className="h-3.5 w-3.5 text-orangutan" />
                  {t('accessToken')}
                </p>
                <p className="mt-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-sm font-semibold text-forest border border-forest/15">
                  {token}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t('saveWarning')}</p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={paymentHref}
            className="inline-flex items-center justify-center rounded-xl bg-orangutan px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#9E6436] transition-colors"
          >
            {t('proceedToPayment')}
          </Link>
          <Link
            href="/booking/lookup"
            className="inline-flex items-center justify-center rounded-xl border border-forest/25 px-6 py-3.5 text-sm font-semibold text-forest hover:bg-sage transition-colors"
          >
            {t('lookupTitle')}
          </Link>
        </div>
      </div>
    </div>
  );
}
