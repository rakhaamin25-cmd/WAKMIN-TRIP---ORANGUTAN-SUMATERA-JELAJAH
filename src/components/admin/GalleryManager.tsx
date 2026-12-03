'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import type { GalleryItem } from '@/types/database';

export function GalleryManager({ items }: { items: GalleryItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [titleId, setTitleId] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionId, setCaptionId] = useState('');
  const [category, setCategory] = useState('Wildlife');
  const [imageUrl, setImageUrl] = useState('/images/orangutan-canopy.svg');

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('bucket', 'gallery');
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok && json.url) setImageUrl(json.url);
    else setError(json.error ?? 'Upload failed');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title_en: titleEn,
        title_id: titleId,
        caption_en: captionEn,
        caption_id: captionId,
        category,
        image_url: imageUrl,
      }),
    });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Failed to add photo');
    } else {
      setTitleEn('');
      setTitleId('');
      setCaptionEn('');
      setCaptionId('');
      router.refresh();
    }
    setBusy(false);
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    await fetch(`/api/admin/gallery?id=${id}`, { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-forest/15 bg-white p-6"
      >
        <h2 className="font-serif text-xl font-semibold text-forest">
          Add Photo to Gallery
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            required
            placeholder="Title (EN)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
          />
          <Input
            required
            placeholder="Title (ID)"
            value={titleId}
            onChange={(e) => setTitleId(e.target.value)}
          />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Wildlife">Wildlife</option>
            <option value="Destinations">Destinations</option>
            <option value="Expeditions">Expeditions</option>
            <option value="Conservation">Conservation</option>
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            placeholder="Caption (EN)"
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
          />
          <Input
            placeholder="Caption (ID)"
            value={captionId}
            onChange={(e) => setCaptionId(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 items-center">
          <Input
            required
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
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
          <Plus className="h-4 w-4" />
          Add Gallery Photo
        </Button>
      </form>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-forest/12 bg-white"
          >
            <div className="relative aspect-[4/3] bg-sage">
              <Image
                src={item.image_url}
                alt={item.alt_en || item.title_en}
                fill
                className="object-cover"
              />
            </div>
            <div className="p-4 flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase text-orangutan">
                  {item.category}
                </p>
                <p className="font-serif text-base font-semibold text-forest">
                  {item.title_en}
                </p>
                <p className="text-xs text-charcoal/70 line-clamp-2">
                  {item.caption_en}
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                disabled={busy}
                onClick={() => handleDelete(item.id)}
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
