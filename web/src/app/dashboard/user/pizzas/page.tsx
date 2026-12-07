'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { PizzaCard } from '@/components/dashboard/pizza-card';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MOCK_PIZZAS, type Pizza as PizzaType } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Browse Pizzas Page
// Uses temporary mock data; replace with real API calls when backend is ready.
// ---------------------------------------------------------------------------

export default function BrowsePizzasPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<'price-asc' | 'price-desc' | 'name'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { value: 'all', label: 'All' },
    { value: 'classic', label: 'Classic' },
    { value: 'vegetarian', label: 'Vegetarian' },
    { value: 'meat', label: 'Meat' },
    { value: 'premium', label: 'Premium' },
  ];

  const filteredPizzas = useMemo(() => {
    return MOCK_PIZZAS.filter((pizza) => {
      const matchesSearch =
        pizza.name.toLowerCase().includes(search.toLowerCase()) ||
        pizza.description.toLowerCase().includes(search.toLowerCase()) ||
        pizza.ingredients.some((ing) =>
          ing.toLowerCase().includes(search.toLowerCase())
        );
      const matchesCategory =
        category === 'all' || pizza.category === category;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  }, [search, category, sort]);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Browse Pizzas"
        subtitle="Explore our menu and order your favorites"
      />

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search pizzas by name or ingredient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-full"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-40 appearance-none"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              className="pl-9 pr-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-40 appearance-none"
            >
              <option value="name">Name (A-Z)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
          <div className="flex gap-1 rounded-xl border border-input bg-input/10">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent'
              )}
            >
              <ArrowRight className="h-4 w-4 rotate-90" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent'
              )}
            >
              <div className="h-4 w-4 border-b border-current" />
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        {filteredPizzas.length} pizza{filteredPizzas.length !== 1 ? 's' : ''} found
      </p>

      {/* Pizza Grid */}
      <div
        className={cn(
          'grid gap-4',
          viewMode === 'grid'
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'flex flex-col gap-3'
        )}
      >
        {filteredPizzas.length > 0 ? (
          filteredPizzas.map((pizza) => (
            <PizzaCard key={pizza.id} pizza={pizza} />
          ))
        ) : (
          <div className={viewMode === 'grid' ? 'lg:col-span-full' : ''}>
            <EmptyState
              title="No pizzas found"
              description="Try adjusting your search or filter criteria."
              icon={<Search className="h-8 w-8 text-muted-foreground" />}
              action={{
                label: 'Clear Filters',
                onClick: () => {
                  setSearch('');
                  setCategory('all');
                  setSort('name');
                },
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
