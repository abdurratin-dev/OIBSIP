'use client';

import React from 'react';
import { Menu, Search, Bell as BellIcon, ShoppingCart } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MobileNav } from './mobile-nav';
import { SidebarTrigger } from '../ui/sidebar';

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
      <div
        className={cn(
          'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-border bg-background/50 backdrop-blur sticky top-0 z-20 px-6 py-4',
          className
        )}
      >
        <div className='flex items-center md:hidden'>

        <SidebarTrigger />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:flex">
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
