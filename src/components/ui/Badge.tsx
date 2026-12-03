import React from 'react';
import { cn } from '@/lib/utils/format';

type BadgeVariant = 'forest' | 'sage' | 'cream' | 'orangutan' | 'gold' | 'success' | 'warning' | 'danger' | 'neutral';

const badgeStyles: Record<BadgeVariant, string> = {
  forest: 'bg-forest text-white',
  sage: 'bg-sage text-forest border border-forest/15',
  cream: 'bg-cream text-charcoal border border-gold/40',
  orangutan: 'bg-orangutan/15 text-orangutan border border-orangutan/30',
  gold: 'bg-gold/25 text-forest border border-gold/50',
  success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-red-50 text-red-800 border border-red-200',
  neutral: 'bg-stone-100 text-stone-700 border border-stone-200',
};

export function Badge({
  children,
  variant = 'sage',
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium tracking-wide',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
