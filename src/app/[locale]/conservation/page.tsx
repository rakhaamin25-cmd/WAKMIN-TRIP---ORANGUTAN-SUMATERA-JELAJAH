import React from 'react';
import Image from 'next/image';
import { ShieldCheck, Trees, Leaf, AlertTriangle } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { getConservationPrograms } from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function ConservationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'conservation' });
  const programs = await getConservationPrograms();

  const guidelines =
    locale === 'id'
      ? [
          'Menjaga jarak pengamatan minimal 10 meter dari orangutan dan satwa liar lainnya.',
          'Tidak menyentuh, memanggil, mengejar, atau memberi makan satwa liar.',
          'Menggunakan masker pelindung bila diminta pemandu serta menunda trekking jika mengalami gejala sakit menular.',
          'Membawa keluar 100% sampah non-organik dan menghindari plastik sekali pakai di jalur.',
          'Mengikuti jalur resmi dan arahan pemandu lokal serta menjaga suara tetap tenang.',
        ]
      : [
          'Maintain at least 10 meters of observation distance from orangutans and all wild primates.',
          'Never touch, call out to, pursue, or feed wildlife under any circumstance.',
          'Wear a protective mask when observing primates if advised, and refrain from trekking when ill.',
          'Carry out 100% of non-organic waste and minimize single-use packaging on forest trails.',
          'Stay on designated trails, follow guide instructions, and keep noise levels low.',
        ];

  return (
    <div>
      <section className="bg-forest py-16 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow={t('eyebrow')}
                title={t('title')}
                subtitle={t('subtitle')}
                theme="light"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-jungle">
              <Image
                src="/images/conservation-rainforest.svg"
                alt="Sumatran rainforest conservation canopy"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-3">
          {programs.map((program) => (
            <article
              key={program.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-white"
            >
              <div className="relative aspect-[16/10] bg-sage">
                <Image
                  src={program.cover_image_url}
                  alt={locale === 'id' ? program.title_id : program.title_en}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 p-6">
                <Badge variant="sage">{program.category}</Badge>
                <h2 className="mt-3 font-serif text-2xl font-semibold text-forest">
                  {locale === 'id' ? program.title_id : program.title_en}
                </h2>
                <p className="mt-3 text-sm font-medium text-charcoal/85">
                  {locale === 'id' ? program.summary_id : program.summary_en}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/75 whitespace-pre-line">
                  {locale === 'id' ? program.content_id : program.content_en}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="guidelines" className="bg-cream/65 py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={locale === 'id' ? 'Etika Lapangan' : 'Field Standards'}
            title={t('guidelinesTitle')}
            subtitle={t('guidelinesSubtitle')}
            align="center"
          />

          <div className="mt-10 space-y-4">
            {guidelines.map((rule, idx) => (
              <div
                key={rule}
                className="flex items-start gap-4 rounded-2xl border border-gold/40 bg-white p-5"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <p className="pt-1 text-sm sm:text-base text-charcoal">{rule}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-forest/12 bg-white p-6">
              <Trees className="h-6 w-6 text-jungle" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-forest">
                {locale === 'id' ? 'Ekosistem Kanopi' : 'Canopy Continuity'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/75">
                {locale === 'id'
                  ? 'Orangutan Sumatera bergantung pada tutupan tajuk pohon yang menyambung untuk mencari pakan buah alami.'
                  : 'Sumatran orangutans rely on uninterrupted forest canopy corridors to forage across seasonal fruiting trees.'}
              </p>
            </div>
            <div className="rounded-2xl border border-forest/12 bg-white p-6">
              <AlertTriangle className="h-6 w-6 text-orangutan" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-forest">
                {locale === 'id' ? 'Kesehatan Primata' : 'Disease Prevention'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/75">
                {locale === 'id'
                  ? 'Kemiripan genetik membuat primata rentan terhadap infeksi saluran pernapasan manusia; jarak aman mutlak dijaga.'
                  : 'Close genetic kinship makes wild apes vulnerable to human illness; strict distance protects wildlife health.'}
              </p>
            </div>
            <div className="rounded-2xl border border-forest/12 bg-white p-6">
              <Leaf className="h-6 w-6 text-forest" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-forest">
                {locale === 'id' ? 'Komitmen Transparan' : 'Honest Stewardship'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/75">
                {locale === 'id'
                  ? 'Kami tidak menerbitkan klaim dampak berlebihan; setiap langkah berfokus pada praktik lapangan yang nyata.'
                  : 'We avoid exaggerated claims—focusing strictly on verifiable small-group, low-waste trail practices.'}
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-charcoal/70">
            <ShieldCheck className="h-4 w-4 text-jungle" />
            <span>
              {locale === 'id'
                ? 'Seluruh kunjungan menghormati peraturan kawasan dan otoritas lokal yang berlaku.'
                : 'All excursions respect applicable local regulations and trail governance.'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
