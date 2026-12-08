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
  Package,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { authClient } from '@/lib/auth-client';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const USER_SIDEBAR_ITEMS: SidebarItem[] = [
  { href: '/dashboard/user', label: 'Overview', icon: <Home className="h-5 w-5" /> },
  { href: '/dashboard/user/pizzas', label: 'Browse Pizzas', icon: <Pizza className="h-5 w-5" /> },
  { href: '/dashboard/user/custom-pizza', label: 'Custom Pizza', icon: <Utensils className="h-5 w-5" /> },
  { href: '/dashboard/user/orders', label: 'My Orders', icon: <Clock className="h-5 w-5" /> },
  { href: '/dashboard/user/profile', label: 'My Profile', icon: <User className="h-5 w-5" /> },
  { href: '/dashboard/user/addresses', label: 'Addresses', icon: <MapPin className="h-5 w-5" /> },
  { href: '/dashboard/user/notifications', label: 'Notifications', icon: <Bell className="h-5 w-5" /> },
  { href: '/dashboard/user/settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

const ADMIN_SIDEBAR_ITEMS: SidebarItem[] = [
  {href : '/dashboard/admin', label : 'Overview', icon : <Home className="h-5 w-5" />},
  {href : '/dashboard/admin/pizzas', label : 'Manage Pizzas', icon : <Pizza className="h-5 w-5" />},
  {href : '/dashboard/admin/orders', label : 'Manage Orders', icon : <Clock className="h-5 w-5" />},
  {href : '/dashboard/admin/users', label : 'Manage Users', icon : <User className="h-5 w-5" />},
  {href : '/dashboard/admin/notifications', label : 'Notifications', icon : <Bell className="h-5 w-5" />},
  {href : '/dashboard/admin/inventory', label : 'Inventory', icon : <Package className="h-5 w-5" />},
  {href : '/dashboard/admin/payments', label : 'Payments', icon : <Settings className="h-5 w-5" />},
  {href : '/dashboard/admin/reports', label : 'Reports', icon : <Settings className="h-5 w-5" />},
  {href : '/dashboard/admin/stock-alerts', label : 'Stock Alerts', icon : <Settings className="h-5 w-5" />},
  {href : '/dashboard/admin/settings', label : 'Settings', icon : <Settings className="h-5 w-5" />},
]
interface SidebarProps {
  onClose?: () => void;
  className?: string;
}

export function Sidebar({ onClose, className }: SidebarProps) {
  const { signOut } = useAuth();
  const session = authClient.useSession();
  const user = session.data?.user;
  const pathname = usePathname();

  const SIDEBAR_ITEMS = user?.role === 'ADMIN' ? ADMIN_SIDEBAR_ITEMS : USER_SIDEBAR_ITEMS;

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border z-40 flex flex-col shadow-lg transform transition-transform duration-300 ease-in-out',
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
          <span className="text-lg font-bold tracking-tight text-foreground">PizzaDash</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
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
            variant="outline"
            onClick={handleSignOut}
            className="w-full py-2.5 text-sm"
            disabled={false}
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </div>
    </aside>
  );
}
