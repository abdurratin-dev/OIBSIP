'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { cn } from '@/lib/utils';
import { MOCK_ADDRESSES, type Address } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Delivery Addresses Page
// Manage delivery addresses.
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function AddressesPage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>(MOCK_ADDRESSES);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    label: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
  });

  const setDefault = (id: string) => {
    setAddresses(
      addresses.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const deleteAddress = (id: string) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      setAddresses(addresses.filter((a) => a.id !== id));
    }
  };

  const startAdd = () => {
    setFormData({
      label: '', street: '', city: '', state: '', zipCode: '', country: 'USA',
    });
    setAdding(true);
    setEditingId(null);
  };

  const startEdit = (address: Address) => {
    setFormData({
      label: address.label,
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
    });
    setEditingId(address.id);
    setAdding(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setAddresses(
        addresses.map((a) =>
          a.id === editingId ? { ...a, ...formData } : a
        )
      );
    } else {
      const newAddress: Address = {
        id: `addr_${Date.now()}`,
        ...formData,
        isDefault: addresses.length === 0,
      };
      setAddresses([...addresses, newAddress]);
    }
    setAdding(false);
    setEditingId(null);
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <DashboardHeader title="Delivery Addresses" subtitle="" showMobileMenu />
        <EmptyState
          title="Sign in required"
          description="Please sign in to manage your addresses."
          icon={<MapPin className="h-8 w-8 text-muted-foreground" />}
          action={{
            label: 'Sign In',
            href: '/sign-in',
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <DashboardHeader
        title="Delivery Addresses"
        subtitle="Manage your saved delivery addresses"
        showMobileMenu
      />

      {addresses.length === 0 ? (
        <div className="lg:col-span-full">
          <EmptyState
            title="No addresses saved"
            description="Add a delivery address to speed up checkout."
            icon={<MapPin className="h-8 w-8 text-muted-foreground" />}
            action={{
              label: 'Add Address',
              onClick: startAdd,
            }}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={cn(
                'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md',
                address.isDefault && 'border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-900/10'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm font-semibold text-foreground truncate',
                    address.isDefault && 'text-orange-700 dark:text-orange-400'
                  )}>
                    {address.label}
                    {address.isDefault && ' <span class="text-xs font-normal text-orange-500 ml-1">(Default)</span>'}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {address.street}, {address.city}, {address.state} {address.zipCode}
                  </p>
                </div>
                {!editingId && (
                  <div className="flex items-center gap-2 ml-3">
                    <button
                      onClick={() => startEdit(address)}
                      className="p-2 rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                      aria-label="Edit address"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteAddress(address.id)}
                      className="p-2 rounded-xl text-muted-foreground hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              {editingId === address.id && (
                <form
                  onSubmit={handleSave}
                  className="mt-4 pt-4 border-t border-border/50 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={formData.label}
                      onChange={(e) =>
                        setFormData({ ...formData, label: e.target.value })
                      }
                      placeholder="Label (e.g. Home)"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <input
                      type="text"
                      value={formData.street}
                      onChange={(e) =>
                        setFormData({ ...formData, street: e.target.value })
                      }
                      placeholder="Street address"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) =>
                        setFormData({ ...formData, city: e.target.value })
                      }
                      placeholder="City"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) =>
                        setFormData({ ...formData, state: e.target.value })
                      }
                      placeholder="State"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <input
                      type="text"
                      value={formData.zipCode}
                      onChange={(e) =>
                        setFormData({ ...formData, zipCode: e.target.value })
                      }
                      placeholder="ZIP"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) =>
                        setFormData({ ...formData, country: e.target.value })
                      }
                      placeholder="Country"
                      className="px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setAdding(false)}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-xl bg-orange-500 text-white text-xs font-medium hover:bg-orange-600 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}

      {!adding && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm text-center">
          <Button
            onClick={startAdd}
            className="w-full py-3"
          >
            <Plus className="h-4 w-4 mr-2" /> Add New Address
          </Button>
        </div>
      )}
    </div>
  );
}
