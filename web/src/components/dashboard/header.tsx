'use client';

import React from 'react';
import { Menu, Search, Bell as BellIcon, ShoppingCart } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MobileNav } from './mobile-nav';

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  showMobileMenu?: boolean;
  className?: string;
}

export function DashboardHeader({
  title,
  subtitle,
  showMobileMenu = true,
  className,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <>
      {showMobileMenu && (
        <div className="lg:hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/50 backdrop-blur sticky top-0 z-20">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-muted-foreground hover:bg-muted transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400"
              >
                <ShoppingCart className="h-4 w-4" /> Dashboard
              </Link>
            </div>
          </div>
          <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
        </div>
      )}

      <div
        className={cn(
          'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-border bg-background/50 backdrop-blur sticky top-0 z-20 px-6 py-4',
          className
        )}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:flex">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search..."
              className="pl-9 pr-3 py-1.5 rounded-full border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-48"
            />
          </div>
          <button
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Notifications"
          >
            <BellIcon className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-orange-500 border-2 border-background" />
          </button>
          <div className="hidden lg:flex items-center gap-2">
            <Link
              href="/dashboard/orders"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-input bg-input/10 text-sm font-medium text-foreground hover:bg-input/20 transition-colors"
            >
              <ShoppingCart className="h-4 w-4" /> Orders
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
