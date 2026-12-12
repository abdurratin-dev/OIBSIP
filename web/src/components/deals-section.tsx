'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const reorderItems = [
  {
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80',
    title: 'Classic Peporoni (Large)',
    subtitle: '2 items',
    price: '$16.50',
  },
  {
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=300&q=80',
    title: 'Veggie Supreme (Medium)',
    subtitle: '1 item',
    price: '$13.00',
  },
  {
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=300&q=80',
    title: 'Cheesy Stuffed Crust',
    subtitle: '1 item',
    price: '$18.00',
  },
];

export function DealsSection() {
  const [deals,setDeals] = useState([])
  useEffect(()=>{
    const getData = async()=>{
      const res = await fetch('http://localhost:5000/api/v1/pizza')
      const data = await res.json();
      setDeals(data.data)
    }
    getData()
  },[])
  return (
    <section className="bg-white dark:bg-black">
      {/* Today's Hot Deals */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-4 mb-8">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-zinc-900 dark:text-white">
              <span className="text-red-600 dark:text-red-400">🔥</span>
              Today's Hot Deals
            </h2>
          </div>
          <a
            href="/deals"
            className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
          >
            View All <span>→</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((deal) => (
            <Link href={`/deals/${deal._id}`}>
            <div
              key={deal._id}
              className="bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-sm border border-zinc-100 dark:border-zinc-800 transition-all hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={deal.image}
                  alt={deal.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  priority={deal === deals[0]}
                />
                <span
                  className={`absolute top-3 left-3 px-2 py-1 rounded text-[11px] font-bold text-white ${deal.badgeColor}`}
                >
                  {deal.name}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-zinc-900 dark:text-white">{deal.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {deal.description}
                </p>
                <p className="mt-3 text-xl font-bold text-red-600 dark:text-red-400">
                  {deal.price}
                </p>
              </div>
            </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Reorder */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Quick Reorder
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Pick up where you left off
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reorderItems.map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-sm border border-zinc-100 dark:border-zinc-800 flex flex-col"
            >
              <div className="p-4 flex items-center gap-4">
                <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-zinc-100 dark:border-zinc-800">
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={64}
                    height={64}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-zinc-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-zinc-900 dark:text-white">
                    {item.price}
                  </p>
                </div>
              </div>
              <button
                className="w-full px-4 py-3 border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-red-600 dark:text-red-400 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
