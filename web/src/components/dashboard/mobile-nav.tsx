'use client';

import Link from 'next/link';
import {
  Home,
  Pizza,
  Utensils,
  Clock,
  User,
  MapPin,
  Bell,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  className?: string;
}

const MOBILE_ITEMS: Array<{
  href: string;
  label: string;
  icon: React.ReactNode;
}> = [
  { href: '/dashboard', label: 'Overview', icon: <Home className="h-5 w-5" /> },
  { href: '/dashboard/pizzas', label: 'Browse Pizzas', icon: <Pizza className="h-5 w-5" /> },
  { href: '/dashboard/custom-pizza', label: 'Custom Pizza', icon: <Utensils className="h-5 w-5" /> },
  { href: '/dashboard/orders', label: 'My Orders', icon: <Clock className="h-5 w-5" /> },
  { href: '/dashboard/profile', label: 'My Profile', icon: <User className="h-5 w-5" /> },
  { href: '/dashboard/addresses', label: 'Addresses', icon: <MapPin className="h-5 w-5" /> },
  { href: '/dashboard/notifications', label: 'Notifications', icon: <Bell className="h-5 w-5" /> },
  { href: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

export function MobileNav({ open, onClose, className }: MobileNavProps) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();

  if (!open) return null;

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  return (
    <div className={cn('fixed inset-0 z-50 flex flex-col', className)}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="relative flex-1 flex flex-col bg-card border-l border-border shadow-2xl transform transition-transform duration-300 ease-in-out translate-x-0">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Menu</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {MOBILE_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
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
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">
                {user?.name || 'Customer'}
              </p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="destructive"
            onClick={handleSignOut}
            className="w-full py-2.5 text-sm"
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
