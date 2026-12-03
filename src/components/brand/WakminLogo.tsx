import React from 'react';
import { cn } from '@/lib/utils/format';

interface WakminLogoProps {
  variant?: 'primary' | 'secondary' | 'icon';
  theme?: 'dark' | 'light';
  className?: string;
}

/**
 * Custom WAKMIN TRIP emblem combining:
 * - Sumatran orangutan face silhouette & warm facial disc
 * - Tropical rainforest leaf framing
 * - Compass / trail exploration arc
 */
export function WakminIcon({
  theme = 'dark',
  className,
}: {
  theme?: 'dark' | 'light';
  className?: string;
}) {
  const leafFill = theme === 'light' ? '#E8EFE9' : '#173D30';
  const veinStroke = theme === 'light' ? '#D6B77B' : '#D6B77B';
  const ringStroke = theme === 'light' ? '#D6B77B' : '#285A43';
  const faceFill = '#B77845';
  const innerFace = theme === 'light' ? '#F3EBDD' : '#F3EBDD';
  const featureStroke = '#173D30';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      {/* Exploration compass ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke={ringStroke}
        strokeWidth="2"
        strokeDasharray="6 3"
      />
      <path
        d="M32 3L34.5 8.5H29.5L32 3Z"
        fill="#D6B77B"
      />

      {/* Tropical rainforest leaf backdrop */}
      <path
        d="M12 36C12 20 22 10 38 11C48 11.6 53 19 52 31C51 43 41 53 27 52C17.5 51.3 12 45 12 36Z"
        fill={leafFill}
      />
      {/* Leaf central vein / trail line */}
      <path
        d="M16 47C23 40 31 28 46 16"
        stroke={veinStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Sumatran Orangutan noble face emblem */}
      <circle cx="32" cy="33" r="13.5" fill={faceFill} />
      {/* Cheek pads / hair crown */}
      <path
        d="M19 31C19 23.5 24.8 18.5 32 18.5C39.2 18.5 45 23.5 45 31C45 35 43.2 38.5 40.5 40.8C38.2 42.7 35.3 44 32 44C28.7 44 25.8 42.7 23.5 40.8C20.8 38.5 19 35 19 31Z"
        fill={faceFill}
      />
      {/* Inner facial mask */}
      <ellipse cx="32" cy="34.5" rx="9" ry="7.8" fill={innerFace} />
      {/* Brow ridge */}
      <path
        d="M24.5 30.2C27.2 28.6 30 28.6 32 29.8C34 28.6 36.8 28.6 39.5 30.2"
        stroke={featureStroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Gentle eyes */}
      <circle cx="28" cy="32.5" r="1.4" fill={featureStroke} />
      <circle cx="36" cy="32.5" r="1.4" fill={featureStroke} />
      {/* Nose & calm expression */}
      <path
        d="M30.5 36C31.5 36.7 32.5 36.7 33.5 36"
        stroke={featureStroke}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M28.5 39C30.6 40.3 33.4 40.3 35.5 39"
        stroke={featureStroke}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WakminLogo({
  variant = 'primary',
  theme = 'dark',
  className,
}: WakminLogoProps) {
  if (variant === 'icon') {
    return <WakminIcon theme={theme} className={cn('h-10 w-10', className)} />;
  }

  const titleColor = theme === 'light' ? 'text-white' : 'text-forest';
  const subColor = theme === 'light' ? 'text-gold' : 'text-orangutan';
  const taglineColor = theme === 'light' ? 'text-sage/80' : 'text-charcoal/75';

  if (variant === 'secondary') {
    return (
      <div className={cn('inline-flex flex-col items-center text-center', className)}>
        <WakminIcon theme={theme} className="h-14 w-14 mb-2" />
        <span className={cn('font-serif text-xl font-bold tracking-wide', titleColor)}>
          WAKMIN TRIP
        </span>
        <span className={cn('text-[10px] font-semibold uppercase tracking-[0.22em]', subColor)}>
          Orangutan Sumatera Jelajah
        </span>
        <span className={cn('mt-1 text-xs italic', taglineColor)}>
          Into the Wild, Beyond the Ordinary.
        </span>
      </div>
    );
  }

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <WakminIcon theme={theme} className="h-10 w-10 sm:h-11 sm:w-11" />
      <div className="flex flex-col leading-none">
        <span className={cn('font-serif text-lg sm:text-xl font-bold tracking-wide', titleColor)}>
          WAKMIN TRIP
        </span>
        <span className={cn('mt-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em]', subColor)}>
          Orangutan Sumatera Jelajah
        </span>
      </div>
    </div>
  );
}
