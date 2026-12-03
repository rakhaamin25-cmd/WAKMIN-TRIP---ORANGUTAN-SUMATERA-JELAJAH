'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { Menu, X, Compass, User, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { WakminLogo } from '@/components/brand/WakminLogo';
import { LocaleSwitcher } from './LocaleSwitcher';
import { cn } from '@/lib/utils/format';

interface NavbarProps {
  userEmail?: string | null;
  userRole?: string | null;
}

export function Navbar({ userEmail, userRole }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = useTranslations('nav');
  const pathname = usePathname();

  const navLinks = [
    { href: '/destinations', label: t('destinations') },
    { href: '/packages', label: t('packages') },
    { href: '/conservation', label: t('conservation') },
    { href: '/gallery', label: t('gallery') },
    { href: '/journal', label: t('journal') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="WAKMIN TRIP Home">
          <WakminLogo variant="primary" />
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-sm font-medium transition-colors',
                  active ? 'text-orangutan' : 'text-charcoal hover:text-forest'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <LocaleSwitcher />
          <Link
            href="/booking/lookup"
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest/20 px-3 py-2 text-xs font-medium text-forest hover:bg-sage transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            {t('checkBooking')}
          </Link>
          {userEmail ? (
            <div className="flex items-center gap-2">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3 py-2 text-xs font-medium text-forest hover:bg-forest hover:text-white transition-colors"
              >
                <User className="h-3.5 w-3.5" />
                {t('account')}
              </Link>
              {userRole === 'admin' ? (
                <NextLink
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-xl bg-forest px-3 py-2 text-xs font-medium text-white hover:bg-jungle transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t('admin')}
                </NextLink>
              ) : null}
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex items-center rounded-xl bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-jungle transition-colors"
            >
              {t('login')}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LocaleSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 text-forest hover:bg-sage"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-forest/10 bg-white px-4 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active ? 'bg-sage text-forest' : 'text-charcoal hover:bg-sage/60'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-forest/10 pt-3">
              <Link
                href="/booking/lookup"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-forest/20 px-3 py-2.5 text-xs font-medium text-forest"
              >
                <Compass className="h-3.5 w-3.5" />
                {t('checkBooking')}
              </Link>
              {userEmail ? (
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-2.5 text-xs font-medium text-white"
                >
                  <User className="h-3.5 w-3.5" />
                  {t('account')}
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-xl bg-forest px-3 py-2.5 text-xs font-medium text-white"
                >
                  {t('login')}
                </Link>
              )}
            </div>
            {userRole === 'admin' ? (
              <NextLink
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-orangutan px-3 py-2.5 text-xs font-medium text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('admin')}
              </NextLink>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
