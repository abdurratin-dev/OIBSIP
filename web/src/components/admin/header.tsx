'use client';

import React from 'react';
import { Menu, Search, Bell as BellIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

function AdminHeader({
  title,
  subtitle,
  className,
}: AdminHeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <>
      {/*
        Mobile header + nav drawer placeholder — sidebar is always visible on lg+.
        On mobile, the sidebar is hidden and this header provides the menu toggle.
      */}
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
            <span className="flex items-center gap-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400">
              PizzaDash Admin
            </span>
          </div>
        </div>
      </div>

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
      </div>
    </>
  );
}

export { AdminHeader };
export default AdminHeader;
