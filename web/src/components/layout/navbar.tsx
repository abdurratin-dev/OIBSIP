"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/assets/logo.png";
import Image from "next/image";
import UserDropdown from "../menu/navbarMenu";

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
        <div className="items-center gap-3 ">
          <UserDropdown />
        </div>
      </nav>
    </header>
  );
}
