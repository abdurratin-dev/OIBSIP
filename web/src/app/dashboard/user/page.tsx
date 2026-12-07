'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Truck,
  CheckCircle,
  Pizza as PizzaIcon,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatCard } from '@/components/dashboard/stat-card';
import { PizzaCard } from '@/components/dashboard/pizza-card';
import { OrderCard } from '@/components/dashboard/order-card';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import type { Order as OrderType, Pizza as PizzaType } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { MOCK_ORDERS, MOCK_PIZZAS } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Overview Page — Customer Dashboard
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function OverviewPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  // Derived stats from mock data
  const totalOrders = MOCK_ORDERS.length;
  const activeOrders = MOCK_ORDERS.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  const completedOrders = MOCK_ORDERS.filter((o) => o.status === 'delivered').length;
  const totalSpent = MOCK_ORDERS
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  const recentOrders = MOCK_ORDERS.slice(0, 3);
  const featuredPizzas = MOCK_ORDERS.length > 0 ? MOCK_PIZZAS.slice(0, 4) : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name || 'Customer'}!
          </h2>
          <p className="text-muted-foreground">
            Ready to order some delicious pizza?
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/pizzas"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 transition-colors"
          >
            <PizzaIcon className="h-4 w-4" /> Order Now
          </Link>
          <Link
            href="/dashboard/custom-pizza"
            className="px-4 py-2.5 rounded-xl border border-input bg-card text-sm font-medium text-foreground hover:bg-accent transition-colors"
          >
            Build Your Own
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={totalOrders}
          subtitle="All time"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard
          title="Active Orders"
          value={activeOrders}
          subtitle="Being prepared"
          icon={<Truck className="h-4 w-4 text-muted-foreground" />}
          trend={activeOrders > 0 ? { value: '2 this week', positive: false } : undefined}
        />
        <StatCard
          title="Completed"
          value={completedOrders}
          subtitle="Delivered orders"
          icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
          trend={completedOrders > 0 ? { value: '12%', positive: true } : undefined}
        />
        <StatCard
          title="Total Spent"
          value={totalSpent.toFixed(2)}
          subtitle="Lifetime value"
          icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Recent Orders Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Recent Orders</h3>
          <p className="text-sm text-muted-foreground">
            Your latest order history
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-sm font-medium transition-colors',
              activeTab === 'upcoming'
                ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            )}
          >
            Upcoming
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-sm font-medium transition-colors',
              activeTab === 'past'
                ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            )}
          >
            Past
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recentOrders.length > 0 ? (
          recentOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))
        ) : (
          <div className="lg:col-span-3">
            <EmptyState
              title="No orders yet"
              description="Place your first order and it will appear here."
              icon={<PizzaIcon className="h-8 w-8 text-muted-foreground" />}
              action={{
                label: 'Order Now',
                href: '/dashboard/pizzas',
              }}
            />
          </div>
        )}
      </div>

      {/* Featured Pizzas Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Featured Pizzas</h3>
          <p className="text-sm text-muted-foreground">
            Our most popular pizzas
          </p>
        </div>
        <Link
          href="/dashboard/pizzas"
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 flex items-center gap-1"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {featuredPizzas.map((pizza) => (
          <PizzaCard key={pizza.id} pizza={pizza} />
        ))}
      </div>

      {/* Order Status Summary */}
      <div className="rounded-3xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Order Status Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'].map(
            (status) => {
              const count = MOCK_ORDERS.filter((o) => o.status === status).length;
              return (
                <div key={status} className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-muted/50">
                  <StatusBadge status={status} className="text-[10px]" />
                  <span className="text-2xl font-bold text-foreground">{count}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">
                    {status.replace('_', ' ')}
                  </span>
                </div>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
}
