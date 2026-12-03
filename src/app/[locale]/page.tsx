import React from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Leaf,
  Quote,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TripSearchBar } from '@/components/home/TripSearchBar';
import { PackageCard } from '@/components/packages/PackageCard';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import {
  getConservationPrograms,
  getPublishedDestinations,
  getPublishedGallery,
  getPublishedJournalPosts,
  getPublishedPackages,
} from '@/lib/data/public-queries';
import { formatDisplayDate } from '@/lib/utils/format';
import type { Locale } from '@/types/database';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'home' });
  const jT = await getTranslations({ locale, namespace: 'journal' });

  const [destinations, packages, gallery, journalPosts, conservationPrograms] =
    await Promise.all([
      getPublishedDestinations(),
      getPublishedPackages(),
      getPublishedGallery(),
      getPublishedJournalPosts(),
      getConservationPrograms(),
    ]);

  const featuredPackages = packages.filter((p) => p.is_featured).slice(0, 3);
  const featuredDestinations = destinations.filter((d) => d.is_featured).slice(0, 3);
  const previewGallery = gallery.slice(0, 6);
  const previewJournal = journalPosts.slice(0, 3);
  const previewConservation = conservationPrograms.slice(0, 3);

  const whyItems = [
    { icon: ShieldCheck, title: t('why1Title'), desc: t('why1Desc') },
    { icon: Compass, title: t('why2Title'), desc: t('why2Desc') },
    { icon: HeartHandshake, title: t('why3Title'), desc: t('why3Desc') },
    { icon: Leaf, title: t('why4Title'), desc: t('why4Desc') },
  ];

  const testimonials =
    locale === 'id'
      ? [
          {
            name: 'Nadia Kusuma',
            origin: 'Jakarta, Indonesia',
            trip: 'Jelajah Kanopi Orangutan Bukit Lawang',
            quote:
              'Pemandu kami menjaga jarak pengamatan dengan sangat tertib. Melihat orangutan bergerak tenang di tajuk pohon pagi hari adalah pengalaman yang tak terlupakan.',
          },
          {
            name: 'Thomas Lindqvist',
            origin: 'Stockholm, Sweden',
            trip: 'Retret Lembah Sunyi Tangkahan',
            quote:
              'Ritme perjalanan yang tenang, makanan tepi sungai yang hangat, serta komunikasi tim yang sangat jelas sejak proses pemesanan hingga kepulangan.',
          },
          {
            name: 'Claire Bennett',
            origin: 'Melbourne, Australia',
            trip: 'Ekspedisi Rimba Dalam Gunung Leuser',
            quote:
              'Dedikasi tim terhadap etika tanpa sampah dan edukasi ekologi hutan membuat perjalanan ini terasa jauh lebih bermakna daripada tur biasa.',
          },
        ]
      : [
          {
            name: 'Nadia Kusuma',
            origin: 'Jakarta, Indonesia',
            trip: 'Bukit Lawang Orangutan Canopy Trek',
            quote:
              'Our guide maintained respectful distance at every sighting. Watching a wild orangutan move quietly across the morning canopy was unforgettable.',
          },
          {
            name: 'Thomas Lindqvist',
            origin: 'Stockholm, Sweden',
            trip: 'Tangkahan Hidden Valley Retreat',
            quote:
              'Unhurried pacing, wholesome riverside camp meals, and clear, honest communication from reservation through the end of the trek.',
          },
          {
            name: 'Claire Bennett',
            origin: 'Melbourne, Australia',
            trip: 'Gunung Leuser Deep Rainforest Expedition',
            quote:
              'The team’s pack-out waste discipline and deep knowledge of rainforest ecology made this feel genuinely responsible rather than commercial.',
          },
        ];

  return (
    <>
      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-sumatra.svg"
            alt="Sumatran rainforest canopy at sunrise"
            fill
            priority
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/75 to-forest/35" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-20 sm:px-6 sm:pb-36 sm:pt-28 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="gold" className="mb-6 bg-gold/20 text-gold border-gold/40">
              <Trees className="h-3.5 w-3.5" />
              {t('heroEyebrow')}
            </Badge>
            <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-sage/90 sm:text-xl">
              {t('heroSubtitle')}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-xl bg-orangutan px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#9E6436] transition-colors"
              >
                {t('heroPrimaryCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/conservation"
                className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                {t('heroSecondaryCta')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trip Search */}
      <section className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
        <TripSearchBar destinations={destinations} locale={locale} />
      </section>

      {/* 4. About WAKMIN TRIP */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sage">
            <Image
              src="/images/orangutan-canopy.svg"
              alt="Sumatran orangutan in natural rainforest canopy"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <SectionHeading
              eyebrow={t('aboutEyebrow')}
              title={t('aboutTitle')}
              subtitle={t('aboutBody')}
            />
            <ul className="mt-8 space-y-3.5">
              {[t('aboutPoint1'), t('aboutPoint2'), t('aboutPoint3')].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm sm:text-base text-charcoal">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-jungle" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-forest/25 px-5 py-2.5 text-sm font-semibold text-forest hover:bg-sage transition-colors"
              >
                {locale === 'id' ? 'Kenali Cerita Kami' : 'Read Our Story'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Packages */}
      <section className="bg-sage/45 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow={t('packagesEyebrow')}
              title={t('packagesTitle')}
              subtitle={t('packagesSubtitle')}
            />
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-forest hover:text-orangutan transition-colors"
            >
              {t('viewAllPackages')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow={t('destinationsEyebrow')}
            title={t('destinationsTitle')}
            subtitle={t('destinationsSubtitle')}
          />
          <Link
            href="/destinations"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-forest hover:text-orangutan transition-colors"
          >
            {t('viewAllDestinations')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} locale={locale} />
          ))}
        </div>
      </section>

      {/* 7. Why Choose WAKMIN TRIP */}
      <section className="bg-cream/65 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={t('whyEyebrow')}
            title={t('whyTitle')}
            align="center"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-gold/30 bg-white p-7"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-forest">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-forest">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal/80">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Responsible Tourism */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="overflow-hidden rounded-3xl bg-forest text-white">
          <div className="grid items-center lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:p-14">
              <SectionHeading
                eyebrow={t('responsibleEyebrow')}
                title={t('responsibleTitle')}
                subtitle={t('responsibleBody')}
                theme="light"
              />
              <div className="mt-8">
                <Link
                  href="/conservation#guidelines"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-forest hover:bg-[#C6A361] transition-colors"
                >
                  {t('responsibleCta')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[320px] h-full w-full">
              <Image
                src="/images/eco-trekking.svg"
                alt="Responsible small-group rainforest trek"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Conservation Section */}
      <section className="bg-sage/40 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow={t('conservationEyebrow')}
              title={t('conservationTitle')}
              subtitle={t('conservationSubtitle')}
            />
            <Link
              href="/conservation"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-forest hover:text-orangutan transition-colors"
            >
              {t('conservationCta')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {previewConservation.map((program) => (
              <div
                key={program.id}
                className="overflow-hidden rounded-2xl border border-forest/12 bg-white"
              >
                <div className="relative aspect-[16/10] bg-sage">
                  <Image
                    src={program.cover_image_url}
                    alt={locale === 'id' ? program.title_id : program.title_en}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <Badge variant="sage">{program.category}</Badge>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                    {locale === 'id' ? program.title_id : program.title_en}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                    {locale === 'id' ? program.summary_id : program.summary_en}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Photo Gallery Preview */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow={t('galleryEyebrow')}
            title={t('galleryTitle')}
          />
          <Link
            href="/gallery"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-forest hover:text-orangutan transition-colors"
          >
            {t('galleryCta')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
          {previewGallery.map((item) => (
            <Link
              key={item.id}
              href="/gallery"
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-sage"
            >
              <Image
                src={item.image_url}
                alt={locale === 'id' ? item.alt_id : item.alt_en}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute bottom-3 left-4 right-4 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="font-serif text-sm font-semibold">
                  {locale === 'id' ? item.title_id : item.title_en}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 11. Journal Preview */}
      <section className="bg-cream/55 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow={t('journalEyebrow')}
              title={t('journalTitle')}
            />
            <Link
              href="/journal"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-forest hover:text-orangutan transition-colors"
            >
              {t('journalCta')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {previewJournal.map((post) => {
              const translation =
                post.translations?.find((tr) => tr.locale === locale) ??
                post.translations?.[0];
              return (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white"
                >
                  <Link
                    href={`/journal/${post.slug}`}
                    className="relative aspect-[16/10] bg-sage"
                  >
                    <Image
                      src={post.cover_image_url}
                      alt={translation?.title ?? post.slug}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-xs text-charcoal/65">
                      <span>
                        {post.category
                          ? locale === 'id'
                            ? post.category.name_id
                            : post.category.name_en
                          : 'Journal'}
                      </span>
                      <span>
                        {post.reading_time_minutes} {jT('readTime')}
                      </span>
                    </div>
                    <Link href={`/journal/${post.slug}`} className="mt-3">
                      <h3 className="font-serif text-xl font-semibold text-forest hover:text-orangutan transition-colors">
                        {translation?.title ?? post.slug}
                      </h3>
                    </Link>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal/80 line-clamp-3">
                      {translation?.excerpt ?? ''}
                    </p>
                    <div className="mt-4 border-t border-forest/10 pt-3 text-xs text-charcoal/65">
                      {post.author_name} ·{' '}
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
      </section>

      {/* 12. Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow={t('testimonialsEyebrow')}
          title={t('testimonialsTitle')}
          align="center"
        />
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-forest/12 bg-white p-7"
            >
              <div>
                <Quote className="h-7 w-7 text-gold" />
                <p className="mt-4 text-sm leading-relaxed text-charcoal/85">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-forest/10 pt-4">
                <p className="font-serif text-base font-semibold text-forest">
                  {item.name}
                </p>
                <p className="text-xs text-charcoal/65">{item.origin}</p>
                <p className="mt-1 text-xs font-medium text-orangutan">{item.trip}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 13. Booking CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="rounded-3xl bg-forest px-6 py-14 text-center text-white sm:px-12 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            {t('ctaEyebrow')}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-semibold sm:text-4xl">
            {t('ctaTitle')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-sage/85">
            {t('ctaSubtitle')}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 rounded-xl bg-orangutan px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#9E6436] transition-colors"
            >
              {t('ctaPrimary')}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-xl border border-gold/45 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              {t('ctaSecondary')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
