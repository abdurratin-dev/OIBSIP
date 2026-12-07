'use client';

import Link from 'next/link';
import { ChevronRight, Truck, CreditCard, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { cn } from '@/lib/utils';
import type { Order as OrderType } from '@/lib/mock-data';

interface OrderCardProps {
  order: OrderType;
  className?: string;
}

export function OrderCard({ order, className }: OrderCardProps) {
  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all',
        className
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Order #{order.orderNumber}
            </h3>
            <p className="text-xs text-muted-foreground">
              {new Date(order.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-right">
          <div>
            <p className="text-sm font-semibold text-foreground">${order.total.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">{order.paymentStatus}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <div className="text-sm text-muted-foreground">
          {order.items.length} item{order.items.length !== 1 ? 's' : ''} •{' '}
          {order.deliveryAddress.split(',')[0]}
        </div>
        <Link
          href={`/dashboard/orders/${order.id}`}
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/90 transition-colors"
        >
          View details <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
    </article>
  );
}
