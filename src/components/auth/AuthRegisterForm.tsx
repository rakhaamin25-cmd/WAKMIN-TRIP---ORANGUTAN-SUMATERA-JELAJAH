'use client';

import React, { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Locale } from '@/types/database';

export function AuthRegisterForm({
  locale,
  supabaseReady,
}: {
  locale: Locale;
  supabaseReady: boolean;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseReady) {
      setError(
        locale === 'id'
          ? 'Konfigurasi Supabase belum diisi pada environment.'
          : 'Supabase environment variables are not configured yet.'
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (authError) {
        setError(authError.message);
      } else {
        setDone(true);
      }
    } catch {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-jungle/25 bg-sage/45 p-6 text-center">
        <p className="font-serif text-xl font-semibold text-forest">
          {locale === 'id' ? 'Pendaftaran Berhasil!' : 'Registration Successful!'}
        </p>
        <p className="mt-2 text-sm text-charcoal/80">
          {locale === 'id'
            ? 'Silakan periksa email Anda untuk konfirmasi atau langsung masuk ke akun Anda.'
            : 'Please check your email if confirmation is enabled, or sign in to view your bookings.'}
        </p>
        <Link
          href="/auth/login"
          className="mt-5 inline-flex rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white"
        >
          {locale === 'id' ? 'Masuk Sekarang' : 'Go to Sign In'}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleRegister} className="space-y-5">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          {locale === 'id' ? 'Nama Lengkap' : 'Full Name'}
        </label>
        <Input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          Email
        </label>
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          {locale === 'id' ? 'Kata Sandi (min. 6 karakter)' : 'Password (min. 6 characters)'}
        </label>
        <Input
          type="password"
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
        {locale === 'id' ? 'Buat Akun Peserta' : 'Create Account'}
      </Button>

      <p className="text-center text-sm text-charcoal/75">
        {locale === 'id' ? 'Sudah memiliki akun?' : 'Already have an account?'}{' '}
        <Link href="/auth/login" className="font-semibold text-orangutan hover:underline">
          {locale === 'id' ? 'Masuk di sini' : 'Sign in here'}
        </Link>
      </p>
    </form>
  );
}
