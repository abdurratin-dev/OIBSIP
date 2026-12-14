'use client';

import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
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
import { authClient } from '@/lib/auth-client';

// ---------------------------------------------------------------------------
// Admin Pizza Management
// Temporary mock data — replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

interface CreatePizzaData {
  name: string;
  category: string;
  price: number;
  description: string;
  isAvailable: boolean;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminPizzasPage() {
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editingPizza, setEditingPizza] = useState<PizzaManagementItem | null>(null);
  const [deletingPizzaId, setDeletingPizzaId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  const {data : session ,error} = authClient.useSession();
  const user = session?.user;
 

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

  const handleDelete = () => {
    // Placeholder — connect to backend API
    setOpenDelete(false);
    setDeletingPizzaId(null);
  };

  const handleCreatePizza = async (data: CreatePizzaData) => {
    setIsCreating(true);
    setCreateError(null);
    setCreateSuccess(null);

    try {
      // const token = jwtToken;
      // if (!token) {
      //   throw new Error('No authentication token available. Please sign in again.');
      // }
      console.log(user?.id);
      const response = await fetch(`http://localhost:5000/api/v1/pizza`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: data.name.trim(),
          userId : user?.id,
          description: data.description.trim() || null,
          category: data.category,
          price: Number(data.price),
          isAvailable: true,
        }),
      });

      const result = await response.json();

      console.log(result);

      if (!response.ok) {
        throw new Error(
          result.error?.message || `Failed to create pizza (${response.status})`
        );
      }

      setCreateSuccess('Pizza created successfully!');
      setOpenForm(false);
      setEditingPizza(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred.';
      setCreateError(message);
      console.error('Pizza creation failed:', err);
    } finally {
      setIsCreating(false);
    }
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
    {
      key: 'isAvailable' as const,
      label: 'Available',
      type: 'select' as const,
      placeholder: 'Select availability',
      options: [
        { label: 'Yes', value: 'true' },
        { label: 'No', value: 'false' },
      ],
      required: true,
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
            setCreateError(null);
            setCreateSuccess(null);
            setOpenForm(true);
          }}
          className="flex items-center gap-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
          disabled={isCreating}
        >
          {isCreating ? (
            <>
              <Plus className="h-4 w-4 animate-spin" /> Creating...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add Pizza
            </>
          )}
        </Button>
      </div>

      {/* Create success/error messages */}
      {createSuccess && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Pizza Created
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                {createSuccess}
              </p>
            </div>
          </div>
        </div>
      )}
      {createError && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                Creation Failed
              </p>
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                {createError}
              </p>
            </div>
          </div>
        </div>
      )}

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
        onSubmit={handleCreatePizza}
        title={editingPizza ? 'Edit Pizza' : 'Add New Pizza'}
        submitLabel={editingPizza ? 'Update Pizza' : 'Create Pizza'}
        loading={isCreating}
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
