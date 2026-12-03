import React from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Compass, Info, MapPin } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PackageCard } from '@/components/packages/PackageCard';
import {
  getDestinationBySlug,
  getPublishedPackages,
} from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'destinations' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const [destination, allPackages] = await Promise.all([
    getDestinationBySlug(slug),
    getPublishedPackages(),
  ]);

  if (!destination) notFound();

  const name = locale === 'id' ? destination.name_id : destination.name_en;
  const tagline =
    locale === 'id' ? destination.tagline_id : destination.tagline_en;
  const description =
    locale === 'id' ? destination.description_id : destination.description_en;
  const activities =
    locale === 'id' ? destination.activities_id : destination.activities_en;
  const travelInfo =
    locale === 'id' ? destination.travel_info_id : destination.travel_info_en;

  const relatedPackages = allPackages.filter(
    (p) => p.destination_id === destination.id || p.destination?.slug === slug
  );

  return (
    <div>
      <section className="relative bg-forest text-white">
        <div className="absolute inset-0">
          <Image
            src={destination.cover_image_url}
            alt={name}
            fill
            priority
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/65 to-forest/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {common('back')}
          </Link>
          <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold">
            <MapPin className="h-4 w-4" />
            {destination.region}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            {name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-sage/90">{tagline}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                {locale === 'id' ? 'Tentang Destinasi' : 'About This Landscape'}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal/85 whitespace-pre-line">
                {description}
              </p>
            </div>

            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-forest">
                <Compass className="h-5 w-5 text-orangutan" />
                {t('activities')}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {activities.map((activity) => (
                  <li
                    key={activity}
                    className="flex items-start gap-2.5 rounded-xl border border-forest/10 bg-sage/35 p-4 text-sm text-charcoal"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-jungle" />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-forest/12 bg-cream/65 p-6">
              <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-forest">
                <Info className="h-5 w-5 text-orangutan" />
                {t('travelInfo')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
                {travelInfo}
              </p>
              {destination.latitude && destination.longitude ? (
                <div className="mt-5 border-t border-gold/40 pt-4 text-xs text-charcoal/75">
                  <p className="font-semibold text-forest">
                    {locale === 'id' ? 'Koordinat Area' : 'General Area Coordinates'}
                  </p>
                  <p className="mt-1 font-mono">
                    {destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}
                  </p>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        <div className="mt-20 border-t border-forest/10 pt-14">
          <h2 className="font-serif text-3xl font-semibold text-forest">
            {t('relatedPackages')}
          </h2>
          {relatedPackages.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal/75">
              {locale === 'id'
                ? 'Belum ada paket aktif untuk destinasi ini.'
                : 'No active tour packages listed for this destination yet.'}
            </p>
          ) : (
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {relatedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} locale={locale} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
