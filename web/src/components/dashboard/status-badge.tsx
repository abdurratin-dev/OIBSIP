'use client';

import { cn } from '@/lib/utils';

type StatusVariant =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'critical'
  | 'warning'
  | 'default';

interface StatusBadgeProps {
  status: string;
  variant?: StatusVariant;
  className?: string;
}

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  preparing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  out_for_delivery: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  failed: 'bg-rose-100 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  refunded: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  critical: 'bg-rose-100 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  default: 'bg-muted text-muted-foreground dark:bg-muted/50',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  critical: 'Critical',
  warning: 'Warning',
  default: 'Unknown',
};

export function StatusBadge({
  status,
  variant,
  className,
}: StatusBadgeProps) {
  // Use the explicit variant when given, otherwise derive from `status`.
  // (No default value for `variant` — it must not shadow the `status` prop.)
  const key = (variant ?? status.toLowerCase()) as StatusVariant;
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-colors',
        statusStyles[key] || statusStyles.default,
        className
      )}
    >
      {statusLabels[key] || statusLabels.default}
    </span>
  );
}
