'use client';

import React, { useState } from 'react';
import { Search, MapPin, Clock, Mountain } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import type { Destination, Locale } from '@/types/database';

export function TripSearchBar({
  destinations,
  locale,
}: {
  destinations: Destination[];
  locale: Locale;
}) {
  const t = useTranslations('home');
  const pkgT = useTranslations('packages');
  const router = useRouter();

  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState('');
  const [difficulty, setDifficulty] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    if (duration) params.set('duration', duration);
    if (difficulty) params.set('difficulty', difficulty);
    const qs = params.toString();
    router.push(qs ? `/packages?${qs}` : '/packages');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-forest/15 bg-white p-5 sm:p-7 shadow-[0_12px_40px_-15px_rgba(23,61,48,0.14)]"
    >
      <p className="mb-4 font-serif text-lg font-semibold text-forest">
        {t('searchTitle')}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/80">
            <MapPin className="h-3.5 w-3.5 text-orangutan" />
            {t('searchDestination')}
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full rounded-xl border border-forest/20 bg-sage/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="">{t('searchAllDestinations')}</option>
            {destinations.map((dest) => (
              <option key={dest.id} value={dest.slug}>
                {locale === 'id' ? dest.name_id : dest.name_en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/80">
            <Clock className="h-3.5 w-3.5 text-orangutan" />
            {t('searchDuration')}
          </label>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full rounded-xl border border-forest/20 bg-sage/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="">{t('searchAnyDuration')}</option>
            <option value="short">1–2 {locale === 'id' ? 'Hari' : 'Days'}</option>
            <option value="medium">3 {locale === 'id' ? 'Hari' : 'Days'}</option>
            <option value="long">4+ {locale === 'id' ? 'Hari' : 'Days'}</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/80">
            <Mountain className="h-3.5 w-3.5 text-orangutan" />
            {t('searchDifficulty')}
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full rounded-xl border border-forest/20 bg-sage/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="">{t('searchAnyDifficulty')}</option>
            <option value="easy">{pkgT('difficultyEasy')}</option>
            <option value="moderate">{pkgT('difficultyModerate')}</option>
            <option value="challenging">{pkgT('difficultyChallenging')}</option>
          </select>
        </div>

        <div className="flex items-end">
          <Button type="submit" variant="primary" size="md" className="w-full">
            <Search className="h-4 w-4" />
            {t('searchButton')}
          </Button>
        </div>
      </div>
    </form>
  );
}
