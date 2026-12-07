'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/dashboard/empty-state';
import { LoadingState } from '@/components/dashboard/loading-state';
import { cn } from '@/lib/utils';

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  image?: string | null;
  emailVerified: boolean;
  createdAt: Date;
};

// ---------------------------------------------------------------------------
// My Profile Page
// View and edit customer profile information.
// ---------------------------------------------------------------------------

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useAuth();
  const sessionUser = user as SessionUser | null;
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: sessionUser?.name ?? '',
    email: sessionUser?.email ?? '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSaving(false);
    setEditing(false);
  };

  if (!sessionUser) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <DashboardHeader title="My Profile" subtitle="" showMobileMenu />
        <EmptyState
          title="Profile not available"
          description="Please sign in to view your profile."
          icon={<User className="h-8 w-8 text-muted-foreground" />}
          action={{
            label: 'Sign In',
            href: '/sign-in',
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <DashboardHeader title="My Profile" subtitle="Manage your account information" showMobileMenu />

      {/* Profile Card */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 rounded-full overflow-hidden bg-muted border-2 border-border">
              {sessionUser.image ? (
                <img src={sessionUser.image} alt={sessionUser.name} className="size-full object-cover" />
              ) : (
                <div className="size-full flex items-center justify-center bg-orange-500 text-white text-2xl font-bold">
                  {sessionUser.name.charAt(0).toUpperCase()}
                </div>
              )}
              {editing && (
                <button
                  onClick={() => setEditing(false)}
                  className="absolute -right-1 -bottom-1 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs shadow-lg"
                  aria-label="Cancel edit"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                {editing ? formData.name : sessionUser.name}
              </h2>
              <p className="text-muted-foreground">{sessionUser.email}</p>
              <span className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 text-xs font-semibold">
                {sessionUser.role?.toUpperCase() ?? 'CUSTOMER'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!editing && (
              <Button
                onClick={() => {
                  setFormData({ name: sessionUser.name, email: sessionUser.email });
                  setEditing(true);
                }}
                className="px-4 py-2.5 text-sm"
              >
                <Edit2 className="h-4 w-4 mr-2" /> Edit Profile
              </Button>
            )}
            {editing && (
              <Button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2.5 text-sm bg-orange-500 text-white hover:bg-orange-600 transition-colors"
              >
                {saving ? (
                  <Save className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            )}
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                autoComplete="name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                autoComplete="email"
                readOnly
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Email cannot be changed from this page.
              </p>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Email
              </p>
              <p className="text-sm text-foreground">{sessionUser.email}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Role
              </p>
              <p className="text-sm text-foreground capitalize">
                {sessionUser.role ?? 'customer'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Member Since
              </p>
              <p className="text-sm text-foreground">
                {new Date(sessionUser.createdAt).toLocaleDateString(undefined, {
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Email Verified
              </p>
              <p className={cn('text-sm', sessionUser.emailVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')}>
                {sessionUser.emailVerified ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Sign Out Section */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Account Actions</h3>
        <Button
          variant="destructive"
          onClick={() => {
            // Sign out is handled via the user popover in navbar
          }}
          className="w-full py-3"
        >
          Sign Out of All Devices
        </Button>
      </div>
    </div>
  );
}
