import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { WakminLogo } from '@/components/brand/WakminLogo';
import type { Locale, SiteSettings } from '@/types/database';

export async function Footer({
  locale,
  settings,
}: {
  locale: Locale;
  settings: SiteSettings;
}) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const address = locale === 'id' ? settings.address_id : settings.address_en;
  const whatsappClean = settings.whatsapp_number.replace(/[^0-9]/g, '');

  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <WakminLogo variant="primary" theme="light" />
            <p className="text-sm leading-relaxed text-sage/85">
              {t('description')}
            </p>
            <p className="font-serif text-sm italic text-gold">
              &ldquo;Into the Wild, Beyond the Ordinary.&rdquo;
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-gold">
              {t('explore')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-sage/85">
              <li>
                <Link href="/destinations" className="hover:text-white transition-colors">
                  {nav('destinations')}
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-white transition-colors">
                  {nav('packages')}
                </Link>
              </li>
              <li>
                <Link href="/conservation" className="hover:text-white transition-colors">
                  {nav('conservation')}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  {nav('gallery')}
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-white transition-colors">
                  {nav('journal')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-gold">
              {t('travelerTools')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-sage/85">
              <li>
                <Link href="/booking" className="hover:text-white transition-colors">
                  {locale === 'id' ? 'Formulir Pemesanan' : 'Book an Expedition'}
                </Link>
              </li>
              <li>
                <Link href="/booking/lookup" className="hover:text-white transition-colors">
                  {nav('checkBooking')}
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  {nav('account')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {nav('about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {nav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-gold">
              {t('connect')}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-sage/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-white transition-colors"
                >
                  {settings.contact_email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: {settings.whatsapp_number}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-3 text-xs">
              {settings.instagram_url ? (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-sage/25 px-3 py-1.5 text-sage hover:border-gold hover:text-gold transition-colors"
                >
                  Instagram
                </a>
              ) : null}
              {settings.youtube_url ? (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-sage/25 px-3 py-1.5 text-sage hover:border-gold hover:text-gold transition-colors"
                >
                  YouTube
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-sage/75 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.full_brand_name}. {t('rights')}
          </p>
          <p>{settings.tagline_en}</p>
        </div>
      </div>
    </footer>
  );
}
