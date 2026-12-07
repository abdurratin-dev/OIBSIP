'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { AdminSidebar } from '@/components/admin/sidebar';
import { AdminHeader } from '@/components/admin/header';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  image?: string | null;
  emailVerified?: boolean;
};

/**
 * Admin Layout — protects all /admin routes.
 *
 * Client-side role check: only users with role === 'ADMIN' can access.
 * Unauthenticated users are redirected to /sign-in.
 * Authenticated non-admin users (CUSTOMER) are redirected to /dashboard.
 *
 * NOTE: Client-side role checks are UX-only. The backend must independently
 * authorize every protected API operation via Better Auth JWT + JWKS.
 */
export default function AdminLayout({
  children,
  title,
  subtitle,
}: AdminLayoutProps) {
  const router = useRouter();
  const { user, isAuthenticated, isPending, signOut } = useAuth();
  const sessionUser = user as SessionUser | null;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect to sign-in if not authenticated and session resolved
  useEffect(() => {
    if (mounted && !isPending && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [mounted, isPending, isAuthenticated, router]);

  // Redirect non-admin users to customer dashboard
  useEffect(() => {
    if (
      mounted &&
      !isPending &&
      isAuthenticated &&
      sessionUser?.role !== 'ADMIN'
    ) {
      router.push('/dashboard');
    }
  }, [mounted, isPending, isAuthenticated, sessionUser?.role, router]);

  // Loading shell while session resolves
  if (isPending || !mounted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex h-screen items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
        </div>
      </div>
    );
  }

  // Not authenticated after session resolved
  if (!isAuthenticated) {
    return null;
  }

  // Non-admin user after session resolved
  if (sessionUser?.role !== 'ADMIN') {
    return null;
  }

  const pageTitle = title || 'Admin Dashboard';

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />
      <div className="lg:pl-64 p-4">
        {title && (
          <AdminHeader title={pageTitle} subtitle={subtitle} />
        )}
        <main className="lg:pl-64 p-4 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
