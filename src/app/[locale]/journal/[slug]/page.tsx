import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/Badge';
import {
  getJournalPostBySlug,
  getPublishedJournalPosts,
} from '@/lib/data/public-queries';
import { formatDisplayDate } from '@/lib/utils/format';
import type { Locale } from '@/types/database';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  const post = await getJournalPostBySlug(slug);
  if (!post) return {};

  const tr =
    post.translations?.find((x) => x.locale === locale) ??
    post.translations?.[0];

  return {
    title: tr?.seo_title ?? tr?.title ?? post.slug,
    description: tr?.seo_description ?? tr?.excerpt ?? undefined,
    openGraph: {
      title: tr?.seo_title ?? tr?.title ?? post.slug,
      description: tr?.seo_description ?? tr?.excerpt ?? undefined,
      images: [post.cover_image_url],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = (rawLocale === 'id' ? 'id' : 'en') as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'journal' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const [post, allPosts] = await Promise.all([
    getJournalPostBySlug(slug),
    getPublishedJournalPosts(),
  ]);

  if (!post) notFound();

  const tr =
    post.translations?.find((x) => x.locale === locale) ??
    post.translations?.[0];

  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Link
        href="/journal"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest hover:text-orangutan transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {common('back')}
      </Link>

      <div className="mt-6">
        {post.category ? (
          <Badge variant="sage">
            {locale === 'id' ? post.category.name_id : post.category.name_en}
          </Badge>
        ) : null}
        <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest sm:text-5xl">
          {tr?.title ?? post.slug}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-charcoal/80">
          {tr?.excerpt ?? ''}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-forest/10 py-4 text-xs text-charcoal/70">
          <span className="inline-flex items-center gap-1.5 font-medium text-forest">
            <User className="h-3.5 w-3.5 text-orangutan" />
            {post.author_name} ({post.author_role})
          </span>
          {post.published_at ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-orangutan" />
              {formatDisplayDate(post.published_at, locale)}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-orangutan" />
            {post.reading_time_minutes} {t('readTime')}
          </span>
        </div>
      </div>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-sage">
        <Image
          src={post.cover_image_url}
          alt={tr?.title ?? post.slug}
          fill
          priority
          className="object-cover"
        />
      </div>

      <div className="mt-10 space-y-5 text-base leading-[1.85] text-charcoal/90 whitespace-pre-line">
        {tr?.content ?? ''}
      </div>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-forest/15 pt-12">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            {t('relatedArticles')}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {related.map((item) => {
              const itemTr =
                item.translations?.find((x) => x.locale === locale) ??
                item.translations?.[0];
              return (
                <Link
                  key={item.id}
                  href={`/journal/${item.slug}`}
                  className="group rounded-2xl border border-forest/12 bg-sage/25 p-5 transition-colors hover:bg-sage/50"
                >
                  <p className="font-serif text-lg font-semibold text-forest group-hover:text-orangutan transition-colors">
                    {itemTr?.title ?? item.slug}
                  </p>
                  <p className="mt-2 text-sm text-charcoal/75 line-clamp-2">
                    {itemTr?.excerpt ?? ''}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
  );
}
