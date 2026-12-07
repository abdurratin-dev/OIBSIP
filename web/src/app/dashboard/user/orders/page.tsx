'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { OrderCard } from '@/components/dashboard/order-card';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { cn } from '@/lib/utils';
import { MOCK_ORDERS, type Order as OrderType } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// My Orders Page
// Order history with search and status filtering.
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

const STATUS_FILTERS = [
  { value: 'all', label: 'All Orders', color: 'text-muted-foreground' },
  { value: 'pending', label: 'Pending', color: 'text-amber-600 dark:text-amber-400' },
  { value: 'confirmed', label: 'Confirmed', color: 'text-blue-600 dark:text-blue-400' },
  { value: 'preparing', label: 'Preparing', color: 'text-blue-600 dark:text-blue-400' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'text-indigo-600 dark:text-indigo-400' },
  { value: 'delivered', label: 'Delivered', color: 'text-emerald-600 dark:text-emerald-400' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-rose-600 dark:text-rose-400' },
];

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    return MOCK_ORDERS.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        order.items.some((item) =>
          item.toLowerCase().includes(search.toLowerCase())
        );
      const matchesStatus =
        statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [search, statusFilter]);

  const totalSpent = MOCK_ORDERS
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Orders"
        subtitle="Track your order history and current deliveries"
      />

      {/* Stats bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Orders
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ORDERS.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Spent
          </p>
          <p className="text-2xl font-bold text-foreground">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Active Orders
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ORDERS.filter(
              (o) => o.status !== 'delivered' && o.status !== 'cancelled'
            ).length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search order number, items, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-48 appearance-none"
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div
        className={cn(
          'space-y-3',
          filteredOrders.length === 0 ? 'lg:col-span-full' : ''
        )}
      >
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))
        ) : (
          <EmptyState
            title="No orders found"
            description={
              statusFilter !== 'all'
                ? `No ${statusFilter.replace('_', ' ')} orders. Try another filter.`
                : "You haven't placed any orders yet."
            }
            icon={<Clock className="h-8 w-8 text-muted-foreground" />}
            action={{
              label: 'Order Now',
              href: '/dashboard/pizzas',
            }}
          />
        )}
      </div>
    </div>
  );
}
