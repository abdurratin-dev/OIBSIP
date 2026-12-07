'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  Truck,
  CheckCircle,
  X,
  CreditCard,
  MapPin,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { cn } from '@/lib/utils';
import { MOCK_ORDERS, type Order as OrderType } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Order Details & Tracking Page
// Visual order progress tracker with timestamps.
// Prepares UI for future Socket.IO integration.
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

const TRACKING_STEPS = [
  { key: 'received', label: 'Order Received', icon: <Clock className="h-5 w-5" /> },
  { key: 'kitchen', label: 'In Kitchen', icon: <Clock className="h-5 w-5" /> },
  { key: 'delivery', label: 'Sent to Delivery', icon: <Truck className="h-5 w-5" /> },
  { key: 'delivered', label: 'Delivered', icon: <CheckCircle className="h-5 w-5" /> },
] as const;

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [manualOrder, setManualOrder] = useState<OrderType | null>(null);

  const orderId = (params as { id: string }).id;
  const order = MOCK_ORDERS.find((o) => o.id === orderId) || manualOrder;

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API refresh - replace with real API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getStepStatus = (stepKey: string) => {
    if (!order?.timestamps) return 'pending';
    const timestamp = order.timestamps[stepKey as keyof typeof order.timestamps];
    if (!timestamp) return 'pending';
    return 'completed';
  };

  const isStepActive = (stepKey: string, index: number) => {
    if (!order) return false;
    const statuses = TRACKING_STEPS.map((_, i) =>
      getStepStatus(TRACKING_STEPS[i].key)
    );
    // Active step is the first incomplete step, or the last completed one
    const completedCount = statuses.filter((s) => s === 'completed').length;
    return index === completedCount || index < completedCount;
  };

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <DashboardHeader title="Order Not Found" subtitle="" showMobileMenu />
        <EmptyState
          title="Order not found"
          description="The order you're looking for doesn't exist."
          icon={<X className="h-8 w-8 text-muted-foreground" />}
          action={{
            label: 'Back to Orders',
            href: '/dashboard/orders',
          }}
        />
      </div>
    );
  }

  const completedSteps = TRACKING_STEPS.filter((_, i) =>
    getStepStatus(TRACKING_STEPS[i].key) === 'completed'
  ).length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-emerald-500 text-white';
      case 'preparing': return 'bg-blue-500 text-white';
      case 'out_for_delivery': return 'bg-indigo-500 text-white';
      case 'pending': return 'bg-amber-500 text-white';
      case 'confirmed': return 'bg-blue-500 text-white';
      case 'cancelled': return 'bg-rose-500 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <DashboardHeader
        title={`Order #${order.orderNumber}`}
        subtitle="Track your order status and details"
        showMobileMenu
      />

      {/* Order Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <StatusBadge status={order.status} />
            <span className="text-sm text-muted-foreground">
              {new Date(order.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-1">
            {order.orderNumber}
          </h2>
          <p className="text-muted-foreground">
            {order.items.length} item{order.items.length !== 1 ? 's' : ''} •{' '}
            ${order.total.toFixed(2)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2.5 text-sm"
          >
            {refreshing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
          <Link
            href="/dashboard/orders"
            className="px-4 py-2.5 rounded-xl border border-input bg-input/10 text-sm font-medium text-foreground hover:bg-input/20 transition-colors"
          >
            <ChevronRight className="h-4 w-4 mr-2" /> Back to Orders
          </Link>
        </div>
      </div>

      {/* Order Tracking Progress */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Order Tracking</h3>

        <div className="relative">
          {/* Connector line */}
          <div className="absolute top-10 left-1/2 -translate-x-1/2 h-px w-full bg-border">
            <div
              className="absolute left-0 top-0 h-full bg-orange-500"
              style={{ width: `${(completedSteps / (TRACKING_STEPS.length - 1)) * 100}%` }}
            />
          </div>

          {/* Steps */}
          <div className="flex flex-col gap-4 pt-4">
            {TRACKING_STEPS.map((step, index) => {
              const isCompleted = index < completedSteps;
              const isActive = index === completedSteps && !isCompleted;
              const timestamp = order.timestamps?.[
                step.key as keyof typeof order.timestamps
              ];
              return (
                <div
                  key={step.key}
                  className="relative pl-12"
                >
                  {/* Step marker */}
                  <div className="absolute left-0 top-2 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all">
                    {isCompleted ? (
                      <div className="bg-emerald-500 border-emerald-500 text-white">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                    ) : isActive ? (
                      <div className="bg-orange-500 border-orange-500 text-white animate-pulse">
                        <Clock className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="bg-background border-border text-muted-foreground">
                        <span className="text-xs font-bold">{index + 1}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className={cn(
                        'text-sm font-medium',
                        isCompleted || isActive
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                      )}>
                        {step.label}
                      </p>
                      {timestamp && (
                        <p className="text-xs text-muted-foreground">
                          {formatDate(timestamp)} at {formatTime(timestamp)}
                        </p>
                      )}
                      {!timestamp && !isCompleted && (
                        <p className="text-xs text-muted-foreground">Pending</p>
                      )}
                    </div>
                    {isActive && (
                      <span className="text-xs font-semibold bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 px-2 py-0.5 rounded-full">
                        Current Step
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Socket.IO integration notice */}
        <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                Live tracking coming soon
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                Real-time order updates via Socket.IO will be integrated here.
                Refresh the page for the latest status.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Items */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Order Items
          </h3>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-3 border-b border-border/50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                    {index + 1}
                  </div>
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Delivery Info */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Payment & Delivery
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Payment Status
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.paymentStatus}
                </p>
              </div>
              <StatusBadge status={order.paymentStatus} className="ml-auto" />
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  Delivery Address
                </p>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {order.deliveryAddress}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-border/50">
              <span className="text-sm font-medium text-foreground">Total</span>
              <span className="text-lg font-bold text-foreground">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reorder button for cancelled orders */}
      {order.status === 'cancelled' && (
        <Button
          onClick={() => router.push('/dashboard/custom-pizza')}
          className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold shadow-lg shadow-orange-500/30 hover:from-orange-400 hover:to-red-400 transition-all"
        >
          Order Again
        </Button>
      )}
    </div>
  );
}
