'use client';

import React from 'react';
import { useAuth } from '@/components/auth-provider';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/dashboard/empty-state';
import { User, Mail, Lock, Shield, Palette, Bell as BellIcon, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Settings Page
// Account settings and preferences.
// ---------------------------------------------------------------------------

interface SettingsOption {
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export default function SettingsPage() {
  const { user, signOut } = useAuth();

  const options: SettingsOption[] = [
    {
      title: 'Profile',
      description: 'Edit your name and profile picture',
      icon: <User className="h-5 w-5" />,
      href: '/dashboard/profile',
    },
    {
      title: 'Email',
      description: 'Manage your email address and verification',
      icon: <Mail className="h-5 w-5" />,
    },
    {
      title: 'Password',
      description: 'Change your account password',
      icon: <Lock className="h-5 w-5" />,
    },
    {
      title: 'Privacy & Security',
      description: 'Manage session and security settings',
      icon: <Shield className="h-5 w-5" />,
    },
    {
      title: 'Appearance',
      description: 'Choose theme and display preferences',
      icon: <Palette className="h-5 w-5" />,
    },
    {
      title: 'Notifications',
      description: 'Configure email and push notifications',
      icon: <BellIcon className="h-5 w-5" />,
    },
  ];

  const handleSignOut = async () => {
    await signOut();
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <DashboardHeader title="Settings" subtitle="" showMobileMenu />
        <EmptyState
          title="Sign in required"
          description="Please sign in to access settings."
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
      <DashboardHeader title="Settings" subtitle="Manage your account and preferences" showMobileMenu />

      {/* Account Section */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Account</h3>
        <div className="space-y-0">
          {options.map((option) => (
            <div
              key={option.title}
              onClick={option.onClick || (() => {})}
              className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 border border-transparent bg-transparent hover:bg-accent hover:border-border/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  {option.icon}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{option.title}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
              </div>
              <div className="text-muted-foreground">
                <span className="h-3 w-3 rounded-full bg-muted" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Session Section */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-6">Session</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Active Sessions</p>
                <p className="text-xs text-muted-foreground">Manage devices signed into your account</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-xs">
              Manage
            </Button>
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
            Sign Out of All Devices
          </Button>
        </div>
      </div>
    </div>
  );
}
