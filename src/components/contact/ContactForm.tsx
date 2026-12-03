'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import type { Locale } from '@/types/database';

export function ContactForm({ locale }: { locale: Locale }) {
  const t = useTranslations('contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          subject,
          message,
          locale,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to send message.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setWhatsapp('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError(
        locale === 'id'
          ? 'Terjadi kesalahan jaringan. Silakan coba lagi.'
          : 'Network error. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-jungle/25 bg-sage/50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-jungle" />
        <p className="mt-4 font-serif text-xl font-semibold text-forest">
          {t('sentSuccess')}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setSubmitted(false)}
        >
          {locale === 'id' ? 'Kirim Pesan Lain' : 'Send Another Message'}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('name')} *
          </label>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nadia Kusuma"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('email')} *
          </label>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('whatsapp')}
          </label>
          <Input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+62 812..."
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('subject')} *
          </label>
          <Input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={
              locale === 'id'
                ? 'Pertanyaan tanggal keberangkatan'
                : 'Departure inquiry'
            }
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          {t('message')} *
        </label>
        <Textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <Button type="submit" variant="primary" size="lg" isLoading={loading}>
        {t('send')}
      </Button>
    </form>
  );
}
