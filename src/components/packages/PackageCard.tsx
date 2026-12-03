import React from 'react';
import Image from 'next/image';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/format';
import type { Locale, TourPackage } from '@/types/database';

export function PackageCard({
  pkg,
  locale,
}: {
  pkg: TourPackage;
  locale: Locale;
}) {
  const title = locale === 'id' ? pkg.title_id : pkg.title_en;
  const subtitle = locale === 'id' ? pkg.subtitle_id : pkg.subtitle_en;
  const destName = pkg.destination
    ? locale === 'id'
      ? pkg.destination.name_id
      : pkg.destination.name_en
    : 'Sumatra';

  const difficultyLabel =
    pkg.difficulty === 'easy'
      ? locale === 'id'
        ? 'Mudah'
        : 'Easy'
      : pkg.difficulty === 'moderate'
        ? locale === 'id'
          ? 'Menengah'
          : 'Moderate'
        : locale === 'id'
          ? 'Menantang'
          : 'Challenging';

  const openDepartures = (pkg.departures ?? []).filter(
    (d) => d.status === 'open' && d.total_capacity - d.reserved_seats - d.booked_seats > 0
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest/30">
      <Link href={`/packages/${pkg.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sage">
        <Image
          src={pkg.cover_image_url}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <Badge variant="forest">{destName}</Badge>
          <Badge variant="cream">{difficultyLabel}</Badge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-4 text-xs text-charcoal/70">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-orangutan" />
            {pkg.duration_days} {locale === 'id' ? 'Hari' : 'Days'} / {pkg.duration_nights}{' '}
            {locale === 'id' ? 'Malam' : 'Nights'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-orangutan" />
            {locale === 'id' ? 'Maks' : 'Max'} {pkg.max_participants}
          </span>
        </div>

        <Link href={`/packages/${pkg.slug}`} className="mt-3 block">
          <h3 className="font-serif text-xl font-semibold text-forest group-hover:text-orangutan transition-colors line-clamp-2">
            {title}
          </h3>
        </Link>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal/80 line-clamp-3">
          {subtitle}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-forest/10 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-charcoal/60">
              {locale === 'id' ? 'Mulai dari' : 'Starting from'}
            </p>
            <p className="font-serif text-lg font-bold text-forest">
              {formatCurrency(pkg.price_idr, 'IDR', locale)}
            </p>
            <p className="text-xs text-charcoal/65">
              ≈ {formatCurrency(pkg.price_usd, 'USD', locale)} /{' '}
              {locale === 'id' ? 'orang' : 'person'}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {openDepartures.length > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-jungle">
                <Calendar className="h-3 w-3" />
                {openDepartures.length} {locale === 'id' ? 'jadwal terbuka' : 'dates open'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-charcoal/60">
                <MapPin className="h-3 w-3" />
                {destName}
              </span>
            )}
            <Link
              href={`/packages/${pkg.slug}`}
              className="inline-flex items-center rounded-xl bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-jungle transition-colors"
            >
              {locale === 'id' ? 'Lihat Detail' : 'View Details'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
