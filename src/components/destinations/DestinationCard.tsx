import React from 'react';
import Image from 'next/image';
import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { Destination, Locale } from '@/types/database';

export function DestinationCard({
  destination,
  locale,
}: {
  destination: Destination;
  locale: Locale;
}) {
  const name = locale === 'id' ? destination.name_id : destination.name_en;
  const tagline = locale === 'id' ? destination.tagline_id : destination.tagline_en;

  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest/30"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sage">
        <Image
          src={destination.cover_image_url}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-forest/15 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5 text-white">
          <p className="inline-flex items-center gap-1 text-xs font-medium text-gold">
            <MapPin className="h-3.5 w-3.5" />
            {destination.region}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold">{name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <p className="text-sm leading-relaxed text-charcoal/80">{tagline}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest group-hover:text-orangutan transition-colors">
          {locale === 'id' ? 'Jelajahi Destinasi' : 'Explore Destination'}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
