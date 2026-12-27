'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Pizza, Star, Clock, Flame, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PizzaVariety {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const categoryColors: Record<string, string> = {
  classic: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  vegetarian: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  meat: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300',
  premium: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
};

export default function DealsPage() {
  const [pizzas, setPizzas] = useState<PizzaVariety[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/v1/pizza`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await res.json();
        if (data.success) {
          setPizzas(data.data);
        } else {
          setError(data.error?.message || 'Failed to load pizzas');
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchPizzas();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
          <p className="text-zinc-500 dark:text-zinc-400">Loading pizzas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
            Unable to load pizzas
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-50 dark:bg-black min-h-screen">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
              <span className="text-orange-500 dark:text-orange-400">🍕</span>
              All Pizzas
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">
              Browse our delicious menu and place your order
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-sm font-medium">
              {pizzas.length} pizzas available
            </span>
          </div>
        </div>
      </div>

      {/* Pizza Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pizzas.map((pizza) => (
            <Link
              key={pizza._id}
              href={`/deals/${pizza._id}`}
              className="block"
            >
              <div
                className={`bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-sm border border-zinc-100 dark:border-zinc-800 transition-all hover:shadow-md group`}
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={`https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80`}
                    alt={pizza.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                    priority={pizza === pizzas[0]}
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded text-[10px] font-bold text-white ${categoryColors[pizza.category] || categoryColors.classic}`}
                  >
                    {pizza.category}
                  </span>
                  {!pizza.isAvailable && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-zinc-500 text-white text-[10px] font-bold">
                      Unavailable
                    </span>
                  )}
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end p-3 bg-gradient-to-t from-black/70 via-black/20 to-transparent">
                    <span className="text-white font-bold text-lg">
                      {formatCurrency(pizza.price)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="size-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-white text-xs font-bold">4.8</span>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-zinc-900 dark:text-white text-lg group-hover:text-orange-500 dark:group-hover:text-orange-400 transition-colors">
                    {pizza.name}
                  </h3>
                  {pizza.description && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                      {pizza.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      {new Date(pizza.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      {pizza.category}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {pizzas.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="flex flex-col items-center gap-4">
            <Pizza className="size-24 text-zinc-300 dark:text-zinc-700" />
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              No pizzas available
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">
              Check back soon for our delicious menu!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
