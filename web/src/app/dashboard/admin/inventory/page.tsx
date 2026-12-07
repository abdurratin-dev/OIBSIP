'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_INVENTORY, type InventoryItem } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Inventory Management
// Temporary mock data — replace with real API calls when backend is ready.
// Never implement stock deduction here; backend handles inventory transactions.
// ---------------------------------------------------------------------------

export default function AdminInventoryPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const CATEGORIES = [
    { value: 'all', label: 'All Categories' },
    { value: 'base', label: 'Bases' },
    { value: 'sauce', label: 'Sauces' },
    { value: 'cheese', label: 'Cheese' },
    { value: 'vegetable', label: 'Vegetables' },
  ];

  const filteredInventory = MOCK_ADMIN_INVENTORY.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity <= item.threshold / 2) return 'critical';
    if (item.quantity <= item.threshold) return 'low';
    return 'ok';
  };

  const columns = [
    { key: 'name', header: 'Ingredient Name' },
    { key: 'category', header: 'Category' },
    { key: 'quantity', header: 'Quantity', render: (v: unknown, row: InventoryItem) => `${v} ${row.unit}` },
    { key: 'unit', header: 'Unit' },
    { key: 'threshold', header: 'Threshold' },
    {
      key: 'stockStatus',
      header: 'Stock Status',
      render: (_v: unknown, row: InventoryItem) => {
        const status = getStockStatus(row);
        return (
          <StatusBadge
            status={status}
            className={status === 'ok' ? 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' : ''}
          />
        );
      },
    },
    {
      key: 'costPerUnit',
      header: 'Cost / Unit',
      render: (v: unknown) => formatCurrency(Number(v)),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      render: (v: unknown) =>
        new Date(String(v)).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_v: unknown, row: InventoryItem) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              // Placeholder — connect to backend API
              console.log('Update stock for:', row.name);
            }}
            className="p-2 rounded-xl text-muted-foreground hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
            aria-label={`Add stock for ${row.name}`}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ] as const;

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Inventory Management"
        subtitle="Manage ingredient stock levels and suppliers"
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Items
          </p>
          <p className="text-2xl font-bold text-foreground">
            {MOCK_ADMIN_INVENTORY.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Low Stock
          </p>
          <p className="text-2xl font-bold text-foreground text-orange-600 dark:text-orange-400">
            {MOCK_ADMIN_INVENTORY.filter((i) => i.quantity <= i.threshold).length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Critical Stock
          </p>
          <p className="text-2xl font-bold text-foreground text-rose-600 dark:text-rose-400">
            {MOCK_ADMIN_INVENTORY.filter((i) => i.quantity <= i.threshold / 2).length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Value
          </p>
          <p className="text-2xl font-bold text-foreground">
            {formatCurrency(
              MOCK_ADMIN_INVENTORY.reduce(
                (sum, i) => sum + i.quantity * i.costPerUnit,
                0
              )
            )}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search ingredients or suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>
        <div className="relative w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full appearance-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
        <Button
          onClick={() => {
            // Placeholder — connect to backend API
            console.log('Add stock adjustment');
          }}
          className="flex items-center gap-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Stock
        </Button>
      </div>

      {/* Inventory Table */}
      <DataTable
        columns={columns as unknown as Array<{
          key: string;
          header: string;
          render?: (value: unknown, row: InventoryItem) => React.ReactNode;
          className?: string;
        }>}
        data={filteredInventory}
        emptyMessage="No inventory items found."
      />

      <p className="text-xs text-muted-foreground mt-4">
        Note: Stock adjustments are handled by backend business logic. This UI
        displays current inventory state only.
      </p>
    </div>
  );
}
