'use client';

import React from 'react';
import { AlertTriangle, Bell, Mail, Clock } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/dashboard/empty-state';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_INVENTORY, MOCK_ADMIN_NOTIFICATIONS, type InventoryItem } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Stock Alerts
// Temporary mock data — replace with real API calls when backend is ready.
// Prepares UI for future automated email alerts.
// ---------------------------------------------------------------------------

export default function AdminStockAlertsPage() {
  const { user } = useAuth();

  const lowStockItems = MOCK_ADMIN_INVENTORY.filter(
    (i) => i.quantity <= i.threshold
  );
  const criticalItems = MOCK_ADMIN_INVENTORY.filter(
    (i) => i.quantity <= i.threshold / 2
  );
  const unreadAlerts = MOCK_ADMIN_NOTIFICATIONS.filter((n) => !n.read);

  const columns = [
    { key: 'name', header: 'Ingredient' },
    { key: 'category', header: 'Category' },
    { key: 'quantity', header: 'Current Stock', render: (v: number, row: InventoryItem) => `${v} ${row.unit}` },
    { key: 'threshold', header: 'Threshold', render: (v: number, row: InventoryItem) => `${v} ${row.unit}` },
    {
      key: 'priority',
      header: 'Alert Level',
      render: (_v: unknown, row: InventoryItem) => {
        if (row.quantity <= row.threshold / 2) {
          return <StatusBadge status="critical" />;
        }
        return <StatusBadge status="warning" />;
      },
    },
    {
      key: 'supplier',
      header: 'Supplier',
    },
    {
      key: 'lastUpdated',
      header: 'Last Checked',
      render: (v: string) =>
        new Date(v).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Stock Alerts"
        subtitle="Monitor low-stock ingredients and manage reorder thresholds"
      />

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Low Stock Items
              </p>
              <p className="text-3xl font-bold text-foreground text-orange-600 dark:text-orange-400">
                {lowStockItems.length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-500 dark:text-orange-400" />
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Critical Stock
              </p>
              <p className="text-3xl font-bold text-foreground text-rose-600 dark:text-rose-400">
                {criticalItems.length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-rose-500 dark:text-rose-400" />
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Unread Alerts
              </p>
              <p className="text-3xl font-bold text-foreground text-blue-600 dark:text-blue-400">
                {unreadAlerts.length}
              </p>
            </div>
            <Bell className="h-8 w-8 text-blue-500 dark:text-blue-400" />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Automated email alerts will be integrated here.
          </span>
        </div>
        <button
          className="px-4 py-2 rounded-xl border border-input bg-input/10 text-sm font-medium text-foreground hover:bg-input/20 transition-colors"
          onClick={() => {
            // Placeholder — connect to backend API
            console.log('Send alert emails');
          }}
        >
          Send Alert Emails
        </button>
      </div>

      {/* Alerts Table */}
      <div className="rounded-3xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ingredient</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Current</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Threshold</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alert Level</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Supplier</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => {
                const isCritical = item.quantity <= item.threshold / 2;
                return (
                  <tr key={item.id} className={cn('border-b border-border/50 hover:bg-muted/20 transition-colors', isCritical ? 'bg-rose-50/50 dark:bg-rose-900/10' : '')}>
                    <td className="px-4 py-3 text-sm text-foreground font-medium">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground capitalize">{item.category}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{item.quantity} {item.unit}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{item.threshold} {item.unit}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={isCritical ? 'critical' : 'warning'} />
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{item.supplier}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(item.lastUpdated).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <EmptyState
                    title="All stock levels healthy"
                    description="No ingredients are below their reorder threshold."
                    icon={<Clock className="h-8 w-8 text-muted-foreground" />}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Alert History */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Alert History</h3>
        <div className="space-y-3">
          {MOCK_ADMIN_NOTIFICATIONS.map((notif) => (
            <div key={notif.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{notif.title}</p>
                <p className="text-sm text-muted-foreground">{notif.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(notif.createdAt).toLocaleString()} • {notif.priority} priority
                </p>
              </div>
              {!notif.read && (
                <span className="h-2 w-2 rounded-full bg-orange-500" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
