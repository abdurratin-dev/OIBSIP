"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/assets/logo.png";
import Image from "next/image";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Our Pizzas", href: "/varieties" },
  { name: "Custom Pizza", href: "/pizza-builder" },
  { name: "Track Order", href: "/orders" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="fixed top-0 z-50 border-b border-orange-100 bg-[#fffdf8]/50 backdrop-blur-md w-full">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" onClick={closeMenu} className="flex items-center gap-2">
        <Image src={Logo} alt="navLogo" height={40} width={40} />
          <span className="text-xl font-extrabold tracking-tight text-gray-900">
            Pizza<span className="text-orange-500">Dash</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-gray-600 transition-colors hover:text-orange-500"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-100 text-gray-700 transition hover:bg-orange-50 md:hidden"
        >
          {isOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-orange-100 bg-[#fffdf8] px-4 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
              >
                {link.name}
              </Link>
            ))}

            <div className="my-2 border-t border-orange-100" />

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={closeMenu}
                className="rounded-xl border border-orange-200 px-4 py-3 text-center text-sm font-bold text-gray-700 transition hover:bg-orange-50"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={closeMenu}
                className="rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
