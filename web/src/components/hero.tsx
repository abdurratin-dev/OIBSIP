'use client';

import Image from 'next/image';

const categories = ['Pizza', 'Wings', 'Drinks', 'Desserts'];

export function Hero() {
  return (
    <section className="w-full bg-white dark:bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-8 py-16 lg:py-24">
          {/* Content */}
          <div className="flex-1 lg:flex-1 lg:max-w-[480px] space-y-6">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    category === 'Pizza'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
              Fresh Pizza <br />
              Delivered in 30 Minutes
            </h1>

            <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[420px]">
              Hand-tossed dough, premium toppings, and baked to perfection in
              our stone ovens.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-red-600 rounded-lg shadow-lg hover:bg-red-700 transition-all focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 dark:focus:ring-offset-black"
              >
                Order Now
              </button>
              <button
                className="px-6 py-3 text-sm font-semibold text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
              >
                View Menu
              </button>
            </div>
          </div>

          {/* Image */}
          <div className="flex-1 flex justify-center relative hidden lg:block">
            <Image
              src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80"
              alt="Fresh pepperoni pizza with basil on a stone board"
              width={1200}
              height={800}
              className="rounded-2xl shadow-2xl object-cover w-full h-[500px] min-w-[400px]"
              priority
            />
          </div>

          {/* Mobile image (stacked) */}
          <div className="lg:hidden flex justify-center mb-6">
            <Image
              src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80"
              alt="Fresh pepperoni pizza with basil on a stone board"
              width={800}
              height={600}
              className="rounded-2xl shadow-2xl object-cover w-full h-[320px] max-w-md"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
