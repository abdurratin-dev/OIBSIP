'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';

type FormData = {
  password: string;
  confirmPassword: string;
};

type Errors = Partial<Record<keyof FormData, string>>;

const ResetPasswordContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { resetPassword } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setServerError('No reset token provided. Please request a new password reset.');
    }
  }, [token]);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!formData.password) next.password = 'Password is required';
    else if (formData.password.length < 8)
      next.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword)
      next.confirmPassword = 'Passwords do not match';
    setErrors(next);
    setServerError(null);
    return Object.keys(next).length === 0;
  };

  const handleChange = (
    key: keyof FormData,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    setServerError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!token) {
      setServerError('No reset token provided.');
      return;
    }
    setIsLoading(true);
    setIsSubmitting(true);
    setServerError(null);

    try {
      await resetPassword(token, formData.password);
      setShowSuccess(true);
    } catch (err: unknown) {
      setIsLoading(false);
      setIsSubmitting(false);
      const e = err as { status?: number; data?: { code?: string; message?: string } };
      if (e?.status === 410 || e?.data?.code === 'PASSWORD_RESET_TOKEN_EXPIRED') {
        setServerError('The reset link has expired. Please request a new one.');
      } else if (e?.status === 400 || e?.data?.code === 'INVALID_PASSWORD_RESET_TOKEN') {
        setServerError('The reset link is invalid. Please request a new one.');
      } else {
        setServerError('Something went wrong. Please try again later.');
      }
    } finally {
      if (!serverError && !showSuccess) {
        setIsLoading(false);
        setIsSubmitting(false);
      }
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black px-4 py-12">
        <div className="max-w-md w-full text-center">
          <Link href="/" className="flex items-center justify-center gap-2 mb-4">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              PizzaDash
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Password reset
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6">
            Your password has been reset successfully. You can now sign in with your new password.
          </p>
          <button
            onClick={() => router.push('/sign-in')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-lg hover:from-orange-400 hover:to-red-400 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-black"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <Link href="/" className="flex items-center justify-center gap-2 mb-4">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              PizzaDash
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Reset Password
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2">
            Enter your new password
          </p>
        </div>

        {serverError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-400">{serverError}</p>
          </div>
        )}

        {!token && (
          <div className="mb-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
            <p className="text-sm text-orange-700 dark:text-orange-400">
              No reset token provided. Please request a new password reset link.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
            >
              New Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={(e) => handleChange('password', e)}
              disabled={!token}
              className={`w-full px-4 py-2.5 rounded-lg border text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 ${
                errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e)}
              disabled={!token}
              className={`w-full px-4 py-2.5 rounded-lg border text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 ${
                errors.confirmPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
              }`}
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!token || isLoading || isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-lg hover:from-orange-400 hover:to-red-400 disabled:opacity-70 disabled:pointer-events-none transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-black"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Remember your password?{' '}
          <Link
            href="/sign-in"
            className="font-semibold text-orange-500 dark:text-orange-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-zinc-900 dark:text-white text-2xl font-bold mb-2">Loading...</div>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}
