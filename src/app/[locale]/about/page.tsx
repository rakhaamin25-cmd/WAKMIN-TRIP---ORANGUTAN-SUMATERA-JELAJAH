import React from 'react';
import Image from 'next/image';
import { Compass, Eye, Heart, ShieldCheck, Users } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/ui/Card';
import type { Locale } from '@/types/database';

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'about' });

  const team =
    locale === 'id'
      ? [
          {
            name: 'Rizal Harahap',
            role: 'Koordinator Pemandu Lapangan',
            bio: 'Berpengalaman memandu jalur dataran rendah Sumatera Utara dengan fokus pada keselamatan peserta dan etika pengamatan satwa.',
          },
          {
            name: 'Sari Nasution',
            role: 'Edukator Konservasi & Kurator Perjalanan',
            bio: 'Menyusun materi interpretasi ekologi hutan hujan serta protokol perjalanan minim sampah bagi seluruh tamu.',
          },
          {
            name: 'Hendra Sembiring',
            role: 'Operasional Desa & Logistik Kemah',
            bio: 'Mengelola logistik kemah tepi sungai, penyediaan bahan pangan lokal segar, dan koordinasi titik temu.',
          },
        ]
      : [
          {
            name: 'Rizal Harahap',
            role: 'Lead Field Guide Coordinator',
            bio: 'Guides lowland rainforest routes across North Sumatra with an emphasis on trail safety and ethical primate observation.',
          },
          {
            name: 'Sari Nasution',
            role: 'Conservation Educator & Journey Curator',
            bio: 'Develops forest ecology interpretation notes and low-waste travel protocols for every guest departure.',
          },
          {
            name: 'Hendra Sembiring',
            role: 'Village Operations & Camp Logistics',
            bio: 'Oversees riverside camp provisioning, fresh local sourcing, and reliable trailhead coordination.',
          },
        ];

  return (
    <div>
      <section className="bg-sage/45 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading eyebrow={t('eyebrow')} title={t('title')} />
              <p className="mt-6 text-base leading-relaxed text-charcoal/85">
                {locale === 'id'
                  ? 'WAKMIN TRIP – Orangutan Sumatera Jelajah lahir dari kecintaan terhadap hutan hujan Sumatera dan keyakinan bahwa wisata alam seharusnya memperkaya pemahaman sekaligus menjaga kelestarian habitat yang dikunjungi.'
                  : 'WAKMIN TRIP – Orangutan Sumatera Jelajah was founded out of deep respect for Sumatra’s rainforests and the belief that travel should deepen understanding while safeguarding the ecosystems we enter.'}
              </p>
              <div className="mt-8">
                <Link
                  href="/packages"
                  className="inline-flex items-center rounded-xl bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-jungle transition-colors"
                >
                  {locale === 'id' ? 'Jelajahi Paket Kami' : 'Explore Our Packages'}
                </Link>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-forest">
              <Image
                src="/images/dest-bukit-lawang.svg"
                alt="Bukit Lawang river and forest"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-forest/12 bg-white p-8">
            <Eye className="h-7 w-7 text-orangutan" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-forest">
              {t('visionTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
              {locale === 'id'
                ? 'Menjadi penyelenggara perjalanan alam Sumatera yang terpercaya dalam memadukan pengalaman rimba autentik, penghormatan terhadap satwa liar, dan manfaat nyata bagi komunitas lokal.'
                : 'To be a trusted Sumatran nature travel organizer known for uniting authentic rainforest experiences, genuine wildlife respect, and steady local community benefit.'}
            </p>
          </div>
          <div className="rounded-2xl border border-forest/12 bg-white p-8">
            <Compass className="h-7 w-7 text-jungle" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-forest">
              {t('missionTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
              {locale === 'id'
                ? 'Menyelenggarakan ekspedisi kelompok kecil dengan etika jarak satwa yang ketat, panduan informatif dwibahasa, serta layanan pemesanan yang transparan dan manusiawi.'
                : 'To deliver small-group expeditions guided by strict wildlife observation ethics, informative bilingual storytelling, and transparent, attentive guest service.'}
            </p>
          </div>
        </div>

        <div className="mt-12 rounded-3xl bg-forest p-8 text-white sm:p-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div>
              <Heart className="h-7 w-7 text-gold" />
              <h2 className="mt-4 font-serif text-2xl font-semibold">
                {t('philosophyTitle')}
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-sage/90 lg:col-span-2">
              <p>
                {locale === 'id'
                  ? 'Kami percaya bahwa keajaiban alam liar tidak boleh dikejar dengan mengorbankan kenyamanan satwa. Setiap perjalanan dirancang dengan tempo tenang agar peserta memiliki waktu untuk mengamati, mendengarkan hutan, dan memahami keterkaitan antara sungai, kanopi, dan masyarakat sekitar.'
                  : 'We believe wildlife wonder should never come at the expense of animal welfare. Every itinerary is paced calmly so travelers can observe quietly, listen to the canopy, and appreciate the living connection between rivers, trees, and nearby villages.'}
              </p>
              <div className="flex items-center gap-2 text-gold">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {locale === 'id'
                    ? 'Komitmen Wisata Bertanggung Jawab WAKMIN TRIP'
                    : 'WAKMIN TRIP Responsible Travel Pledge'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="flex items-center gap-2 font-serif text-3xl font-semibold text-forest">
            <Users className="h-6 w-6 text-orangutan" />
            {t('teamTitle')}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-forest/12 bg-cream/45 p-6"
              >
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-orangutan">
                  {member.role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
