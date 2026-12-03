import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { PackagesBrowser } from '@/components/packages/PackagesBrowser';
import {
  getPublishedDestinations,
  getPublishedPackages,
} from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function PackagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    destination?: string;
    duration?: string;
    difficulty?: string;
  }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const filters = await searchParams;
  const t = await getTranslations({ locale, namespace: 'packages' });

  const [packages, destinations] = await Promise.all([
    getPublishedPackages(),
    getPublishedDestinations(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <div className="mt-12">
        <PackagesBrowser
          packages={packages}
          destinations={destinations}
          locale={locale}
          initialFilters={filters}
        />
      </div>
    </div>
  );
}
