'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import type { JournalCategory, JournalPost } from '@/types/database';

export function JournalManager({
  posts,
  categories,
}: {
  posts: JournalPost[];
  categories: JournalCategory[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [authorName, setAuthorName] = useState('Rizal Harahap');
  const [coverUrl, setCoverUrl] = useState('/images/journal-habitat.svg');
  const [titleEn, setTitleEn] = useState('');
  const [titleId, setTitleId] = useState('');
  const [excerptEn, setExcerptEn] = useState('');
  const [excerptId, setExcerptId] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentId, setContentId] = useState('');

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('bucket', 'journal');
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
    const res = await fetch('/api/admin/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        category_id: categoryId || null,
        author_name: authorName,
        cover_image_url: coverUrl,
        title_en: titleEn,
        title_id: titleId,
        excerpt_en: excerptEn,
        excerpt_id: excerptId,
        content_en: contentEn,
        content_id: contentId,
        is_published: true,
      }),
    });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Failed to create article');
    } else {
      setShowCreate(false);
      setSlug('');
      setTitleEn('');
      setTitleId('');
      router.refresh();
    }
    setBusy(false);
  };

  const togglePublish = async (post: JournalPost) => {
    setBusy(true);
    await fetch('/api/admin/journal', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: post.id, is_published: !post.is_published }),
    });
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    await fetch(`/api/admin/journal?id=${id}`, { method: 'DELETE' });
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
          {showCreate ? 'Close Form' : 'New Bilingual Article'}
        </Button>
      </div>

      {showCreate ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-forest/15 bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              required
              placeholder="Slug (e.g. sumatra-canopy-guide)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <Select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en}
                </option>
              ))}
            </Select>
            <Input
              required
              placeholder="Author Name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <Input
              placeholder="Cover Image URL"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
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
            <Textarea
              required
              rows={2}
              placeholder="Excerpt (EN)"
              value={excerptEn}
              onChange={(e) => setExcerptEn(e.target.value)}
            />
            <Textarea
              required
              rows={2}
              placeholder="Excerpt (ID)"
              value={excerptId}
              onChange={(e) => setExcerptId(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              required
              rows={5}
              placeholder="Full Article Content (EN)"
              value={contentEn}
              onChange={(e) => setContentEn(e.target.value)}
            />
            <Textarea
              required
              rows={5}
              placeholder="Full Article Content (ID)"
              value={contentId}
              onChange={(e) => setContentId(e.target.value)}
            />
          </div>

          <Button type="submit" isLoading={busy}>
            Publish Article
          </Button>
        </form>
      ) : null}

      <div className="space-y-4">
        {posts.map((post) => {
          const enTr = post.translations?.find((t) => t.locale === 'en');
          return (
            <div
              key={post.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-forest/12 bg-white p-6 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={post.is_published ? 'success' : 'neutral'}>
                    {post.is_published ? 'Published' : 'Draft'}
                  </Badge>
                  <span className="text-xs text-charcoal/65">
                    {post.category?.name_en ?? 'Journal'} · {post.author_name}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-forest">
                  {enTr?.title ?? post.slug}
                </h3>
                <p className="mt-1 text-xs text-charcoal/70 line-clamp-1">
                  {enTr?.excerpt ?? ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => togglePublish(post)}
                >
                  {post.is_published ? 'Set Draft' : 'Publish'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busy}
                  onClick={() => handleDelete(post.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
