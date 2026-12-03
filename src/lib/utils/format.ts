import type { CurrencyCode, Locale } from '@/types/database';
import { format, parseISO } from 'date-fns';
import { enUS, id as idLocale } from 'date-fns/locale';

export function formatCurrency(amount: number, currency: CurrencyCode = 'IDR', locale: Locale = 'en'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(dateString: string, locale: Locale = 'en', pattern = 'dd MMM yyyy'): string {
  try {
    const parsed = parseISO(dateString);
    return format(parsed, pattern, {
      locale: locale === 'id' ? idLocale : enUS,
    });
  } catch {
    return dateString;
  }
}

export function pickLocalized<T extends Record<string, unknown>>(
  record: T,
  field: string,
  locale: Locale
): string {
  const localizedKey = `${field}_${locale}`;
  const fallbackKey = `${field}_${locale === 'id' ? 'en' : 'id'}`;
  const val = record[localizedKey] ?? record[fallbackKey];
  return typeof val === 'string' ? val : '';
}

export function pickLocalizedList<T extends Record<string, unknown>>(
  record: T,
  field: string,
  locale: Locale
): string[] {
  const localizedKey = `${field}_${locale}`;
  const fallbackKey = `${field}_${locale === 'id' ? 'en' : 'id'}`;
  const val = record[localizedKey] ?? record[fallbackKey];
  return Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
