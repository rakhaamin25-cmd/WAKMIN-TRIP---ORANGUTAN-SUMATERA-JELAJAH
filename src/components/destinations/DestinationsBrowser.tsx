'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { DestinationCard } from './DestinationCard';
import { Input, Select } from '@/components/ui/Input';
import type { Destination, Locale } from '@/types/database';

export function DestinationsBrowser({
  destinations,
  locale,
}: {
  destinations: Destination[];
  locale: Locale;
}) {
  const t = useTranslations('destinations');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');

  const regions = useMemo(() => {
    return Array.from(new Set(destinations.map((d) => d.region))).sort();
  }, [destinations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      if (region && d.region !== region) return false;
      if (!q) return true;
      const name = (locale === 'id' ? d.name_id : d.name_en).toLowerCase();
      const desc = (locale === 'id' ? d.description_id : d.description_en).toLowerCase();
      return name.includes(q) || desc.includes(q) || d.region.toLowerCase().includes(q);
    });
  }, [destinations, locale, query, region]);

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
        <Select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">{t('allRegions')}</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-forest/10 bg-cream/40 p-12 text-center text-charcoal/75">
          {t('noResults')}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
