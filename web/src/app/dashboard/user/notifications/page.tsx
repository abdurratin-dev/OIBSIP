'use client';

import React, { useState } from 'react';
import { Bell, X, CheckCircle2, Clock, Ticket, Percent, Shield } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { cn } from '@/lib/utils';
import { MOCK_NOTIFICATIONS, type Notification } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Notifications Page
// View and manage customer notifications.
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

const TYPE_ICONS: Record<string, React.ReactNode> = {
  order: <Ticket className="h-4 w-4" />,
  promo: <Percent className="h-4 w-4" />,
  system: <Clock className="h-4 w-4" />,
  security: <Shield className="h-4 w-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  order: 'text-blue-600 dark:text-blue-400',
  promo: 'text-orange-600 dark:text-orange-400',
  system: 'text-muted-foreground',
  security: 'text-rose-600 dark:text-rose-400',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [markingAllRead, setMarkingAllRead] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const markAllAsRead = async () => {
    setMarkingAllRead(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    setMarkingAllRead(false);
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <DashboardHeader title="Notifications" subtitle="" showMobileMenu />
        <EmptyState
          title="Sign in required"
          description="Please sign in to view your notifications."
          icon={<Bell className="h-8 w-8 text-muted-foreground" />}
          action={{
            label: 'Sign In',
            href: '/sign-in',
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <DashboardHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        showMobileMenu
      />

      {unreadCount > 0 && (
        <Button
          onClick={markAllAsRead}
          disabled={markingAllRead}
          className="px-4 py-2.5 text-sm text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
        >
          {markingAllRead ? 'Marking...' : 'Mark all as read'}
        </Button>
      )}

      <div className="space-y-3">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => !notification.read && markAsRead(notification.id)}
              className={cn(
                'flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all cursor-pointer hover:bg-accent',
                !notification.read && 'border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-900/10'
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full',
                    TYPE_COLORS[notification.type]
                  )}
                >
                  {TYPE_ICONS[notification.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {notification.title}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                    {notification.message}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(notification.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                {!notification.read && (
                  <div className="h-2 w-2 rounded-full bg-orange-500" />
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNotification(notification.id);
                }}
                className="p-1.5 rounded-full text-muted-foreground hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                aria-label="Delete notification"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))
        ) : (
          <EmptyState
            title="No notifications"
            description="You're all caught up. We'll let you know when there's something new."
            icon={<Bell className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>
    </div>
  );
}
