'use client';

import React, { useState } from 'react';
import { Bell, X, Shield, Clock, Ticket, Mail, AlertTriangle as AlertTriangleIcon } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { EmptyState } from '@/components/dashboard/empty-state';
import { cn } from '@/lib/utils';
import { MOCK_ADMIN_NOTIFICATIONS, type AdminNotification } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Notifications
// Temporary mock data — replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

const TYPE_ICONS: Record<string, React.ReactNode> = {
  stock: <AlertTriangleIcon className="h-4 w-4" />,
  order: <Ticket className="h-4 w-4" />,
  system: <Clock className="h-4 w-4" />,
  security: <Shield className="h-4 w-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  stock: 'text-orange-600 dark:text-orange-400',
  order: 'text-blue-600 dark:text-blue-400',
  system: 'text-muted-foreground',
  security: 'text-rose-600 dark:text-rose-400',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-muted-foreground',
  medium: 'text-amber-600 dark:text-amber-400',
  high: 'text-orange-600 dark:text-orange-400',
  critical: 'text-rose-600 dark:text-rose-400',
};

export default function AdminNotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AdminNotification[]>(MOCK_ADMIN_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
      />

      {unreadCount > 0 && (
        <button
          onClick={markAllAsRead}
          className="px-4 py-2.5 text-sm text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
        >
          Mark all as read
        </button>
      )}

      <div className="space-y-3">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => !notification.read && markAsRead(notification.id)}
              className={cn(
                'flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all cursor-pointer hover:bg-accent'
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
                  <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                    <span>{new Date(notification.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</span>
                    <span className={`text-xs font-medium capitalize ${PRIORITY_COLORS[notification.priority]}`}>
                      {notification.priority} priority
                    </span>
                  </p>
                </div>
                {!notification.read && (
                  <span className="h-2 w-2 rounded-full bg-orange-500" />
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
            description="You're all caught up. We'll notify you when there are stock alerts or system updates."
            icon={<Bell className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Alert Configuration</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Automated email alerts for low-stock ingredients will be integrated
          here when the email service is configured.
        </p>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Low Stock Email Alerts</p>
                <p className="text-xs text-muted-foreground">Notify admins when ingredients fall below threshold</p>
              </div>
            </div>
            <button
              className="relative w-9 h-5 rounded-full bg-input transition-colors peer"
              aria-label="Enable low stock alerts"
            >
              <span className="peer-checked:translate-x-4 peer-checked:bg-orange-500 before:absolute before:left-0.5 before:top-0.5 before:w-4 before:h-4 before:bg-white before:rounded-full before:transition-all before:peer-checked:translate-x-full block" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
