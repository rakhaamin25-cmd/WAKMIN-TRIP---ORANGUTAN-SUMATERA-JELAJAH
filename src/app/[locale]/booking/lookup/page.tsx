import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { BookingLookupClient } from '@/components/booking/BookingLookupClient';
import type { Locale } from '@/types/database';

export default async function BookingLookupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'booking' });

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={locale === 'id' ? 'Akses Tamu Aman' : 'Secure Guest Access'}
        title={t('lookupTitle')}
        subtitle={t('lookupSubtitle')}
      />
      <div className="mt-10">
        <BookingLookupClient locale={locale} />
      </div>
    </div>
  );
}
