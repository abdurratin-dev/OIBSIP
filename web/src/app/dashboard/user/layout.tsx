'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Sidebar } from '@/components/dashboard/sidebar';
import { DashboardHeader } from '@/components/dashboard/header';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showSidebar?: boolean;
}

export default function DashboardLayout({
  children,
  title,
  subtitle,
  showSidebar = true,
}: DashboardLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, isPending, signOut } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect to sign-in if not authenticated and session is no longer pending
  useEffect(() => {
    if (mounted && !isPending && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [mounted, isPending, isAuthenticated, router]);

  // While session is loading, show a minimal loading shell
  if (isPending || !mounted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex h-screen items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
        </div>
      </div>
    );
  }

  // If not authenticated after session resolved, redirect
  if (!isAuthenticated) {
    return null;
  }

  const pageTitle = title || 'Dashboard';

  return (
    <div className="min-h-screen bg-background">
      {showSidebar && <Sidebar />}
      <div className={showSidebar ? 'lg:pl-64' : 'p-4'}>
        {showSidebar && title && (
          <DashboardHeader title={pageTitle} subtitle={subtitle} />
        )}
        <main className="lg:pl-64 p-4 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
