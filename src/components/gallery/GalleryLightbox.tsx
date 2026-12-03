'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem, Locale } from '@/types/database';
import { cn } from '@/lib/utils/format';

export function GalleryLightbox({
  items,
  locale,
}: {
  items: GalleryItem[];
  locale: Locale;
}) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return items;
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filtered.length]);

  const currentItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setLightboxIndex(null);
            }}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
              activeCategory === cat
                ? 'bg-forest text-white'
                : 'border border-forest/20 bg-white text-forest hover:bg-sage'
            )}
          >
            {cat === 'All' && locale === 'id' ? 'Semua' : cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => {
          const title = locale === 'id' ? item.title_id : item.title_en;
          const caption = locale === 'id' ? item.caption_id : item.caption_en;
          const alt = locale === 'id' ? item.alt_id : item.alt_en;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group overflow-hidden rounded-2xl border border-forest/12 bg-white text-left transition-all hover:-translate-y-1 cursor-pointer"
            >
              <div className="relative aspect-[4/3] bg-sage overflow-hidden">
                <Image
                  src={item.image_url}
                  alt={alt || title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-orangutan">
                  {item.category}
                </span>
                <h3 className="mt-1 font-serif text-lg font-semibold text-forest">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-charcoal/75 line-clamp-2">
                  {caption}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {currentItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest/95 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((idx) =>
                    idx === null ? 0 : (idx - 1 + filtered.length) % filtered.length
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((idx) =>
                    idx === null ? 0 : (idx + 1) % filtered.length
                  )
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          ) : null}

          <div className="max-w-4xl w-full">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black/20">
              <Image
                src={currentItem.image_url}
                alt={locale === 'id' ? currentItem.alt_id : currentItem.alt_en}
                fill
                className="object-contain"
              />
            </div>
            <div className="mt-4 text-center text-white">
              <h4 className="font-serif text-xl font-semibold">
                {locale === 'id' ? currentItem.title_id : currentItem.title_en}
              </h4>
              <p className="mt-1 text-sm text-sage/85">
                {locale === 'id' ? currentItem.caption_id : currentItem.caption_en}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
