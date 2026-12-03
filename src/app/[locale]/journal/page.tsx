import React from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { JournalBrowser } from '@/components/journal/JournalBrowser';
import {
  getJournalCategories,
  getPublishedJournalPosts,
} from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function JournalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'journal' });
  const [posts, categories] = await Promise.all([
    getPublishedJournalPosts(),
    getJournalCategories(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <div className="mt-12">
        <JournalBrowser posts={posts} categories={categories} locale={locale} />
      </div>
    </div>
  );
}
