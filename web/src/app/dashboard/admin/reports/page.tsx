'use client';

import React from 'react';
import { BarChart3, Clock, Users, CreditCard, Pizza as PizzaIcon } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { StatCard } from '@/components/dashboard/stat-card';
import { formatCurrency } from '@/lib/utils';
import { MOCK_ADMIN_REPORTS, MOCK_ADMIN_ORDERS, MOCK_ADMIN_PIZZAS } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Admin Reports & Analytics
// Temporary mock data — replace with real API calls when backend is ready.
// No chart library installed; using lightweight stat cards instead.
// ---------------------------------------------------------------------------

export default function AdminReportsPage() {
  const { user } = useAuth();

  const totalRevenue = MOCK_ADMIN_REPORTS.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = MOCK_ADMIN_REPORTS.reduce((sum, d) => sum + d.orders, 0);
  const totalCustomers = MOCK_ADMIN_REPORTS.reduce((sum, d) => sum + d.customers, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const recent7Days = MOCK_ADMIN_REPORTS.slice(-7);
  const peakDay = MOCK_ADMIN_REPORTS.reduce((max, d) => (d.revenue > max.revenue ? d : max), MOCK_ADMIN_REPORTS[0]);

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Reports & Analytics"
        subtitle="Revenue, order trends, and business insights"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle="All time"
          icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
          trend={totalRevenue > 0 ? { value: '12% this month', positive: true } : undefined}
        />
        <StatCard
          title="Total Orders"
          value={totalOrders}
          subtitle="All time"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard
          title="Total Customers"
          value={totalCustomers}
          subtitle="All time"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard
          title="Avg Order Value"
          value={formatCurrency(avgOrderValue)}
          subtitle="Per order"
          icon={<PizzaIcon className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Peak Day */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Peak Sales Day</h3>
          <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
            {new Date(peakDay.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-2xl bg-muted/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Revenue</p>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(peakDay.revenue)}</p>
          </div>
          <div className="p-4 rounded-2xl bg-muted/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Orders</p>
            <p className="text-2xl font-bold text-foreground">{peakDay.orders}</p>
          </div>
          <div className="p-4 rounded-2xl bg-muted/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customers</p>
            <p className="text-2xl font-bold text-foreground">{peakDay.customers}</p>
          </div>
        </div>
      </div>

      {/* Daily Trends Table */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Daily Revenue Trend</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Revenue</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Orders</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Customers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {recent7Days.map((day) => (
                <tr key={day.date} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 text-sm text-foreground">
                    {new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground text-right">{formatCurrency(day.revenue)}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground text-right">{day.orders}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground text-right">{day.customers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popular Pizzas */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Popular Pizzas</h3>
        <div className="space-y-3">
          {MOCK_ADMIN_PIZZAS.map((pizza) => (
            <div key={pizza.id} className="flex items-center justify-between p-3 rounded-2xl bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                  <PizzaIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{pizza.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{pizza.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">{formatCurrency(pizza.price)}</p>
                <p className="text-xs text-muted-foreground">{pizza.available ? 'Available' : 'Unavailable'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4">
        Charts and visual analytics will be integrated when a chart library is
        added. This page uses stat cards and tables for data display.
      </p>
    </div>
  );
}
