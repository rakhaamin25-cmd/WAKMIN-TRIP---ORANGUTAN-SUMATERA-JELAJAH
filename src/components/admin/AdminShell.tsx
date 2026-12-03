'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  Compass,
  CreditCard,
  Globe,
  Image as ImageIcon,
  Landmark,
  LayoutDashboard,
  Leaf,
  LogOut,
  Map,
  Menu,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { WakminLogo } from '@/components/brand/WakminLogo';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/format';
import type { Profile } from '@/types/database';

interface AdminShellProps {
  profile: Profile;
  pendingPaymentsCount: number;
  unreadMessagesCount: number;
  children: React.ReactNode;
}

const navItems = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/admin/payments', label: 'Payment Verification', icon: CreditCard },
  { href: '/admin/packages', label: 'Tour Packages', icon: Compass },
  { href: '/admin/destinations', label: 'Destinations', icon: Map },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/journal', label: 'Journal', icon: BookOpen },
  { href: '/admin/conservation', label: 'Conservation', icon: Leaf },
  { href: '/admin/settings', label: 'Website Settings', icon: Settings },
  { href: '/admin/bank-settings', label: 'Bank Settings', icon: Landmark },
  { href: '/admin/profile', label: 'Admin Profile', icon: UserCircle },
];

export function AdminShell({
  profile,
  pendingPaymentsCount,
  unreadMessagesCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const totalAlerts = pendingPaymentsCount + unreadMessagesCount;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin">
          <WakminLogo variant="primary" theme="light" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-sage lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-orangutan text-white'
                  : 'text-sage/85 hover:bg-white/10 hover:text-white'
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.href === '/admin/payments' && pendingPaymentsCount > 0 ? (
                <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-forest">
                  {pendingPaymentsCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          href="/en"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-sage/85 hover:bg-white/10"
        >
          <Globe className="h-4 w-4 text-gold" />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-sage/85 hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-orangutan" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-sage/30">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-forest/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-forest/15 p-2 text-forest lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-forest">
              WAKMIN Operations Control
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/admin/payments"
              className="relative rounded-full border border-forest/15 p-2 text-forest hover:bg-sage"
              title={`${pendingPaymentsCount} payments under review, ${unreadMessagesCount} new messages`}
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-orangutan text-[10px] font-bold text-white">
                  {totalAlerts}
                </span>
              ) : null}
            </Link>

            <Link
              href="/admin/profile"
              className="flex items-center gap-2 rounded-full border border-forest/15 bg-sage/40 px-3 py-1.5 text-xs font-medium text-forest hover:bg-sage"
            >
              <UserCircle className="h-4 w-4 text-orangutan" />
              <span className="hidden sm:inline">
                {profile.full_name || profile.email}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
