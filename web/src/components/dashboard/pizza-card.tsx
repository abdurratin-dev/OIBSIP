'use client';

import Link from 'next/link';
import { Pizza, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Pizza as PizzaType } from '@/lib/mock-data';

interface PizzaCardProps {
  pizza: PizzaType;
  onAdd?: (pizza: PizzaType) => void;
  className?: string;
}

export function PizzaCard({ pizza, onAdd, className }: PizzaCardProps) {
  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1',
        className
      )}
    >
      <div className="relative mb-4 overflow-hidden rounded-2xl">
        <img
          src={pizza.image}
          alt={pizza.name}
          className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105 duration-300"
          loading="lazy"
        />
        {!pizza.available && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40">
            <span className="text-sm font-semibold text-white">Unavailable</span>
          </div>
        )}
        <Badge
          variant="outline"
          className="absolute top-3 left-3 text-[10px] uppercase tracking-wider"
        >
          {pizza.category}
        </Badge>
      </div>

      <div className="flex-1">
        <h3 className="text-lg font-semibold text-foreground">{pizza.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
          {pizza.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-lg font-bold text-foreground">${pizza.price.toFixed(2)}</span>
        <div className="flex items-center gap-2">
          {pizza.available ? (
            onAdd ? (
              <button
                onClick={() => onAdd(pizza)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                aria-label={`Add ${pizza.name}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href={`/dashboard/pizzas/${pizza.id}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Pizza className="h-4 w-4" />
              </Link>
            )
          ) : (
            <button disabled className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Clock className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
