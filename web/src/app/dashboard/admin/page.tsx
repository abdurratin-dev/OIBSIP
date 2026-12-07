'use client';

import React from 'react';
import Link from 'next/link';
import {
  Clock,
  Truck,
  CreditCard,
  Pizza as PizzaIcon,
  ShoppingCart,
  ChevronRight,
  Package,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/dashboard/empty-state';
import { cn } from '@/lib/utils';
import {
  MOCK_ADMIN_ORDERS,
  MOCK_ADMIN_INVENTORY,
  MOCK_ADMIN_CUSTOMERS,
  MOCK_ADMIN_REPORTS,
} from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Overview Dashboard
// Temporary mock data — replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function AdminOverviewPage() {
  const { user } = useAuth();

  const totalRevenue = MOCK_ADMIN_ORDERS
    .filter((p) => p.paymentStatus === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalOrders = MOCK_ADMIN_ORDERS.length;
  const pendingOrders = MOCK_ADMIN_ORDERS.filter((o) => o.paymentStatus === 'pending').length;
  const completedOrders = MOCK_ADMIN_ORDERS.filter(
    (o) => o.paymentStatus === 'paid'
  ).length;
  const totalCustomers = MOCK_ADMIN_CUSTOMERS.filter(
    (c) => c.status === 'Active'
  ).length;
  const lowStockItems = MOCK_ADMIN_INVENTORY.filter(
    (i) => i.quantity <= i.threshold
  ).length;

  const recentOrders = MOCK_ADMIN_ORDERS.slice(0, 5);
  const lowStock = MOCK_ADMIN_INVENTORY.filter((i) => i.quantity <= i.threshold);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name || 'Admin'}!
          </h2>
          <p className="text-muted-foreground">
            Manage your pizza delivery operations from here.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" /> Manage Orders
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle="All paid orders"
          icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
          trend={totalRevenue > 0 ? { value: '12%', positive: true } : undefined}
        />
        <StatCard
          title="Total Orders"
          value={totalOrders}
          subtitle="All time"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          subtitle="Awaiting action"
          icon={<Truck className="h-4 w-4 text-muted-foreground" />}
          trend={pendingOrders > 0 ? { value: 'needs attention', positive: false } : undefined}
        />
        <StatCard
          title="Low Stock Items"
          value={lowStockItems}
          subtitle="Below threshold"
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
          trend={lowStockItems > 0 ? { value: 'action required', positive: false } : undefined}
        />
      </div>

      {/* Recent Orders */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Recent Orders</h3>
          <p className="text-sm text-muted-foreground">
            Latest orders across the system
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 flex items-center gap-1"
        >
          View all orders <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {recentOrders.length > 0 ? (
          recentOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Order #{order.orderNumber}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.customerName} • {order.customerEmail}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">
                    {formatCurrency(order.amount)}
                  </p>
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {new Date(order.paymentDate).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span>{order.paymentMethod}</span>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title="No orders yet"
            description="No orders have been placed in the system."
            icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>

      {/* Low Stock Alerts */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Low Stock Alerts</h3>
          <p className="text-sm text-muted-foreground">
            Ingredients below reorder threshold
          </p>
        </div>
        <Link
          href="/admin/stock-alerts"
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 flex items-center gap-1"
        >
          View all alerts <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {lowStock.length > 0 ? (
          lowStock.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.name}
                  </p>
                </div>
                <StatusBadge
                  status={
                    item.quantity <= item.threshold / 2 ? 'critical' : 'warning'
                  }
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {item.quantity} {item.unit} / {item.threshold} {item.unit} threshold
                </span>
                <span className="text-foreground">{item.supplier}</span>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title="All stock levels healthy"
            description="No ingredients are below their reorder threshold."
            icon={<PizzaIcon className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>

      {/* Revenue Overview */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">
          Revenue Overview (7 Days)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {MOCK_ADMIN_REPORTS.map((day) => (
            <div
              key={day.date}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-muted/50"
            >
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                {new Date(day.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="text-lg font-bold text-foreground">
                {formatCurrency(day.revenue)}
              </span>
              <span className="text-xs text-muted-foreground">
                {day.orders} order{day.orders !== 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
