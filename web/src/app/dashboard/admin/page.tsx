"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Truck,
  CreditCard,
  Pizza as PizzaIcon,
  ShoppingCart,
  ChevronRight,
  Package,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminData } from "@/lib/actions/api/admin";

// --- API response types ------------------------------------------------------

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockItems: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string | null;
  customerEmail: string | null;
  amount: number;
  paymentStatus: string;
  paymentDate: string | null;
  paymentMethod: string | null;
  createdAt: string;
}

export interface LowStockItem {
  id: string;
  name: string;
  availableQuantity: number;
  reorderThreshold: number;
  category: string;
}

export interface RevenueDay {
  date: string;
  revenue: number;
  paidOrders: number;
}

export interface AdminDashboardData {
  stats: DashboardStats;
  recentOrders: RecentOrder[];
  lowStockItems: LowStockItem[];
  revenueOverview: RevenueDay[];
}

export interface DashboardApiResponse {
  success: boolean;
  data?: AdminDashboardData;
  error?: { code?: string; message?: string };
}

// --- Formatting helpers ------------------------------------------------------

/** Application currency is BDT — set by the payment module (SSLCOMMERZ). */
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "BDT",
  }).format(amount);
};

/** Formats a YYYY-MM-DD (UTC) value without timezone shifting. */
const formatDayLabel = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const formatCategory = (category: string) => {
  const labels: Record<string, string> = {
    pizza_base: "Pizza Base",
    sauce: "Sauce",
    cheese: "Cheese",
    vegetable: "Vegetable",
  };
  return labels[category] ?? category;
};

// ---------------------------------------------------------------------------
// Admin Overview Dashboard
// ---------------------------------------------------------------------------

/**
 * Fetches the dashboard payload from the Express backend.
 * Module-level (no React state involved): it exchanges the Better Auth session
 * cookie for a JWT, then calls the admin endpoint with `Authorization: Bearer`.
 * Throws with a user-facing message on any failure.
 */
async function fetchDashboardData(): Promise<AdminDashboardData | null> {
  
  const payload : DashboardApiResponse = await getAdminData("/admin/dashboard");
  
  return payload.data || null;
}

export default function AdminOverviewPage() {
  const { user, isAuthenticated, isPending } = useAuth();

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State updaters are passed as callbacks (never invoked directly from the
  // initial-load effect) to satisfy the react-hooks/set-state-in-effect rule.
  const applyDashboardData = useCallback(
    (dashboardData: AdminDashboardData | null) => {
      setData(dashboardData);
      setError(null);
    },
    [],
  );

  const reportDashboardError = useCallback((err: unknown) => {
    const message =
      err instanceof Error
        ? err.message
        : "Something went wrong while loading the dashboard.";
    // Log for debugging — contains no credentials or sensitive payloads.
    console.error("Admin dashboard fetch failed:", message);
    setError(message);
  }, []);

  const finishDashboardLoad = useCallback(() => {
    setLoading(false);
  }, []);

  /** Loads the dashboard; safe to call from the effect or a retry handler. */
  const loadDashboard = useCallback(
    () =>
      fetchDashboardData()
        .then(applyDashboardData, reportDashboardError)
        .finally(finishDashboardLoad),
    [applyDashboardData, reportDashboardError, finishDashboardLoad],
  );

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      void loadDashboard();
    }
  }, [isPending, isAuthenticated, loadDashboard]);

  /** Retry handler (event context — synchronous state updates are fine here). */
  const retryDashboard = useCallback(() => {
    setLoading(true);
    setError(null);
    void loadDashboard();
  }, [loadDashboard]);

  const showSkeleton = loading && !data;
  const showError = !loading && error !== null && data === null;

  const welcomeSection = (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.name || "Admin"}!
        </h2>
        <p className="text-muted-foreground">
          Manage your pizza delivery operations from here.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Link
          href="/admin/orders"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 transition-colors"
        >
          <ShoppingCart className="h-4 w-4" /> Manage Orders
        </Link>
      </div>
    </div>
  );

  if (showError) {
    return (
      <div className="space-y-6">
        {welcomeSection}
        <EmptyState
          title="Couldn't load the dashboard"
          description={error}
          icon={<AlertTriangle className="h-8 w-8 text-muted-foreground" />}
          action={{ label: "Retry", onClick: retryDashboard }}
        />
      </div>
    );
  }

  const stats = data?.stats;
  const recentOrders = data?.recentOrders ?? [];
  const lowStock = data?.lowStockItems ?? [];
  const revenueOverview = data?.revenueOverview ?? [];

  return (
    <div className="space-y-6">
      {welcomeSection}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {showSkeleton || !stats ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={`stat-${index}`} className="h-36 rounded-3xl" />
          ))
        ) : (
          <>
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats.totalRevenue)}
              subtitle="All paid orders"
              icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
            />
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              subtitle="All time"
              icon={<Clock className="h-4 w-4 text-muted-foreground" />}
            />
            <StatCard
              title="Pending Orders"
              value={stats.pendingOrders}
              subtitle="Awaiting action"
              icon={<Truck className="h-4 w-4 text-muted-foreground" />}
              trend={
                stats.pendingOrders > 0
                  ? { value: "needs attention", positive: false }
                  : undefined
              }
            />
            <StatCard
              title="Low Stock Items"
              value={stats.lowStockItems}
              subtitle="Below threshold"
              icon={<Package className="h-4 w-4 text-muted-foreground" />}
              trend={
                stats.lowStockItems > 0
                  ? { value: "action required", positive: false }
                  : undefined
              }
            />
          </>
        )}
      </div>

      {/* Recent Orders */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Recent Orders
          </h3>
          <p className="text-sm text-muted-foreground">
            Latest orders across the system
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 flex items-center gap-1"
        >
          View all orders <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {showSkeleton ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={`order-${index}`} className="h-24 rounded-2xl" />
          ))
        ) : recentOrders.length > 0 ? (
          recentOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Order #{order.orderNumber}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.customerName || "Unknown customer"}
                    {order.customerEmail ? ` • ${order.customerEmail}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">
                    {formatCurrency(order.amount)}
                  </p>
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {new Date(
                    order.paymentDate ?? order.createdAt,
                  ).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span>{order.paymentMethod || "—"}</span>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title="No orders yet"
            description="No orders have been placed in the system."
            icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>

      {/* Low Stock Alerts */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Low Stock Alerts
          </h3>
          <p className="text-sm text-muted-foreground">
            Ingredients below reorder threshold
          </p>
        </div>
        <Link
          href="/admin/stock-alerts"
          className="text-sm font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 flex items-center gap-1"
        >
          View all alerts <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {showSkeleton ? (
          Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={`stock-${index}`} className="h-20 rounded-2xl" />
          ))
        ) : lowStock.length > 0 ? (
          lowStock.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.name}
                  </p>
                </div>
                <StatusBadge
                  status={
                    item.availableQuantity <= item.reorderThreshold / 2
                      ? "critical"
                      : "warning"
                  }
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {item.availableQuantity} / {item.reorderThreshold} threshold
                </span>
                <span className="text-foreground">
                  {formatCategory(item.category)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title="All stock levels healthy"
            description="No ingredients are below their reorder threshold."
            icon={<PizzaIcon className="h-8 w-8 text-muted-foreground" />}
          />
        )}
      </div>

      {/* Revenue Overview */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">
          Revenue Overview (7 Days)
        </h3>
        {showSkeleton ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Array.from({ length: 7 }).map((_, index) => (
              <Skeleton key={`revenue-${index}`} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {revenueOverview.map((day) => (
              <div
                key={day.date}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-muted/50"
              >
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  {formatDayLabel(day.date)}
                </span>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(day.revenue)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {day.paidOrders} order{day.paidOrders !== 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
