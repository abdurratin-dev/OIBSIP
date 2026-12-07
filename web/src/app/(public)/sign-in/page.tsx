'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';

type FormData = {
  email: string;
  password: string;
};

type Errors = Partial<Record<keyof FormData, string>>;

export default function SignInPage() {
  const router = useRouter();
  const { signIn, isPending } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!formData.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      next.email = 'Invalid email address';
    if (!formData.password) next.password = 'Password is required';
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
    setIsLoading(true);
    setIsSubmitting(true);
    setServerError(null);

    try {
      await signIn(formData.email, formData.password);
      // Successful sign-in; Better Auth handles the session cookie.
      // Redirect to the home page.
      router.push('/');
    } catch (err: unknown) {
      setIsLoading(false);
      setIsSubmitting(false);
      const betterAuthError = err as { status?: number; message?: string; data?: { code?: string; message?: string } };
      const code = betterAuthError?.data?.code;
      const status = betterAuthError?.status;

     if (code === 'INVALID_EMAIL_OR_PASSWORD' || status === 401) {
        setServerError('Invalid email or password. Please try again.');
      } else {
        setServerError('Something went wrong. Please try again later.');
      }
    } finally {
      if (!serverError) {
        setIsLoading(false);
        setIsSubmitting(false);
      }
    }
  };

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
            Welcome back
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2">
            Sign in to your account
          </p>
        </div>

        {serverError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-400">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e)}
              className={`w-full px-4 py-2.5 rounded-lg border text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 ${
                errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
              }`}
              placeholder="jane@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={(e) => handleChange('password', e)}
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

          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-lg hover:from-orange-400 hover:to-red-400 disabled:opacity-70 disabled:pointer-events-none transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-black"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Don't have an account?{' '}
          <Link
            href="/sign-up"
            className="font-semibold text-orange-500 dark:text-orange-400 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
