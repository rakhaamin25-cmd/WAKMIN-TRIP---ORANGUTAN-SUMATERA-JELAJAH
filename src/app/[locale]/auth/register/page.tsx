import React from 'react';
import { setRequestLocale } from 'next-intl/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { AuthRegisterForm } from '@/components/auth/AuthRegisterForm';
import type { Locale } from '@/types/database';

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="rounded-2xl border border-forest/15 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orangutan">
          WAKMIN TRIP
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-forest">
          {locale === 'id' ? 'Buat Akun Peserta' : 'Create Traveler Account'}
        </h1>
        <p className="mt-2 text-sm text-charcoal/75">
          {locale === 'id'
            ? 'Akun bersifat opsional—pemesanan tamu tetap selalu tersedia.'
            : 'Accounts are optional—guest booking is always available without registration.'}
        </p>
        <div className="mt-7">
          <AuthRegisterForm locale={locale} supabaseReady={isSupabaseConfigured()} />
        </div>
      </div>
    </div>
  );
}
