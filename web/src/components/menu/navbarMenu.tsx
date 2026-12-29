"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
  LayoutDashboard,
  LogOut,
  UserRound,
  ChevronDown,
  Loader2,
  Menu,
  X,
  Home,
  Pizza,
  ChefHat,
  PackageSearch,
  LogIn,
  UserPlus,
} from "lucide-react";

const navLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "Our Pizzas", href: "/varieties", icon: Pizza },
  { name: "Custom Pizza", href: "/pizza-builder", icon: ChefHat },
  { name: "Track Order", href: "/orders", icon: PackageSearch },
];

export default function UserDropdown() {
  const router = useRouter();
  const pathname = usePathname();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userImage = user?.image || undefined;

  const dashboardLink = isAdmin
    ? "/admin/dashboard"
    : "/dashboard";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const handleSignOut = async () => {
    if (isSigningOut) return;

    try {
      setIsSigningOut(true);

      await authClient.signOut();

      setIsMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
      setIsSigningOut(false);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  if (isPending) {
    return (
      <div className="h-10 w-10 animate-pulse rounded-full bg-orange-100" />
    );
  }

  return (
    <div className="flex items-center gap-2">

      {/* Desktop User Dropdown */}
      {user ? (
        <div className="hidden md:block">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  className="group flex h-auto items-center gap-3 rounded-full border border-orange-100 bg-white px-3 py-2 transition-all hover:border-orange-300 hover:bg-orange-50"
                >
                  <div className="relative">
                    <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                      <AvatarImage
                        src={userImage}
                        alt={userName}
                      />

                      <AvatarFallback className="bg-orange-100 font-bold text-orange-600">
                        {initials || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                  </div>

                  <span className="max-w-28 truncate text-sm font-semibold text-gray-800">
                    {userName}
                  </span>

                  <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-data-[popup-open]:rotate-180" />
                </Button>
              }
            />

            <DropdownMenuContent
              align="end"
              sideOffset={12}
              className="w-[min(280px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-orange-100 bg-white p-2 shadow-xl"
            >
              {/* User Information */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="p-0">
                  <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 p-3">
                    <Avatar className="h-11 w-11 border-2 border-white shadow-sm">
                      <AvatarImage
                        src={userImage}
                        alt={userName}
                      />

                      <AvatarFallback className="bg-orange-100 font-bold text-orange-600">
                        {initials || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {userName}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {userEmail}
                      </p>

                      <span className="mt-1.5 inline-flex rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-orange-600 shadow-sm">
                        {isAdmin ? "Administrator" : "Customer"}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="my-2" />

              {/* Account Navigation */}
              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={
                    <Link
                      href={dashboardLink}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5"
                    >
                      <LayoutDashboard className="h-4 w-4 text-orange-500" />
                      {isAdmin ? "Admin Dashboard" : "My Dashboard"}
                    </Link>
                  }
                />

                {!isAdmin && (
                  <DropdownMenuItem
                    render={
                      <Link
                        href="/dashboard/profile"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5"
                      >
                        <UserRound className="h-4 w-4 text-gray-500" />
                        My Profile
                      </Link>
                    }
                  />
                )}
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="my-2" />

              {/* Sign Out */}
              <DropdownMenuGroup>
                <DropdownMenuItem
                  disabled={isSigningOut}
                  onClick={() => void handleSignOut()}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-red-500 focus:bg-red-50 focus:text-red-600"
                >
                  {isSigningOut ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}

                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <div className="mt-2 border-t border-gray-100 px-3 py-2">
                <p className="text-center text-[10px] font-medium text-gray-400">
                  PizzaDash • Your Pizza, Your Way
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : (
        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost">
            <Link href="/login">Login</Link>
          </Button>

          <Button
            className="rounded-full bg-[#e87524] text-white hover:bg-[#d96619]"
          >
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      )}

      {/* Mobile Menu Trigger */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={isMobileMenuOpen}
        className="h-10 w-10 rounded-xl border border-orange-100 text-gray-700 hover:bg-orange-50 md:hidden"
      >
        {isMobileMenuOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </Button>

      {/* Mobile Navigation Panel */}
      {isMobileMenuOpen && (
        <div className="absolute left-0 right-0 top-full z-50 border-t border-orange-100 bg-[#fffdf8] p-4 shadow-xl md:hidden">
          <div className="mx-auto max-w-7xl space-y-2">

            {/* Main Navigation */}
            <div className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileMenu}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-orange-100 text-orange-600"
                        : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {link.name}
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-orange-100 pt-3">

              {/* Logged In User */}
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3">
                    <Avatar className="h-10 w-10 border-2 border-white">
                      <AvatarImage
                        src={userImage}
                        alt={userName}
                      />

                      <AvatarFallback className="bg-orange-100 font-bold text-orange-600">
                        {initials || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {userName}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {userEmail}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={dashboardLink}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                  >
                    <LayoutDashboard className="h-5 w-5" />
                    {isAdmin ? "Admin Dashboard" : "My Dashboard"}
                  </Link>

                  {!isAdmin && (
                    <Link
                      href="/dashboard/profile"
                      onClick={closeMobileMenu}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <UserRound className="h-5 w-5" />
                      My Profile
                    </Link>
                  )}

                  <Button
                    variant="ghost"
                    disabled={isSigningOut}
                    onClick={() => void handleSignOut()}
                    className="h-auto w-full justify-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 hover:text-red-600"
                  >
                    {isSigningOut ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <LogOut className="h-5 w-5" />
                    )}

                    {isSigningOut ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="rounded-xl border-orange-200"
                  >
                    <Link href="/login" onClick={closeMobileMenu}>
                      <LogIn className="mr-2 h-4 w-4" />
                      Login
                    </Link>
                  </Button>
                  <Button
                    className="rounded-xl bg-[#e87524] text-white hover:bg-[#d96619]"
                  >
                    <Link href="/register" onClick={closeMobileMenu}>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Register
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            <p className="pt-2 text-center text-[10px] font-medium text-gray-400">
              PizzaDash • Your Pizza, Your Way
            </p>
          </div>
        </div>
      )}
    </div>
  );
}