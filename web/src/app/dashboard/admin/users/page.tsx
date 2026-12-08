'use client';

import React, { useState } from 'react';
import { Search, Filter, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_CUSTOMERS, type Customer } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Customer Management
// Temporary mock data — replace with real API calls when backend is ready.
// Respects privacy and role-based access.
// ---------------------------------------------------------------------------

export default function AdminCustomersPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const STATUS_FILTERS = [
    { value: 'all', label: 'All Customers' },
    { value: 'Active', label: 'Active' },
    { value: 'Blocked', label: 'Blocked' },
  ];

  const filteredCustomers = MOCK_ADMIN_CUSTOMERS.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    { key: 'name', header: 'Customer Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
    {
      key: 'status',
      header: 'Account Status',
      render: (v: unknown) => <StatusBadge status={String(v)} />,
    },
    { key: 'totalOrders', header: 'Total Orders' },
    { key: 'totalSpent', header: 'Total Spent', render: (v: unknown) => formatCurrency(Number(v)) },
    {
      key: 'lastOrderDate',
      header: 'Last Order',
      render: (v: unknown) =>
        v ? new Date(String(v)).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—',
    },
    { key: 'emailVerified', header: 'Email Verified', render: (v: unknown) => (Boolean(v) ? 'Yes' : 'No') },
  ] as const;

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Customer Management"
        subtitle="Manage customer accounts and view order history"
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Customers
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ADMIN_CUSTOMERS.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Active
          </p>
          <p className="text-2xl font-bold text-foreground text-emerald-600 dark:text-emerald-400">
            {MOCK_ADMIN_CUSTOMERS.filter((c) => c.status === 'Active').length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Blocked
          </p>
          <p className="text-2xl font-bold text-foreground text-rose-600 dark:text-rose-400">
            {MOCK_ADMIN_CUSTOMERS.filter((c) => c.status === 'Blocked').length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Customer Spend
          </p>
          <p className="text-2xl font-bold text-foreground">
            {formatCurrency(MOCK_ADMIN_CUSTOMERS.reduce((sum, c) => sum + c.totalSpent, 0))}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search customers by name or email..."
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

      {/* Customers Table */}
      <DataTable
        columns={columns as unknown as Array<{
          key: string;
          header: string;
          render?: (value: unknown, row: Customer) => React.ReactNode;
          className?: string;
        }>}
        data={filteredCustomers}
        emptyMessage="No customers found."
      />

      <p className="text-xs text-muted-foreground mt-4">
        Customer account status and role changes must be performed through
        secure backend admin provisioning. This UI displays read-only customer data.
      </p>
    </div>
  );
}
