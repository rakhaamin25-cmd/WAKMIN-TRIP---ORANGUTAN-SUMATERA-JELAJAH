import React from 'react';
import { cn } from '@/lib/utils/format';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-forest/10 bg-white transition-all duration-300',
        className
      )}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  theme = 'dark',
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  theme?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            'text-xs font-semibold uppercase tracking-[0.2em] mb-3',
            theme === 'light' ? 'text-gold' : 'text-orangutan'
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={cn(
          'font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight',
          theme === 'light' ? 'text-white' : 'text-forest'
        )}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={cn(
            'mt-4 text-base sm:text-lg leading-relaxed',
            theme === 'light' ? 'text-sage/85' : 'text-charcoal/80'
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
