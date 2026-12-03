import React from 'react';
import { Mail, MapPin, MessageCircle, Share2 } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionHeading } from '@/components/ui/Card';
import { ContactForm } from '@/components/contact/ContactForm';
import { getSiteSettings } from '@/lib/data/public-queries';
import type { Locale } from '@/types/database';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'contact' });
  const settings = await getSiteSettings();

  const address = locale === 'id' ? settings.address_id : settings.address_en;
  const whatsappClean = settings.whatsapp_number.replace(/[^0-9]/g, '');

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <SectionHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        subtitle={t('subtitle')}
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="rounded-2xl border border-forest/12 bg-white p-7 sm:p-9 lg:col-span-7">
          <ContactForm locale={locale} />
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-forest/12 bg-forest p-7 text-white">
            <h2 className="font-serif text-2xl font-semibold text-gold">
              {settings.brand_name}
            </h2>
            <ul className="mt-6 space-y-5 text-sm text-sage/90">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold text-white">
                    {locale === 'id' ? 'Basis Operasional' : 'Base Locations'}
                  </p>
                  <p className="mt-1">{address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold text-white">WhatsApp</p>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-gold underline hover:text-white"
                  >
                    {settings.whatsapp_number}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="mt-1 inline-block hover:text-white"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Share2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold text-white">
                    {locale === 'id' ? 'Media Sosial' : 'Social Media'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {settings.instagram_url ? (
                      <a
                        href={settings.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-sage/30 px-3 py-1 text-xs hover:border-gold hover:text-gold"
                      >
                        Instagram
                      </a>
                    ) : null}
                    {settings.youtube_url ? (
                      <a
                        href={settings.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-sage/30 px-3 py-1 text-xs hover:border-gold hover:text-gold"
                      >
                        YouTube
                      </a>
                    ) : null}
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
