import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { GalleryLightbox } from '@/components/gallery/GalleryLightbox';
import { getPublishedGallery } from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'gallery' });
  const items = await getPublishedGallery();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <div className="mt-12">
        <GalleryLightbox items={items} locale={locale} />
      </div>
    </div>
  );
}
