import type { MetadataRoute } from 'next';
import {
  getPublishedDestinations,
  getPublishedJournalPosts,
  getPublishedPackages,
} from '@/lib/data/public-queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const locales = ['id', 'en'] as const;
  const staticPaths = [
    '',
    '/destinations',
    '/packages',
    '/conservation',
    '/gallery',
    '/journal',
    '/about',
    '/contact',
    '/booking',
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1.0 : 0.8,
      });
    }
  }

  const [destinations, packages, posts] = await Promise.all([
    getPublishedDestinations(),
    getPublishedPackages(),
    getPublishedJournalPosts(),
  ]);

  for (const locale of locales) {
    for (const d of destinations) {
      entries.push({
        url: `${baseUrl}/${locale}/destinations/${d.slug}`,
        lastModified: new Date(d.updated_at),
        changeFrequency: 'monthly',
        priority: 0.75,
      });
    }
    for (const p of packages) {
      entries.push({
        url: `${baseUrl}/${locale}/packages/${p.slug}`,
        lastModified: new Date(p.updated_at),
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    }
    for (const post of posts) {
      entries.push({
        url: `${baseUrl}/${locale}/journal/${post.slug}`,
        lastModified: new Date(post.updated_at),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
