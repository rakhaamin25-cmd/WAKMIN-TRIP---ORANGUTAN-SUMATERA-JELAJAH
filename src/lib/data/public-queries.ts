import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
import type {
  ConservationProgram,
  Destination,
  GalleryItem,
  JournalCategory,
  JournalPost,
  SiteSettings,
  TourPackage,
} from '@/types/database';
import {
  DEFAULT_CONSERVATION_PROGRAMS,
  DEFAULT_DESTINATIONS,
  DEFAULT_GALLERY,
  DEFAULT_JOURNAL_CATEGORIES,
  DEFAULT_JOURNAL_POSTS,
  DEFAULT_PACKAGES,
  DEFAULT_SITE_SETTINGS,
} from './catalog-defaults';

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return data as SiteSettings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublishedDestinations(): Promise<Destination[]> {
  if (!isSupabaseConfigured()) return DEFAULT_DESTINATIONS;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('name_en', { ascending: true });
    if (error || !data) return DEFAULT_DESTINATIONS;
    return data as Destination[];
  } catch {
    return DEFAULT_DESTINATIONS;
  }
}

export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_DESTINATIONS.find((d) => d.slug === slug) ?? null;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    return data as Destination;
  } catch {
    return DEFAULT_DESTINATIONS.find((d) => d.slug === slug) ?? null;
  }
}

export async function getPublishedPackages(): Promise<TourPackage[]> {
  if (!isSupabaseConfigured()) return DEFAULT_PACKAGES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('packages')
      .select(
        `
        *,
        destination:destinations(*),
        departures:package_departures(*)
      `
      )
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (error || !data) return DEFAULT_PACKAGES;
    return data as TourPackage[];
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export async function getPackageBySlug(slug: string): Promise<TourPackage | null> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PACKAGES.find((p) => p.slug === slug) ?? null;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('packages')
      .select(
        `
        *,
        destination:destinations(*),
        images:package_images(*),
        itineraries:itineraries(*),
        departures:package_departures(*)
      `
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error || !data) return null;

    const pkg = data as TourPackage;
    if (pkg.itineraries) {
      pkg.itineraries.sort((a, b) => a.day_number - b.day_number);
    }
    if (pkg.images) {
      pkg.images.sort((a, b) => a.sort_order - b.sort_order);
    }
    if (pkg.departures) {
      pkg.departures.sort((a, b) => a.departure_date.localeCompare(b.departure_date));
    }
    return pkg;
  } catch {
    return DEFAULT_PACKAGES.find((p) => p.slug === slug) ?? null;
  }
}

export async function getPublishedGallery(): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_GALLERY;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return DEFAULT_GALLERY;
    return data as GalleryItem[];
  } catch {
    return DEFAULT_GALLERY;
  }
}

export async function getJournalCategories(): Promise<JournalCategory[]> {
  if (!isSupabaseConfigured()) return DEFAULT_JOURNAL_CATEGORIES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('journal_categories')
      .select('*')
      .order('name_en', { ascending: true });
    if (error || !data) return DEFAULT_JOURNAL_CATEGORIES;
    return data as JournalCategory[];
  } catch {
    return DEFAULT_JOURNAL_CATEGORIES;
  }
}

export async function getPublishedJournalPosts(): Promise<JournalPost[]> {
  if (!isSupabaseConfigured()) return DEFAULT_JOURNAL_POSTS;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('journal_posts')
      .select(
        `
        *,
        category:journal_categories(*),
        translations:journal_translations(*)
      `
      )
      .eq('is_published', true)
      .order('published_at', { ascending: false });
    if (error || !data) return DEFAULT_JOURNAL_POSTS;
    return data as JournalPost[];
  } catch {
    return DEFAULT_JOURNAL_POSTS;
  }
}

export async function getJournalPostBySlug(slug: string): Promise<JournalPost | null> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_JOURNAL_POSTS.find((p) => p.slug === slug) ?? null;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('journal_posts')
      .select(
        `
        *,
        category:journal_categories(*),
        translations:journal_translations(*)
      `
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error || !data) return null;
    return data as JournalPost;
  } catch {
    return DEFAULT_JOURNAL_POSTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getConservationPrograms(): Promise<ConservationProgram[]> {
  if (!isSupabaseConfigured()) return DEFAULT_CONSERVATION_PROGRAMS;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('conservation_programs')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return DEFAULT_CONSERVATION_PROGRAMS;
    return data as ConservationProgram[];
  } catch {
    return DEFAULT_CONSERVATION_PROGRAMS;
  }
}
