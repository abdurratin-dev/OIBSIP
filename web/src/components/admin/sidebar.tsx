'use client';

import Link from 'next/link';
import {
  Home,
  ShoppingCart,
  Pizza,
  Package,
  AlertTriangle,
  Users,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AdminSidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const ADMIN_SIDEBAR_ITEMS: AdminSidebarItem[] = [
  { href: '/admin', label: 'Overview', icon: <Home className="h-5 w-5" /> },
  { href: '/admin/orders', label: 'Order Management', icon: <ShoppingCart className="h-5 w-5" /> },
  { href: '/admin/pizzas', label: 'Pizza Management', icon: <Pizza className="h-5 w-5" /> },
  { href: '/admin/inventory', label: 'Inventory', icon: <Package className="h-5 w-5" /> },
  { href: '/admin/stock-alerts', label: 'Stock Alerts', icon: <AlertTriangle className="h-5 w-5" /> },
  { href: '/admin/customers', label: 'Customers', icon: <Users className="h-5 w-5" /> },
  { href: '/admin/payments', label: 'Payments', icon: <CreditCard className="h-5 w-5" /> },
  { href: '/admin/reports', label: 'Reports', icon: <BarChart3 className="h-5 w-5" /> },
  { href: '/admin/notifications', label: 'Notifications', icon: <Bell className="h-5 w-5" /> },
  { href: '/admin/settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

interface AdminSidebarProps {
  className?: string;
}

export function AdminSidebar({ className }: AdminSidebarProps) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const sessionUser = user as { name?: string | null; email?: string | null; image?: string | null; role?: string | null } | null;

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border z-40 flex flex-col shadow-lg',
        className
      )}
    >
      <div className="flex flex-col h-full">
        {/* Brand */}
        <div className="flex items-center gap-2 px-6 py-6 border-b border-border">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="text-orange-500"
          >
            <path d="M12 2L15 8H9L12 2Z" />
            <path d="M2 12C2 6.477 6.477 2 12 2S22 6.477 22 12 17.523 22 12 22 2 17.523 2 12ZM12 20C7.582 20 4 16.418 4 12S7.582 4 12 4S20 7.582 20 12S16.418 20 12 20Z" />
            <path d="M12 14C10.343 14 9 12.657 9 11S10.343 8 12 8S15 9.343 15 11S13.657 14 12 14Z" />
          </svg>
          <span className="text-lg font-bold tracking-tight text-foreground">
            PizzaDash Admin
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {ADMIN_SIDEBAR_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                    : 'text-foreground/70 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-accent'
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative h-10 w-10 rounded-full overflow-hidden bg-muted">
              {user?.image ? (
                <img src={user.image} alt={user.name} className="size-full object-cover" />
              ) : (
                <div className="size-full flex items-center justify-center bg-primary text-primary-foreground text-sm font-semibold">
                  {sessionUser?.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
              )}
              <span className="absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-emerald-500 text-primary-foreground bg-blend-color ring-2 ring-background text-[10px] font-bold">
                ADMIN
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">
                {sessionUser?.name || 'Admin'}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {sessionUser?.email} • {sessionUser?.role}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleSignOut}
            className="w-full py-2.5 text-sm"
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </div>
    </aside>
  );
}
