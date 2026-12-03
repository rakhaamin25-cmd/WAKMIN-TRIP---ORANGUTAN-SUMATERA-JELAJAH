import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { DestinationsBrowser } from '@/components/destinations/DestinationsBrowser';
import { getPublishedDestinations } from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'destinations' });
  const destinations = await getPublishedDestinations();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <div className="mt-12">
        <DestinationsBrowser destinations={destinations} locale={locale} />
      </div>
    </div>
  );
}
