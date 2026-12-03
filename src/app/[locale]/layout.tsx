import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteSettings } from '@/lib/data/public-queries';
import { getCurrentUserProfile } from '@/lib/auth/session';
import type { Locale } from '@/types/database';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const title =
    locale === 'id' ? settings.seo_title_id : settings.seo_title_en;
  const description =
    locale === 'id' ? settings.seo_description_id : settings.seo_description_en;

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        id: `${baseUrl}/id`,
        en: `${baseUrl}/en`,
      },
    },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: locale === 'id' ? 'id_ID' : 'en_US',
      siteName: settings.full_brand_name,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [messages, settings, currentUser] = await Promise.all([
    getMessages(),
    getSiteSettings(),
    getCurrentUserProfile(),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: settings.full_brand_name,
    description:
      locale === 'id' ? settings.seo_description_id : settings.seo_description_en,
    email: settings.contact_email,
    telephone: settings.whatsapp_number,
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'North Sumatra',
      addressCountry: 'ID',
    },
  };

  return (
    <NextIntlClientProvider messages={messages}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex min-h-screen flex-col">
        <Navbar
          userEmail={currentUser?.email ?? null}
          userRole={currentUser?.role ?? null}
        />
        <main className="flex-1">{children}</main>
        <Footer locale={locale as Locale} settings={settings} />
      </div>
    </NextIntlClientProvider>
  );
}
