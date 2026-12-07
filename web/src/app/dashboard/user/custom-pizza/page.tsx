'use client';

import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  X,
  Pizza as PizzaIcon,
  Droplet,
  ChevronRight,
  Plus,
  Minus,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  BASES,
  SAUCES,
  CHEESES,
  VEGETABLES,
  calculatePizzaBuilderPrice,
} from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Custom Pizza Builder Page
// Step-based pizza customization with dynamic pricing.
// Uses temporary UI data for pricing; replace with real backend pricing.
// ---------------------------------------------------------------------------

type BuilderStep = 'base' | 'sauce' | 'cheese' | 'vegetables' | 'summary';

interface BuilderState {
  base: string | null;
  sauce: string | null;
  cheese: string | null;
  vegetables: string[];
}

const INITIAL_STATE: BuilderState = {
  base: null,
  sauce: null,
  cheese: null,
  vegetables: [],
};

const STEP_LABELS: Record<BuilderStep, string> = {
  base: 'Choose Base',
  sauce: 'Choose Sauce',
  cheese: 'Choose Cheese',
  vegetables: 'Choose Toppings',
  summary: 'Order Summary',
};

const STEP_ORDER: BuilderStep[] = [
  'base',
  'sauce',
  'cheese',
  'vegetables',
  'summary',
];

export default function CustomPizzaPage() {
  const { user } = useAuth();
  const [step, setStep] = useState<BuilderStep>('base');
  const [state, setState] = useState<BuilderState>({ ...INITIAL_STATE });

  const currentStepIndex = STEP_ORDER.indexOf(step);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEP_ORDER.length - 1;

  const totalPrice = useMemo(() => {
    if (!state.base || !state.sauce || !state.cheese) return 0;
    return calculatePizzaBuilderPrice(
      state.base,
      state.sauce,
      state.cheese,
      state.vegetables
    );
  }, [state]);

  const isComplete = Boolean(state.base && state.sauce && state.cheese);

  const goToNext = () => {
    if (!isLastStep) {
      setStep(STEP_ORDER[currentStepIndex + 1] as BuilderStep);
    }
  };

  const goToPrev = () => {
    if (!isFirstStep) {
      setStep(STEP_ORDER[currentStepIndex - 1] as BuilderStep);
    }
  };

  const goToStep = (targetStep: BuilderStep) => {
    setStep(targetStep);
  };

  const toggleVegetable = (id: string) => {
    setState((prev) => ({
      ...prev,
      vegetables: prev.vegetables.includes(id)
        ? prev.vegetables.filter((v) => v !== id)
        : [...prev.vegetables, id],
    }));
  };

  const resetBuilder = () => {
    setState({ ...INITIAL_STATE });
    setStep('base');
  };

  const addToCart = () => {
    // Placeholder for cart integration
    alert(
      `Pizza added to cart! Total: $${totalPrice.toFixed(2)}.\n\nConnect to cart API to persist.`
    );
    resetBuilder();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <DashboardHeader
        title="Custom Pizza Builder"
        subtitle="Create your perfect pizza, one step at a time"
      />

      {/* Progress Tracker */}
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        {STEP_ORDER.map((stepKey, index) => {
          const isActive = step === stepKey;
          const isCompleted = currentStepIndex > index;
          return (
            <div
              key={stepKey}
              className="flex-1 relative"
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToStep(stepKey)}
                  disabled={!isCompleted && !isActive && index > currentStepIndex}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all border-2',
                    isActive
                      ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/30'
                      : isCompleted
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'border-border text-muted-foreground hover:bg-accent'
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="font-bold">{index + 1}</span>
                  )}
                </button>
                <span className="text-xs font-medium uppercase tracking-wider">
                  {isActive ? STEP_LABELS[stepKey] : ''}
                </span>
              </div>
              {index < STEP_ORDER.length - 1 && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 h-px w-full flex items-center">
                  <div
                    className={cn(
                      'h-px flex-1 bg-border',
                      isCompleted || isActive ? 'bg-orange-500' : ''
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Builder Content */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Step Content */}
        <div
          className={cn(
            'lg:col-span-8 space-y-6',
            step !== 'summary' ? 'max-h-[600px] overflow-y-auto pr-2' : ''
          )}
        >
          {step === 'base' && (
            <BuilderSection
              title="Select Your Base"
              description="Choose the foundation of your pizza"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {BASES.map((base) => {
                  const isSelected = state.base === base.id;
                  return (
                    <button
                      key={base.id}
                      onClick={() =>
                        setState((prev) => ({ ...prev, base: base.id }))
                      }
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all',
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                          : 'bg-card border-border text-muted-foreground hover:border-orange-200 hover:bg-orange-50/50'
                      )}
                    >
                      <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mb-2">
                        <PizzaIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {base.name}
                      </span>
                      {base.price > 0 && (
                        <span className="text-xs text-muted-foreground">
                          +${base.price.toFixed(2)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </BuilderSection>
          )}

          {step === 'sauce' && (
            <BuilderSection
              title="Select Your Sauce"
              description="Choose the flavor base"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SAUCES.map((sauce) => {
                  const isSelected = state.sauce === sauce.id;
                  return (
                    <button
                      key={sauce.id}
                      onClick={() =>
                        setState((prev) => ({ ...prev, sauce: sauce.id }))
                      }
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all',
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                          : 'bg-card border-border text-muted-foreground hover:border-orange-200 hover:bg-orange-50/50'
                      )}
                    >
                      <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mb-2">
                        <Droplet className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {sauce.name}
                      </span>
                      {sauce.price > 0 && (
                        <span className="text-xs text-muted-foreground">
                          +${sauce.price.toFixed(2)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </BuilderSection>
          )}

          {step === 'cheese' && (
            <BuilderSection
              title="Select Your Cheese"
              description="Choose your cheese preference"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CHEESES.map((cheese) => {
                  const isSelected = state.cheese === cheese.id;
                  return (
                    <button
                      key={cheese.id}
                      onClick={() =>
                        setState((prev) => ({ ...prev, cheese: cheese.id }))
                      }
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all',
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                          : 'bg-card border-border text-muted-foreground hover:border-orange-200 hover:bg-orange-50/50'
                      )}
                    >
                      <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mb-2">
                        <ChevronRight className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {cheese.name}
                      </span>
                      {cheese.price > 0 && (
                        <span className="text-xs text-muted-foreground">
                          +${cheese.price.toFixed(2)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </BuilderSection>
          )}

          {step === 'vegetables' && (
            <BuilderSection
              title="Select Your Toppings"
              description="Choose as many toppings as you like"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {VEGETABLES.map((veg) => {
                  const isSelected = state.vegetables.includes(veg.id);
                  return (
                    <button
                      key={veg.id}
                      onClick={() => toggleVegetable(veg.id)}
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all',
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                          : 'bg-card border-border text-muted-foreground hover:border-orange-200 hover:bg-orange-50/50'
                      )}
                    >
                      <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-2">
                        <PizzaIcon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {veg.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        +${veg.price.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {state.vegetables.length} topping{state.vegetables.length !== 1 ? 's' : ''} selected
              </p>
            </BuilderSection>
          )}
        </div>

        {/* Right: Price Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-6 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Order Summary
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Base: {BASES.find((b) => b.id === state.base)?.name || '—'}
                </span>
                <span className="text-foreground">
                  {state.base
                    ? `+$${BASES.find((b) => b.id === state.base)!.price.toFixed(2)}`
                    : '$0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Sauce: {SAUCES.find((s) => s.id === state.sauce)?.name || '—'}
                </span>
                <span className="text-foreground">
                  {state.sauce
                    ? `+$${SAUCES.find((s) => s.id === state.sauce)!.price.toFixed(2)}`
                    : '$0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Cheese: {CHEESES.find((c) => c.id === state.cheese)?.name || '—'}
                </span>
                <span className="text-foreground">
                  {state.cheese
                    ? `+$${CHEESES.find((c) => c.id === state.cheese)!.price.toFixed(2)}`
                    : '$0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Toppings ({state.vegetables.length})
                </span>
                <span className="text-foreground">
                  +${
                    state.vegetables.reduce(
                      (sum, id) =>
                        sum + (VEGETABLES.find((v) => v.id === id)?.price ?? 0),
                      0
                    ).toFixed(2)
                  }
                </span>
              </div>
            </div>

            <div className="border-t pt-4 space-y-1">
              <div className="flex items-center justify-between text-lg font-bold text-foreground">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <Button
                onClick={addToCart}
                disabled={!isComplete || totalPrice === 0}
                className="w-full py-3 text-lg font-semibold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-lg shadow-orange-500/30"
              >
                Add to Cart
              </Button>
              <button
                onClick={resetBuilder}
                className="w-full py-2.5 rounded-xl border border-border bg-transparent text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
              >
                Start Over
              </button>
            </div>

            <p className="mt-4 text-xs text-muted-foreground text-center">
              Pricing is temporary UI data. Connect to backend API for real pricing.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-card">
        <div className="flex items-center gap-4">
          {!isFirstStep && (
            <button
              onClick={goToPrev}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-input bg-input/50 text-sm font-medium text-foreground hover:bg-input/20 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}
          {isComplete && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
              <CheckCircle className="h-3 w-3" /> All selections made
            </span>
          )}
        </div>

        {!isLastStep && (
          <button
            onClick={goToNext}
            disabled={!isComplete}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium hover:from-orange-400 hover:to-red-400 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-lg shadow-orange-500/30"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        )}

        {isLastStep && (
          <button
            onClick={addToCart}
            disabled={!isComplete || totalPrice === 0}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium hover:from-orange-400 hover:to-red-400 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-lg shadow-orange-500/30"
          >
            Add to Cart <PizzaIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

interface BuilderSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function BuilderSection({ title, description, children }: BuilderSectionProps) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
