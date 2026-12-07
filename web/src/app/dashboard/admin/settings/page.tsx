'use client';

import React from 'react';
import { User, Mail, Lock, Shield, Palette, Bell as BellIcon, Smartphone, LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import AdminLayout from '@/components/admin/layout';
import AdminHeader from '@/components/admin/header';
import { Button } from '@/components/ui/button';

// ---------------------------------------------------------------------------
// Admin Settings
// Account and system settings for administrators.
// ---------------------------------------------------------------------------

export default function AdminSettingsPage() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <AdminHeader title="Settings" subtitle="Manage your admin account and system preferences" />

      {/* Account Section */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Admin Account</h3>
        <div className="space-y-0">
          <div className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 border border-border bg-transparent hover:bg-accent hover:border-border/50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 text-xs font-semibold">
              ADMIN
            </span>
          </div>
        </div>
      </div>

      {/* System Settings */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">System Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Role-Based Access Control</p>
                <p className="text-xs text-muted-foreground">Admin-only routes protected by Better Auth</p>
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Active</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Session Management</p>
                <p className="text-xs text-muted-foreground">Server-side sessions via Better Auth</p>
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Active</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <Palette className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Appearance</p>
                <p className="text-xs text-muted-foreground">Dark mode theme support</p>
              </div>
            </div>
            <span className="text-xs font-medium text-muted-foreground">Dark</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <BellIcon className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Email Alerts</p>
                <p className="text-xs text-muted-foreground">Low-stock and system notifications</p>
              </div>
            </div>
            <span className="text-xs font-medium text-muted-foreground">Pending</span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Danger Zone</h3>
        <div className="space-y-3">
          <Button
            variant="destructive"
            onClick={handleSignOut}
            className="w-full py-3 text-sm"
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign Out of All Devices
          </Button>
        </div>
      </div>
    </div>
  );
}
