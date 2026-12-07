'use client';

import React, { useState } from 'react';
import { Search, Filter, CreditCard, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_ORDERS, type PaymentTransaction } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Payment Management
// Temporary mock data — replace with real API calls when backend is ready.
// Payment verification is handled by the backend via SSLCOMMERZ.
// Do not implement payment processing or modify payment status in frontend.
// ---------------------------------------------------------------------------

export default function AdminPaymentsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const STATUS_FILTERS = [
    { value: 'all', label: 'All Payments' },
    { value: 'paid', label: 'Paid' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
  ];

  const filteredPayments = MOCK_ADMIN_ORDERS.filter((p) => {
    const matchesSearch =
      p.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.transactionId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort(
    (a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
  );

  const columns = [
    { key: 'transactionId', header: 'Transaction ID' },
    { key: 'orderNumber', header: 'Order ID' },
    { key: 'customerName', header: 'Customer', render: (v: string, row: PaymentTransaction) => (
      <div className="flex flex-col">
        <p className="text-sm font-medium text-foreground">{v}</p>
        <p className="text-xs text-muted-foreground">{row.customerEmail}</p>
      </div>
    )},
    { key: 'amount', header: 'Amount', render: (v: number) => formatCurrency(v) },
    { key: 'paymentStatus', header: 'Status', render: (v: string) => <StatusBadge status={v} /> },
    { key: 'paymentMethod', header: 'Method', render: (v: string) => v.charAt(0).toUpperCase() + v.slice(1) },
    {
      key: 'sslcommerzReference',
      header: 'SSLCOMMERZ Ref',
      render: (v: string | undefined) => v || '—',
    },
    {
      key: 'paymentDate',
      header: 'Date',
      render: (v: string) =>
        new Date(v).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Payment Management"
        subtitle="View payment transactions and SSLCOMMERZ references"
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Transactions</p>
          <p className="text-2xl font-bold text-foreground">{MOCK_ADMIN_ORDERS.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Volume</p>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(MOCK_ADMIN_ORDERS.reduce((sum, p) => sum + p.amount, 0))}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Paid</p>
          <p className="text-2xl font-bold text-foreground text-emerald-600 dark:text-emerald-400">{MOCK_ADMIN_ORDERS.filter((p) => p.paymentStatus === 'paid').length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Failed</p>
          <p className="text-2xl font-bold text-foreground text-rose-600 dark:text-rose-400">{MOCK_ADMIN_ORDERS.filter((p) => p.paymentStatus === 'failed').length}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search transaction ID, order, or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>
        <div className="relative w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full appearance-none"
          >
            {STATUS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <DataTable
        columns={columns as unknown as Array<{
          key: string;
          header: string;
          render?: (value: unknown, row: PaymentTransaction) => React.ReactNode;
          className?: string;
        }>}
        data={filteredPayments}
        emptyMessage="No payment transactions found."
      />

      <p className="text-xs text-muted-foreground mt-4">
        Payment status and verification are managed by the backend via SSLCOMMERZ
        webhooks. This UI displays read-only transaction data.
      </p>
    </div>
  );
}
