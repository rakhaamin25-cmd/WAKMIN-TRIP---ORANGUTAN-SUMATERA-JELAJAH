import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { BookingForm } from '@/components/booking/BookingForm';
import { getPublishedPackages } from '@/lib/data/public-queries';
import { getCurrentUserProfile } from '@/lib/auth/session';
import type { Locale } from '@/types/database';

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ package?: string; departure?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: 'booking' });

  const [packages, currentUser] = await Promise.all([
    getPublishedPackages(),
    getCurrentUserProfile(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={locale === 'id' ? 'Reservasi Online' : 'Online Reservation'}
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <div className="mt-12">
        <BookingForm
          packages={packages}
          locale={locale}
          initialPackageSlug={query.package}
          initialDepartureId={query.departure}
          prefillUser={
            currentUser
              ? {
                  name: currentUser.full_name,
                  email: currentUser.email,
                  whatsapp: currentUser.whatsapp,
                }
              : null
          }
        />
      </div>
    </div>
  );
}
