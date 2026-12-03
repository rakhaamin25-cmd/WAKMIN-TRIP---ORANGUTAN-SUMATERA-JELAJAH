'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/format';

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('common');

  const switchTo = (nextLocale: 'id' | 'en') => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-forest/20 bg-sage/60 p-0.5 text-xs font-medium',
        className
      )}
      role="group"
      aria-label={t('switchLanguage')}
    >
      <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-forest/70" />
      <button
        type="button"
        onClick={() => switchTo('id')}
        className={cn(
          'rounded-full px-2.5 py-1 transition-colors cursor-pointer',
          locale === 'id'
            ? 'bg-forest text-white'
            : 'text-charcoal hover:text-forest'
        )}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => switchTo('en')}
        className={cn(
          'rounded-full px-2.5 py-1 transition-colors cursor-pointer',
          locale === 'en'
            ? 'bg-forest text-white'
            : 'text-charcoal hover:text-forest'
        )}
      >
        EN
      </button>
    </div>
  );
}
