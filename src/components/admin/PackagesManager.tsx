'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Destination, TourPackage } from '@/types/database';

export function PackagesManager({
  packages,
  destinations,
}: {
  packages: TourPackage[];
  destinations: Destination[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [slug, setSlug] = useState('');
  const [destinationId, setDestinationId] = useState(destinations[0]?.id ?? '');
  const [titleEn, setTitleEn] = useState('');
  const [titleId, setTitleId] = useState('');
  const [subtitleEn, setSubtitleEn] = useState('');
  const [subtitleId, setSubtitleId] = useState('');
  const [overviewEn, setOverviewEn] = useState('');
  const [overviewId, setOverviewId] = useState('');
  const [durationDays, setDurationDays] = useState(2);
  const [durationNights, setDurationNights] = useState(1);
  const [difficulty, setDifficulty] = useState<'easy' | 'moderate' | 'challenging'>('moderate');
  const [priceIdr, setPriceIdr] = useState(2500000);
  const [priceUsd, setPriceUsd] = useState(165);
  const [maxParticipants, setMaxParticipants] = useState(6);
  const [coverUrl, setCoverUrl] = useState('/images/orangutan-canopy.svg');

  // Departure add state
  const [depPkgId, setDepPkgId] = useState<string | null>(null);
  const [depDate, setDepDate] = useState('');
  const [depCap, setDepCap] = useState(6);

  const handleImageUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('bucket', 'package-images');
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok && json.url) {
      setCoverUrl(json.url);
    } else {
      setError(json.error ?? 'Image upload failed');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          destination_id: destinationId || null,
          title_en: titleEn,
          title_id: titleId,
          subtitle_en: subtitleEn,
          subtitle_id: subtitleId,
          overview_en: overviewEn,
          overview_id: overviewId,
          duration_days: durationDays,
          duration_nights: durationNights,
          difficulty,
          price_idr: priceIdr,
          price_usd: priceUsd,
          max_participants: maxParticipants,
          cover_image_url: coverUrl,
          is_featured: true,
          is_published: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to create package');
      } else {
        setShowCreate(false);
        setSlug('');
        setTitleEn('');
        setTitleId('');
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const togglePublish = async (pkg: TourPackage) => {
    setBusy(true);
    await fetch('/api/admin/packages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: pkg.id, is_published: !pkg.is_published }),
    });
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    const res = await fetch(`/api/admin/packages?id=${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Cannot delete package with existing bookings.');
    }
    setBusy(false);
    router.refresh();
  };

  const handleAddDeparture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depPkgId || !depDate) return;
    setBusy(true);
    const res = await fetch('/api/admin/packages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'departure',
        package_id: depPkgId,
        departure_date: depDate,
        total_capacity: depCap,
      }),
    });
    if (!res.ok) {
      const j = await res.json();
      setError(j.error ?? 'Failed to add departure date.');
    } else {
      setDepPkgId(null);
      setDepDate('');
      router.refresh();
    }
    setBusy(false);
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
          {showCreate ? 'Close Form' : 'New Tour Package'}
        </Button>
      </div>

      {showCreate ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-forest/15 bg-white p-6"
        >
          <h2 className="font-serif text-xl font-semibold text-forest">
            Create Tour Package
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              required
              placeholder="Slug (e.g. bukit-lawang-3d2n)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <Select
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name_en}
                </option>
              ))}
            </Select>
            <Select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'easy' | 'moderate' | 'challenging')
              }
            >
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="challenging">Challenging</option>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Title (English)"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
            />
            <Input
              required
              placeholder="Title (Bahasa Indonesia)"
              value={titleId}
              onChange={(e) => setTitleId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Subtitle (English)"
              value={subtitleEn}
              onChange={(e) => setSubtitleEn(e.target.value)}
            />
            <Input
              required
              placeholder="Subtitle (Bahasa Indonesia)"
              value={subtitleId}
              onChange={(e) => setSubtitleId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              required
              rows={3}
              placeholder="Overview (English)"
              value={overviewEn}
              onChange={(e) => setOverviewEn(e.target.value)}
            />
            <Textarea
              required
              rows={3}
              placeholder="Overview (Bahasa Indonesia)"
              value={overviewId}
              onChange={(e) => setOverviewId(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-5">
            <div>
              <label className="text-xs text-charcoal/70">Days</label>
              <Input
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs text-charcoal/70">Nights</label>
              <Input
                type="number"
                min={0}
                value={durationNights}
                onChange={(e) => setDurationNights(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs text-charcoal/70">Price IDR</label>
              <Input
                type="number"
                min={100000}
                value={priceIdr}
                onChange={(e) => setPriceIdr(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs text-charcoal/70">Price USD</label>
              <Input
                type="number"
                min={10}
                value={priceUsd}
                onChange={(e) => setPriceUsd(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs text-charcoal/70">Max Guests</label>
              <Input
                type="number"
                min={1}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
              />
            </div>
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
                if (f) handleImageUpload(f);
              }}
              className="text-xs"
            />
          </div>
          <Button type="submit" isLoading={busy}>
            Save Package
          </Button>
        </form>
      ) : null}

      <div className="space-y-4">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-2xl border border-forest/12 bg-white p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={pkg.is_published ? 'success' : 'neutral'}>
                    {pkg.is_published ? 'Published' : 'Draft'}
                  </Badge>
                  <Badge variant="cream">{pkg.difficulty}</Badge>
                  <span className="text-xs text-charcoal/65">
                    {pkg.duration_days}D/{pkg.duration_nights}N · Max{' '}
                    {pkg.max_participants}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-forest">
                  {pkg.title_en}
                </h3>
                <p className="text-xs text-charcoal/70">
                  {formatCurrency(pkg.price_idr, 'IDR', 'en')} /{' '}
                  {formatCurrency(pkg.price_usd, 'USD', 'en')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDepPkgId(depPkgId === pkg.id ? null : pkg.id)
                  }
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Add Date
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => togglePublish(pkg)}
                >
                  {pkg.is_published ? 'Unpublish' : 'Publish'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busy}
                  onClick={() => handleDelete(pkg.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {pkg.departures && pkg.departures.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-forest/10 pt-3">
                {pkg.departures.map((d) => (
                  <span
                    key={d.id}
                    className="rounded-lg bg-sage/50 px-3 py-1 text-xs text-forest"
                  >
                    {formatDisplayDate(d.departure_date, 'en')} (
                    {d.total_capacity - d.reserved_seats - d.booked_seats}/
                    {d.total_capacity} left)
                  </span>
                ))}
              </div>
            ) : null}

            {depPkgId === pkg.id ? (
              <form
                onSubmit={handleAddDeparture}
                className="mt-4 flex flex-wrap items-end gap-3 border-t border-forest/10 pt-4"
              >
                <div>
                  <label className="block text-xs text-charcoal/70">
                    Departure Date
                  </label>
                  <Input
                    type="date"
                    required
                    value={depDate}
                    onChange={(e) => setDepDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-charcoal/70">
                    Capacity
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={30}
                    value={depCap}
                    onChange={(e) => setDepCap(Number(e.target.value))}
                  />
                </div>
                <Button type="submit" size="sm" isLoading={busy}>
                  Save Departure
                </Button>
              </form>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
