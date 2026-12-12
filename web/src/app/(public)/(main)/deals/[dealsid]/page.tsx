'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Clock,
  Pizza,
  Star,
  Tag,
  ShoppingCart,
  Heart,
  Flame,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/components/auth-provider';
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

export default function DealDetailsPage() {
  const { jwtToken, isAuthenticated } = useAuth();
  const [pizza, setPizza] = useState<PizzaVariety | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPizza = async () => {
      // Get the pizza ID from the URL pathname
      const pathname = window.location.pathname;
      const pizzaId = pathname.split('/').pop();

      if (!pizzaId) {
        setError('Invalid pizza ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/v1/pizza/${pizzaId}`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          setError(data.error?.message || 'Failed to load pizza');
          setLoading(false);
          return;
        }

        setPizza(data.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPizza();
  }, []);

  const handleBuy = async () => {
    if (!pizza) return;

    setIsOrdering(true);
    setOrderSuccess(null);
    setOrderError(null);

    try {
      // const token = jwtToken;
      // if (!token) {
      //   setOrderError('Please sign in to place an order');
      //   setIsOrdering(false);
      //   return;
      // }

      // Initiate order via the backend order endpoint
      console.log("before payment");
      const res = await fetch(`${API_BASE_URL}/api/v1/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pizzaId: pizza.id,
          quantity: 1,
          totalAmount: pizza.price,
        }),
      });
      console.log("after payment");

      const result = await res.json();

      console.log(result);
      if (!res.ok) {
        throw new Error(result.error?.message || 'Failed to initiate order');
      }
      if (result.data?.url) {
        // Redirect to payment gateway (SSLCOMMERZ)
        window.location.href = result.data.url;
      } else {
        setOrderSuccess('Order initiated successfully!');
      }
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
          <p className="text-zinc-500 dark:text-zinc-400">Loading pizza details...</p>
        </div>
      </div>
    );
  }

  if (error || !pizza) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center px-4">
          <AlertCircle className="size-12 text-rose-500 dark:text-rose-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
            Pizza Not Found
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-4">
            {error || 'The pizza you are looking for does not exist.'}
          </p>
          <Link
            href="/deals"
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors inline-block"
          >
            <ArrowLeft className="size-4 mr-2" /> Back to Deals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 mb-8">
          <Link
            href="/deals"
            className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="size-4 mr-1" /> All Pizzas
          </Link>
          <span className="text-zinc-400">/</span>
          <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
            {pizza.name}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Pizza Visual */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-zinc-200 dark:bg-zinc-800 shadow-xl">
              <Image
                src={`https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80`}
                alt={pizza.name}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
                priority
              />
              {/* Category Badge */}
              <span
                className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-bold text-white ${categoryColors[pizza.category] || categoryColors.classic}`}
              >
                {pizza.category}
              </span>
              {/* Availability Badge */}
              {!pizza.isAvailable && (
                <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-zinc-500 text-white text-xs font-bold">
                  Unavailable
                </span>
              )}
              {/* Favorite Button */}
              <button className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur shadow-md hover:bg-white dark:hover:bg-zinc-800 transition-colors">
                <Heart className="size-5 text-zinc-600 dark:text-zinc-300 hover:text-rose-500 transition-colors" />
              </button>
            </div>

            <div className="flex justify-between items-center pt-4">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Added {new Date(pizza.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <div className="flex items-center gap-1">
                <Star className="size-4 text-yellow-400 fill-yellow-400" />
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">4.8</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="flex flex-col space-y-6">
            {/* Header Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="text-orange-600 border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400"
                >
                  <Tag className="size-3 mr-1" /> {pizza.category}
                </Badge>
                {!pizza.isAvailable && (
                  <span className="flex items-center text-xs font-medium text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-2 py-0.5 rounded-full">
                    <AlertCircle className="size-3 mr-1" /> Not Available
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                {pizza.name}
              </h1>
              <p className="text-lg text-zinc-500 dark:text-zinc-400">
                {pizza.description || 'A delicious pizza crafted with quality ingredients.'}
              </p>
            </div>

            <Separator className="bg-zinc-200 dark:bg-zinc-800" />

            {/* Price Section */}
            <div className="flex items-end gap-4">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">
                  Deal Price
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(pizza.price)}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                About this pizza
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {pizza.description ||
                  `Enjoy our delicious ${pizza.name.toLowerCase()}, made with fresh ingredients and baked to perfection.`}
              </p>
            </div>

            {/* Order Details Card */}
            <div className="bg-zinc-100/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 rounded-3xl p-5">
              <div className="flex items-start gap-3">
                <Clock className="size-5 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Order Details
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Secure checkout via SSLCOMMERZ
                  </p>
                </div>
              </div>
              <Separator className="bg-zinc-200 dark:bg-zinc-800 my-4" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Item
                  </p>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100">{pizza.name}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Price
                  </p>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(pizza.price)}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                size="lg"
                className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25 transition-all disabled:opacity-60 disabled:pointer-events-none"
                onClick={handleBuy}
                disabled={isOrdering || !pizza.isAvailable || !isAuthenticated}
              >
                {isOrdering ? (
                  <>
                  <ShoppingCart className="size-5 mr-2 animate-spin" /> Processing...
                  </>
                ) : !isAuthenticated ? (
                  <>
                  <ShoppingCart className="size-5 mr-2" /> Sign In to Order
                  </>
                ) : !pizza.isAvailable ? (
                  <>
                  <ShoppingCart className="size-5 mr-2" /> Unavailable
                  </>
                ) : (
                  <>
                    <ShoppingCart className="size-5 mr-2" /> Buy Now
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-12 flex-1 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                onClick={() => {
                  window.history.back();
                }}
              >
                <ArrowLeft className="size-5 mr-2" /> Back
              </Button>
            </div>

            {/* Order Status Messages */}
            {orderSuccess && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10 p-4 mt-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                      Order Placed
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {orderSuccess}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {orderError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/10 p-4 mt-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                      Order Failed
                    </p>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                      {orderError}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
