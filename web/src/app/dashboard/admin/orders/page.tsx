'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/dashboard/empty-state';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_ORDERS, type PaymentTransaction } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Order Management
// Temporary mock data — replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function AdminOrdersPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    return MOCK_ADMIN_ORDERS.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.paymentStatus === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort(
      (a, b) =>
        new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
    );
  }, [search, statusFilter]);

  const columns = [
    { key: 'orderNumber', header: 'Order ID' },
    {
      key: 'customerName',
      header: 'Customer',
      render: (value: string, row: PaymentTransaction) => (
        <div className="flex flex-col">
          <p className="text-sm font-medium text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{row.customerEmail}</p>
        </div>
      ),
    },
    { key: 'amount', header: 'Amount' },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (value: string) => <StatusBadge status={value} />,
    },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
    },
    {
      key: 'paymentDate',
      header: 'Date',
      render: (value: string) =>
        new Date(value).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_value: string, row: PaymentTransaction) => (
        <Link
          href={`/admin/orders/${row.orderId}`}
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500"
        >
          View Details <ArrowRight className="h-3 w-3 ml-1" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Order Management"
        subtitle="View and manage all customer orders"
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Orders
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ADMIN_ORDERS.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Revenue
          </p>
          <p className="text-2xl font-bold text-foreground">
            {formatCurrency(
              MOCK_ADMIN_ORDERS
                .filter((p) => p.paymentStatus === 'paid')
                .reduce((sum, p) => sum + p.amount, 0)
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Pending Payments
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ADMIN_ORDERS.filter((o) => o.paymentStatus === 'pending').length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Refunded
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ADMIN_ORDERS.filter((o) => o.paymentStatus === 'refunded').length}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search order ID, customer name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>
        <div className="relative w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full appearance-none"
          >
            <option value="all">All Payment Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <DataTable
        columns={columns as unknown as Array<{
          key: string;
          header: string;
          render?: (value: unknown, row: PaymentTransaction) => React.ReactNode;
          className?: string;
        }>}
        data={filteredOrders}
        emptyMessage={
          statusFilter !== 'all'
            ? `No orders with ${statusFilter} status.`
            : 'No orders found.'
        }
        rowClassName={() => 'group'}
      />
    </div>
  );
}
