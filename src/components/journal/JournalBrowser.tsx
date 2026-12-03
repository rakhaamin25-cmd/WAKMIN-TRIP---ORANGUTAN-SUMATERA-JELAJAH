'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Input, Select } from '@/components/ui/Input';
import { formatDisplayDate } from '@/lib/utils/format';
import type { JournalCategory, JournalPost, Locale } from '@/types/database';

export function JournalBrowser({
  posts,
  categories,
  locale,
}: {
  posts: JournalPost[];
  categories: JournalCategory[];
  locale: Locale;
}) {
  const t = useTranslations('journal');
  const common = useTranslations('common');
  const [query, setQuery] = useState('');
  const [categorySlug, setCategorySlug] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (categorySlug && post.category?.slug !== categorySlug) return false;
      const tr =
        post.translations?.find((x) => x.locale === locale) ??
        post.translations?.[0];
      if (!q) return true;
      return (
        (tr?.title ?? '').toLowerCase().includes(q) ||
        (tr?.excerpt ?? '').toLowerCase().includes(q)
      );
    });
  }, [posts, categorySlug, query, locale]);

  return (
    <div>
      <div className="mb-10 grid gap-4 rounded-2xl border border-forest/12 bg-sage/35 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-charcoal/50" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pl-10"
          />
        </div>
        <Select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
        >
          <option value="">{common('all')}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {locale === 'id' ? cat.name_id : cat.name_en}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => {
          const tr =
            post.translations?.find((x) => x.locale === locale) ??
            post.translations?.[0];
          return (
            <article
              key={post.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-white"
            >
              <Link
                href={`/journal/${post.slug}`}
                className="relative aspect-[16/10] bg-sage overflow-hidden"
              >
                <Image
                  src={post.cover_image_url}
                  alt={tr?.title ?? post.slug}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs text-charcoal/65">
                  <span className="font-semibold text-orangutan">
                    {post.category
                      ? locale === 'id'
                        ? post.category.name_id
                        : post.category.name_en
                      : 'Journal'}
                  </span>
                  <span>
                    {post.reading_time_minutes} {t('readTime')}
                  </span>
                </div>
                <Link href={`/journal/${post.slug}`} className="mt-3">
                  <h3 className="font-serif text-xl font-semibold text-forest hover:text-orangutan transition-colors">
                    {tr?.title ?? post.slug}
                  </h3>
                </Link>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal/80">
                  {tr?.excerpt ?? ''}
                </p>
                <div className="mt-4 border-t border-forest/10 pt-3 text-xs text-charcoal/65">
                  {t('by')} {post.author_name} ·{' '}
                  {post.published_at
                    ? formatDisplayDate(post.published_at, locale)
                    : ''}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
