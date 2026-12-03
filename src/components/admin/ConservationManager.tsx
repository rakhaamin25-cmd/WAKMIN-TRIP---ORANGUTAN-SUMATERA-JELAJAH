'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import type { ConservationProgram } from '@/types/database';

export function ConservationManager({
  programs,
}: {
  programs: ConservationProgram[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Species Education');
  const [titleEn, setTitleEn] = useState('');
  const [titleId, setTitleId] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryId, setSummaryId] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentId, setContentId] = useState('');
  const [coverUrl, setCoverUrl] = useState('/images/conservation-rainforest.svg');

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('bucket', 'conservation');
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
    const res = await fetch('/api/admin/conservation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        category,
        title_en: titleEn,
        title_id: titleId,
        summary_en: summaryEn,
        summary_id: summaryId,
        content_en: contentEn,
        content_id: contentId,
        cover_image_url: coverUrl,
        is_published: true,
      }),
    });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Failed to add content');
    } else {
      setShowCreate(false);
      setSlug('');
      setTitleEn('');
      setTitleId('');
      router.refresh();
    }
    setBusy(false);
  };

  const togglePublish = async (p: ConservationProgram) => {
    setBusy(true);
    await fetch('/api/admin/conservation', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: p.id, is_published: !p.is_published }),
    });
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    await fetch(`/api/admin/conservation?id=${id}`, { method: 'DELETE' });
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
          {showCreate ? 'Close Form' : 'New Conservation Topic'}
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
              placeholder="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <Input
              required
              placeholder="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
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
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Summary (EN)"
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
            />
            <Input
              required
              placeholder="Summary (ID)"
              value={summaryId}
              onChange={(e) => setSummaryId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              required
              rows={4}
              placeholder="Content (EN)"
              value={contentEn}
              onChange={(e) => setContentEn(e.target.value)}
            />
            <Textarea
              required
              rows={4}
              placeholder="Content (ID)"
              value={contentId}
              onChange={(e) => setContentId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <Input
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="Cover Image URL"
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
            Save Topic
          </Button>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl border border-forest/12 bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <Badge variant={p.is_published ? 'success' : 'neutral'}>
                  {p.is_published ? 'Published' : 'Hidden'}
                </Badge>
                <span className="text-xs text-orangutan font-semibold">
                  {p.category}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                {p.title_en}
              </h3>
              <p className="mt-1 text-sm text-charcoal/75">{p.summary_en}</p>
            </div>

            <div className="mt-5 flex gap-2 border-t border-forest/10 pt-4">
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => togglePublish(p)}
              >
                {p.is_published ? 'Hide' : 'Publish'}
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={busy}
                onClick={() => handleDelete(p.id)}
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
