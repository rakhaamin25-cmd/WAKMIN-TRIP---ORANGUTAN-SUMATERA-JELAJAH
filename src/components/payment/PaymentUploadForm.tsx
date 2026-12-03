'use client';

import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import type { Locale } from '@/types/database';

export function PaymentUploadForm({
  bookingCode,
  token,
  locale,
}: {
  bookingCode: string;
  token?: string | null;
  locale: Locale;
}) {
  const t = useTranslations('payment');
  const router = useRouter();

  const [bankName, setBankName] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [transferDate, setTransferDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError(
        locale === 'id'
          ? 'Pilih file bukti transfer terlebih dahulu.'
          : 'Please attach your transfer receipt file.'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('bookingCode', bookingCode);
      if (token) formData.append('token', token);
      formData.append('bankName', bankName);
      formData.append('accountHolder', accountHolder);
      formData.append('transferDate', transferDate);
      if (notes) formData.append('notes', notes);
      formData.append('proofFile', file);

      const res = await fetch('/api/payments/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to upload payment proof.');
        return;
      }

      router.refresh();
    } catch {
      setError(
        locale === 'id'
          ? 'Gagal mengunggah bukti. Silakan coba lagi.'
          : 'Upload failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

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
            {t('senderBank')} *
          </label>
          <Input
            required
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="BCA / Mandiri / Wise"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('senderAccount')} *
          </label>
          <Input
            required
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('transferDate')} *
          </label>
          <Input
            type="date"
            required
            value={transferDate}
            onChange={(e) => setTransferDate(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('proofFile')} *
          </label>
          <input
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-xl border border-forest/20 bg-sage/30 px-3 py-2 text-xs text-charcoal file:mr-3 file:rounded-lg file:border-0 file:bg-forest file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
          {t('notes')}
        </label>
        <Textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <Button type="submit" variant="primary" size="lg" isLoading={loading}>
        <UploadCloud className="h-4 w-4" />
        {t('submitProof')}
      </Button>
    </form>
  );
}
