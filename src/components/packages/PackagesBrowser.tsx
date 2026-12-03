'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { PackageCard } from './PackageCard';
import { Input, Select } from '@/components/ui/Input';
import type { Destination, Locale, TourPackage } from '@/types/database';

export function PackagesBrowser({
  packages,
  destinations,
  locale,
  initialFilters,
}: {
  packages: TourPackage[];
  destinations: Destination[];
  locale: Locale;
  initialFilters?: {
    destination?: string;
    duration?: string;
    difficulty?: string;
  };
}) {
  const t = useTranslations('packages');
  const common = useTranslations('common');

  const [query, setQuery] = useState('');
  const [destinationSlug, setDestinationSlug] = useState(
    initialFilters?.destination ?? ''
  );
  const [difficulty, setDifficulty] = useState(initialFilters?.difficulty ?? '');
  const [durationFilter, setDurationFilter] = useState(
    initialFilters?.duration ?? ''
  );
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'duration'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = packages.filter((pkg) => {
      if (destinationSlug && pkg.destination?.slug !== destinationSlug) return false;
      if (difficulty && pkg.difficulty !== difficulty) return false;
      if (durationFilter === 'short' && pkg.duration_days > 2) return false;
      if (durationFilter === 'medium' && pkg.duration_days !== 3) return false;
      if (durationFilter === 'long' && pkg.duration_days < 4) return false;

      if (!q) return true;
      const title = (locale === 'id' ? pkg.title_id : pkg.title_en).toLowerCase();
      const subtitle = (locale === 'id' ? pkg.subtitle_id : pkg.subtitle_en).toLowerCase();
      return title.includes(q) || subtitle.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price_idr - b.price_idr;
      if (sortBy === 'price_desc') return b.price_idr - a.price_idr;
      if (sortBy === 'duration') return a.duration_days - b.duration_days;
      return Number(b.is_featured) - Number(a.is_featured);
    });
  }, [packages, destinationSlug, difficulty, durationFilter, query, locale, sortBy]);

  return (
    <div>
      <div className="mb-10 grid gap-4 rounded-2xl border border-forest/12 bg-sage/35 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-charcoal/50" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pl-10"
          />
        </div>

        <Select
          value={destinationSlug}
          onChange={(e) => setDestinationSlug(e.target.value)}
          aria-label={t('filterDestination')}
        >
          <option value="">
            {t('filterDestination')}: {common('all')}
          </option>
          {destinations.map((d) => (
            <option key={d.id} value={d.slug}>
              {locale === 'id' ? d.name_id : d.name_en}
            </option>
          ))}
        </Select>

        <Select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label={t('filterDifficulty')}
        >
          <option value="">
            {t('filterDifficulty')}: {common('all')}
          </option>
          <option value="easy">{t('difficultyEasy')}</option>
          <option value="moderate">{t('difficultyModerate')}</option>
          <option value="challenging">{t('difficultyChallenging')}</option>
        </Select>

        <Select
          value={sortBy}
          onChange={(e) =>
            setSortBy(
              e.target.value as 'featured' | 'price_asc' | 'price_desc' | 'duration'
            )
          }
          aria-label={t('sortBy')}
        >
          <option value="featured">{t('sortFeatured')}</option>
          <option value="price_asc">{t('sortPriceAsc')}</option>
          <option value="price_desc">{t('sortPriceDesc')}</option>
          <option value="duration">{t('sortDuration')}</option>
        </Select>
      </div>

      {durationFilter ? (
        <div className="mb-6 flex items-center gap-2 text-xs text-forest">
          <span>
            {locale === 'id' ? 'Filter durasi aktif:' : 'Active duration filter:'}{' '}
            <strong>{durationFilter}</strong>
          </span>
          <button
            type="button"
            onClick={() => setDurationFilter('')}
            className="underline hover:text-orangutan cursor-pointer"
          >
            {locale === 'id' ? 'Hapus' : 'Clear'}
          </button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-forest/10 bg-cream/40 p-12 text-center text-charcoal/75">
          {t('noResults')}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
