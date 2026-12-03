'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Profile } from '@/types/database';

export function AdminProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp ?? '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    setError(null);
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullName,
        phone,
        whatsapp,
      }),
    });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Failed to update profile');
    } else {
      setSaved(true);
      router.refresh();
    }
    setBusy(false);
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl space-y-5 rounded-2xl border border-forest/15 bg-white p-6 sm:p-8"
    >
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}
      {saved ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Profile updated.
        </div>
      ) : null}

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-forest">
          Email
        </label>
        <Input disabled value={profile.email} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-forest">
          Full Name
        </label>
        <Input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-forest">
          Phone
        </label>
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-forest">
          WhatsApp
        </label>
        <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </div>

      <Button type="submit" isLoading={busy}>
        Update Admin Profile
      </Button>
    </form>
  );
}
