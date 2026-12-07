'use client';

import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { ShoppingCart, User, LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { authClient } from '@/lib/auth-client';
import UserPopover from './popover/navbarPop';

const links = [
  { href: '/', label: 'Menu' },
  { href: '/deals', label: 'Deals' },
  { href: '/track-order', label: 'Track Order' },
  { href: '/locations', label: 'Locations' },
  { href: '/catering', label: 'Catering' },
];

export function Navbar() {
  const session = authClient.useSession()
  const isAuthenticated = session.data?.user
  console.log(isAuthenticated);
  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-orange-500 dark:text-orange-400"
            >
              <path d="M12 2L15 8H9L12 2Z" />
              <path d="M2 12C2 6.477 6.477 2 12 2S22 6.477 22 12 17.523 22 12 22 2 17.523 2 12ZM12 20C7.582 20 4 16.418 4 12S7.582 4 12 4S20 7.582 20 12S16.418 20 12 20Z" />
              <path d="M12 14C10.343 14 9 12.657 9 11S10.343 8 12 8S15 9.343 15 11S13.657 14 12 14Z" />
            </svg>
            <span className="text-xl font-bold tracking-tight">PizzaDash</span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`text-zinc-700 dark:text-zinc-200 hover:text-orange-500 dark:hover:text-orange-400 transition-colors ${
                  link.label === 'Menu'
                    ? 'text-orange-500 relative after:absolute after:-bottom-[2px] after:left-0 after:w-full after:h-[3px] after:bg-orange-500 after:rounded-full'
                    : ''
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search */}
          <div className="hidden lg:flex-1 lg:max-w-[420px] lg:mx-10 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-zinc-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md leading-5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 sm:text-sm transition-colors"
              placeholder="Search pizzas, sides, drinks..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button className="p-2 text-zinc-700 dark:text-zinc-200 hover:text-orange-500 dark:hover:text-orange-400 transition-colors relative" aria-label="Cart">
            <ShoppingCart />
            </button>
            {isAuthenticated ? (
              <UserPopover />
            ) : (
              <Link
                href="/sign-in"
                className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-lg hover:from-orange-400 hover:to-red-400 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 text-zinc-700 dark:text-zinc-200 hover:text-orange-500 dark:hover:text-orange-400 transition-colors" aria-label="Open menu">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
