import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MapPin,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/Badge';
import { getPackageBySlug } from '@/lib/data/public-queries';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Locale } from '@/types/database';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return {};

  const title = locale === 'id' ? pkg.title_id : pkg.title_en;
  const description = locale === 'id' ? pkg.subtitle_id : pkg.subtitle_en;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [pkg.cover_image_url],
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'packages' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const pkg = await getPackageBySlug(slug);
  if (!pkg) notFound();

  const title = locale === 'id' ? pkg.title_id : pkg.title_en;
  const subtitle = locale === 'id' ? pkg.subtitle_id : pkg.subtitle_en;
  const overview = locale === 'id' ? pkg.overview_id : pkg.overview_en;
  const meetingPoint =
    locale === 'id' ? pkg.meeting_point_id : pkg.meeting_point_en;
  const included = locale === 'id' ? pkg.included_id : pkg.included_en;
  const excluded = locale === 'id' ? pkg.excluded_id : pkg.excluded_en;
  const preparation =
    locale === 'id' ? pkg.preparation_id : pkg.preparation_en;
  const guidelines = locale === 'id' ? pkg.guidelines_id : pkg.guidelines_en;
  const destName = pkg.destination
    ? locale === 'id'
      ? pkg.destination.name_id
      : pkg.destination.name_en
    : 'Sumatra';

  const difficultyLabel =
    pkg.difficulty === 'easy'
      ? t('difficultyEasy')
      : pkg.difficulty === 'moderate'
        ? t('difficultyModerate')
        : t('difficultyChallenging');

  const galleryImages = [
    { url: pkg.cover_image_url, alt: title },
    ...(pkg.images ?? []).map((img) => ({
      url: img.image_url,
      alt: locale === 'id' ? img.alt_id : img.alt_en,
    })),
  ];

  const departures = pkg.departures ?? [];

  return (
    <div>
      <section className="bg-forest text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {common('back')}
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap gap-2">
                <Badge variant="gold" className="bg-gold/20 text-gold border-gold/40">
                  {destName}
                </Badge>
                <Badge variant="sage" className="bg-white/10 text-white border-white/20">
                  {difficultyLabel}
                </Badge>
              </div>
              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-sage/90">{subtitle}</p>

              <div className="mt-6 flex flex-wrap gap-6 text-sm text-sage/90">
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gold" />
                  {pkg.duration_days} {common('days')} / {pkg.duration_nights}{' '}
                  {common('nights')}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-gold" />
                  {t('maxGroup')}: {pkg.max_participants} {t('guests')}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold" />
                  {meetingPoint}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-jungle">
                <Image
                  src={pkg.cover_image_url}
                  alt={title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="space-y-12 lg:col-span-2">
            {/* Gallery Strip if extra images */}
            {galleryImages.length > 1 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {galleryImages.map((img, i) => (
                  <div
                    key={`${img.url}-${i}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sage"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* Overview */}
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                {t('overview')}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal/85 whitespace-pre-line">
                {overview}
              </p>
            </div>

            {/* Itinerary */}
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                {t('itinerary')}
              </h2>
              <div className="mt-6 space-y-5">
                {(pkg.itineraries ?? []).map((day) => (
                  <div
                    key={day.id}
                    className="rounded-2xl border border-forest/12 bg-sage/25 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-white">
                        {locale === 'id' ? `Hari ${day.day_number}` : `Day ${day.day_number}`}
                      </span>
                      {day.meals ? (
                        <span className="text-xs font-medium text-orangutan">
                          {day.meals}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                      {locale === 'id' ? day.title_id : day.title_en}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
                      {locale === 'id' ? day.description_id : day.description_en}
                    </p>
                    {day.accommodation_en || day.accommodation_id ? (
                      <p className="mt-3 text-xs font-medium text-charcoal/70">
                        {locale === 'id' ? 'Akomodasi:' : 'Stay:'}{' '}
                        {locale === 'id' ? day.accommodation_id : day.accommodation_en}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Included / Excluded */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-forest/12 bg-white p-6">
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {t('included')}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-charcoal/85">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-jungle" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-forest/12 bg-white p-6">
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {t('excluded')}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-charcoal/85">
                  {excluded.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-orangutan" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Preparation & Guidelines */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-forest/12 bg-cream/55 p-6">
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {t('preparation')}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-charcoal/85">
                  {preparation.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orangutan" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-forest/15 bg-forest p-6 text-white">
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-gold">
                  <ShieldAlert className="h-5 w-5" />
                  {t('guidelines')}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-sage/90">
                  {guidelines.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-forest/15 bg-white p-7 shadow-[0_12px_36px_-14px_rgba(23,61,48,0.12)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">
                {locale === 'id' ? 'Harga Paket' : 'Expedition Rate'}
              </p>
              <p className="mt-1 font-serif text-3xl font-bold text-forest">
                {formatCurrency(pkg.price_idr, 'IDR', locale)}
              </p>
              <p className="text-sm text-charcoal/70">
                ≈ {formatCurrency(pkg.price_usd, 'USD', locale)} {common('perPerson')}
              </p>

              <div className="mt-6 border-t border-forest/10 pt-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
                  <Calendar className="h-4 w-4 text-orangutan" />
                  {t('upcomingDepartures')}
                </h3>
                <div className="mt-3 space-y-2.5">
                  {departures.length === 0 ? (
                    <p className="text-xs text-charcoal/70">
                      {locale === 'id'
                        ? 'Jadwal keberangkatan segera diperbarui.'
                        : 'New departure dates will be published soon.'}
                    </p>
                  ) : (
                    departures.map((dep) => {
                      const available = Math.max(
                        0,
                        dep.total_capacity - dep.reserved_seats - dep.booked_seats
                      );
                      const isOpen = dep.status === 'open' && available > 0;
                      return (
                        <div
                          key={dep.id}
                          className="flex items-center justify-between rounded-xl border border-forest/10 bg-sage/30 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-forest">
                              {formatDisplayDate(dep.departure_date, locale)}
                            </p>
                            <p className="text-charcoal/70">
                              {isOpen
                                ? `${available} ${common('seatsLeft')}`
                                : common('soldOut')}
                            </p>
                          </div>
                          {isOpen ? (
                            <Link
                              href={`/booking?package=${pkg.slug}&departure=${dep.id}`}
                              className="rounded-lg bg-orangutan px-3 py-1.5 font-semibold text-white hover:bg-[#9E6436] transition-colors"
                            >
                              {common('bookNow')}
                            </Link>
                          ) : (
                            <span className="rounded-lg bg-stone-200 px-3 py-1.5 font-medium text-stone-600">
                              {common('soldOut')}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <Link
                href={`/booking?package=${pkg.slug}`}
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-forest px-5 py-3.5 text-sm font-semibold text-white hover:bg-jungle transition-colors"
              >
                {common('bookNow')}
              </Link>
              <p className="mt-3 text-center text-xs text-charcoal/65">
                {locale === 'id'
                  ? 'Pemesanan tamu tersedia · Pembayaran transfer bank manual'
                  : 'Guest booking available · Manual bank transfer verification'}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
