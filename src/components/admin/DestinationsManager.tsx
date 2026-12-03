'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import type { Destination } from '@/types/database';

export function DestinationsManager({
  destinations,
}: {
  destinations: Destination[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameId, setNameId] = useState('');
  const [region, setRegion] = useState('North Sumatra');
  const [taglineEn, setTaglineEn] = useState('');
  const [taglineId, setTaglineId] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionId, setDescriptionId] = useState('');
  const [coverUrl, setCoverUrl] = useState('/images/dest-bukit-lawang.svg');

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('bucket', 'destination-images');
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok && json.url) setCoverUrl(json.url);
    else setError(json.error ?? 'Upload failed');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch('/api/admin/destinations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        name_en: nameEn,
        name_id: nameId,
        region,
        tagline_en: taglineEn,
        tagline_id: taglineId,
        description_en: descriptionEn,
        description_id: descriptionId,
        cover_image_url: coverUrl,
        is_featured: true,
        is_published: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) setError(json.error ?? 'Create failed');
    else {
      setShowCreate(false);
      setSlug('');
      setNameEn('');
      setNameId('');
      router.refresh();
    }
    setBusy(false);
  };

  const togglePublish = async (d: Destination) => {
    setBusy(true);
    await fetch('/api/admin/destinations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: d.id, is_published: !d.is_published }),
    });
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    await fetch(`/api/admin/destinations?id=${id}`, { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button type="button" onClick={() => setShowCreate((v) => !v)}>
          <Plus className="h-4 w-4" />
          {showCreate ? 'Close Form' : 'New Destination'}
        </Button>
      </div>

      {showCreate ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-forest/15 bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Slug (e.g. ketambe)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <Input
              required
              placeholder="Region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Name (EN)"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
            <Input
              required
              placeholder="Name (ID)"
              value={nameId}
              onChange={(e) => setNameId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Tagline (EN)"
              value={taglineEn}
              onChange={(e) => setTaglineEn(e.target.value)}
            />
            <Input
              required
              placeholder="Tagline (ID)"
              value={taglineId}
              onChange={(e) => setTaglineId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              required
              rows={3}
              placeholder="Description (EN)"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
            />
            <Textarea
              required
              rows={3}
              placeholder="Description (ID)"
              value={descriptionId}
              onChange={(e) => setDescriptionId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <Input
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="Cover image URL"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
              className="text-xs"
            />
          </div>
          <Button type="submit" isLoading={busy}>
            Save Destination
          </Button>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {destinations.map((d) => (
          <div
            key={d.id}
            className="flex flex-col justify-between rounded-2xl border border-forest/12 bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <Badge variant={d.is_published ? 'success' : 'neutral'}>
                  {d.is_published ? 'Published' : 'Draft'}
                </Badge>
                <span className="text-xs text-charcoal/65">{d.region}</span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                {d.name_en}
              </h3>
              <p className="mt-1 text-sm text-charcoal/75">{d.tagline_en}</p>
            </div>

            <div className="mt-5 flex gap-2 border-t border-forest/10 pt-4">
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => togglePublish(d)}
              >
                {d.is_published ? 'Unpublish' : 'Publish'}
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={busy}
                onClick={() => handleDelete(d.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
