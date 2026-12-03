'use client';

import React, { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Locale } from '@/types/database';

export function AuthLoginForm({
  locale,
  supabaseReady,
}: {
  locale: Locale;
  supabaseReady: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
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
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
      } else {
        router.push('/account');
        router.refresh();
      }
    } catch {
      setError('Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          Email
        </label>
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          {locale === 'id' ? 'Kata Sandi' : 'Password'}
        </label>
        <Input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
        {locale === 'id' ? 'Masuk ke Akun' : 'Sign In'}
      </Button>

      <p className="text-center text-sm text-charcoal/75">
        {locale === 'id' ? 'Belum punya akun?' : "Don't have an account?"}{' '}
        <Link href="/auth/register" className="font-semibold text-orangutan hover:underline">
          {locale === 'id' ? 'Daftar di sini' : 'Register here'}
        </Link>
      </p>
    </form>
  );
}
