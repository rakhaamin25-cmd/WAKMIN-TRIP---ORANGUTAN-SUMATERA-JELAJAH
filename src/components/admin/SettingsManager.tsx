'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import type { SiteSettings } from '@/types/database';

export function SettingsManager({
  initialSettings,
  mode,
}: {
  initialSettings: SiteSettings;
  mode: 'website' | 'bank';
}) {
  const router = useRouter();
  const [form, setForm] = useState(initialSettings);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    setError(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to save settings');
      } else {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-3xl space-y-6 rounded-2xl border border-forest/15 bg-white p-6 sm:p-8"
    >
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {saved ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Settings saved successfully.
        </div>
      ) : null}

      {mode === 'bank' ? (
        <div className="space-y-4">
          <h2 className="font-serif text-xl font-semibold text-forest">
            Manual Bank Transfer Account
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-forest">
              Bank Name
            </label>
            <Input
              required
              value={form.bank_name}
              onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-forest">
              Account Number
            </label>
            <Input
              required
              value={form.bank_account_number}
              onChange={(e) =>
                setForm({ ...form, bank_account_number: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-forest">
              Account Holder Name
            </label>
            <Input
              required
              value={form.bank_account_holder}
              onChange={(e) =>
                setForm({ ...form, bank_account_holder: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-forest">
              Branch
            </label>
            <Input
              value={form.bank_branch ?? ''}
              onChange={(e) => setForm({ ...form, bank_branch: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                Brand Name
              </label>
              <Input
                value={form.brand_name}
                onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                Default Language
              </label>
              <Select
                value={form.default_locale}
                onChange={(e) =>
                  setForm({
                    ...form,
                    default_locale: e.target.value as 'id' | 'en',
                  })
                }
              >
                <option value="en">English (EN)</option>
                <option value="id">Bahasa Indonesia (ID)</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                Contact Email
              </label>
              <Input
                type="email"
                value={form.contact_email}
                onChange={(e) =>
                  setForm({ ...form, contact_email: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                WhatsApp Number
              </label>
              <Input
                value={form.whatsapp_number}
                onChange={(e) =>
                  setForm({ ...form, whatsapp_number: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                Instagram URL
              </label>
              <Input
                value={form.instagram_url ?? ''}
                onChange={(e) =>
                  setForm({ ...form, instagram_url: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                YouTube URL
              </label>
              <Input
                value={form.youtube_url ?? ''}
                onChange={(e) =>
                  setForm({ ...form, youtube_url: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                SEO Title (EN)
              </label>
              <Input
                value={form.seo_title_en}
                onChange={(e) =>
                  setForm({ ...form, seo_title_en: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                SEO Title (ID)
              </label>
              <Input
                value={form.seo_title_id}
                onChange={(e) =>
                  setForm({ ...form, seo_title_id: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                SEO Description (EN)
              </label>
              <Textarea
                rows={3}
                value={form.seo_description_en}
                onChange={(e) =>
                  setForm({ ...form, seo_description_en: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                SEO Description (ID)
              </label>
              <Textarea
                rows={3}
                value={form.seo_description_id}
                onChange={(e) =>
                  setForm({ ...form, seo_description_id: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      )}

      <Button type="submit" isLoading={busy}>
        Save Settings
      </Button>
    </form>
  );
}
