'use client';

import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { DataTable } from '@/components/admin/data-table';
import { FormDialog } from '@/components/admin/form-dialog';
import { ConfirmDialog } from '@/components/dashboard/confirm-dialog';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_PIZZAS, type PizzaManagementItem } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Pizza Management
// Temporary mock data — replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function AdminPizzasPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editingPizza, setEditingPizza] = useState<PizzaManagementItem | null>(null);
  const [deletingPizzaId, setDeletingPizzaId] = useState<string | null>(null);

  const filteredPizzas = MOCK_ADMIN_PIZZAS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'name', header: 'Pizza Name' },
    { key: 'category', header: 'Category' },
    { key: 'price', header: 'Price', render: (v: number) => formatCurrency(v) },
    {
      key: 'available',
      header: 'Availability',
      render: (v: boolean) =>
        v ? (
          <StatusBadge status="confirmed" className="text-[10px]" />
        ) : (
          <StatusBadge status="cancelled" className="text-[10px]" />
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_v: unknown, row: PizzaManagementItem) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingPizza(row);
              setOpenForm(true);
            }}
            className="p-2 rounded-xl text-muted-foreground hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
            aria-label={`Edit ${row.name}`}
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setDeletingPizzaId(row.id);
              setOpenDelete(true);
            }}
            className="p-2 rounded-xl text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            aria-label={`Delete ${row.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ] as const;

  const handleSave = (data: unknown) => {
    // Placeholder — connect to backend API
    console.log('Save pizza data:', data);
    setOpenForm(false);
    setEditingPizza(null);
  };

  const handleDelete = () => {
    // Placeholder — connect to backend API
    setOpenDelete(false);
    setDeletingPizzaId(null);
  };

  const formFields = [
    {
      key: 'name' as const,
      label: 'Pizza Name',
      type: 'text' as const,
      placeholder: 'e.g. Margherita Classic',
      required: true,
    },
    {
      key: 'category' as const,
      label: 'Category',
      type: 'select' as const,
      placeholder: 'Select category',
      options: [
        { label: 'Classic', value: 'Classic' },
        { label: 'Vegetarian', value: 'Vegetarian' },
        { label: 'Meat', value: 'Meat' },
        { label: 'Premium', value: 'Premium' },
      ],
      required: true,
    },
    {
      key: 'price' as const,
      label: 'Price ($)',
      type: 'number' as const,
      placeholder: '0.00',
      required: true,
    },
    {
      key: 'description' as const,
      label: 'Description',
      type: 'textarea' as const,
      placeholder: 'Describe the pizza',
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Pizza Management"
        subtitle="Add, edit, and manage menu pizzas"
      />

      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search pizzas by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>
        <Button
          onClick={() => {
            setEditingPizza(null);
            setOpenForm(true);
          }}
          className="flex items-center gap-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Pizza
        </Button>
      </div>

      {/* Pizza Table */}
      <DataTable
        columns={columns as unknown as Array<{
          key: string;
          header: string;
          render?: (value: unknown, row: PizzaManagementItem) => React.ReactNode;
          className?: string;
        }>}
        data={filteredPizzas}
        emptyMessage="No pizzas found."
      />

      {/* Add/Edit Pizza Form */}
      <FormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSave}
        title={editingPizza ? 'Edit Pizza' : 'Add New Pizza'}
        submitLabel={editingPizza ? 'Update Pizza' : 'Create Pizza'}
        loading={false}
        fields={formFields as any}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        onConfirm={handleDelete}
        title="Delete Pizza"
        description="This action cannot be undone. The pizza will be removed from the menu."
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
    </div>
  );
}
