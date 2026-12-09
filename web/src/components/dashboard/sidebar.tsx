"use client"

import * as React from "react"
import Link from "next/link"
import {
  Home,
  Pizza,
  UtensilsCrossed,
  Clock,
  User,
  MapPin,
  Bell,
  Settings,
  LogOut,
  Package,
  ShieldCheck,
} from "lucide-react"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-provider"
import { authClient } from "@/lib/auth-client"

interface SidebarItem {
  title: string
  url: string
  icon: React.ComponentType<{ className?: string }>
}

const USER_ITEMS: SidebarItem[] = [
  { title: "Overview", url: "/dashboard/user", icon: Home },
  { title: "Browse Pizzas", url: "/dashboard/user/pizzas", icon: Pizza },
  { title: "Custom Pizza", url: "/dashboard/user/custom-pizza", icon: UtensilsCrossed },
  { title: "My Orders", url: "/dashboard/user/orders", icon: Clock },
  { title: "Addresses", url: "/dashboard/user/addresses", icon: MapPin },
  { title: "Notifications", url: "/dashboard/user/notifications", icon: Bell },
  { title: "Settings", url: "/dashboard/user/settings", icon: Settings },
]

const ADMIN_ITEMS: SidebarItem[] = [
  { title: "Admin Overview", url: "/dashboard/admin", icon: ShieldCheck },
  { title: "Manage Pizzas", url: "/dashboard/admin/pizzas", icon: Pizza },
  { title: "Orders & Delivery", url: "/dashboard/admin/orders", icon: Clock },
  { title: "User Management", url: "/dashboard/admin/users", icon: User },
  { title: "Inventory Stock", url: "/dashboard/admin/inventory", icon: Package },
  { title: "Payments", url: "/dashboard/admin/payments", icon: Settings },
  { title: "Reports & Analytics", url: "/dashboard/admin/reports", icon: Home },
  { title: "System Settings", url: "/dashboard/admin/settings", icon: Settings },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { signOut } = useAuth()
  const session = authClient.useSession()
  const user = session.data?.user
  const pathname = usePathname()

  const items = user?.role === "ADMIN" ? ADMIN_ITEMS : USER_ITEMS
  const isAdmin = user?.role === "ADMIN"

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <Sidebar 
      collapsible="icon" 
      className="border-r border-orange-100 dark:border-orange-900/20 bg-white dark:bg-zinc-950"
      {...props}
    >
      {/* 1. Header Section */}
      <SidebarHeader className="py-5 " >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="group hover:bg-orange-50 dark:hover:bg-orange-950/30 data-[state=open]:bg-orange-50 dark:data-[state=open]:bg-orange-950/30 h-fit">
              <SidebarTrigger className="group-data-[collapsible=icon]:relative group-data-[collapsible=icon]:right-0 absolute right-2 " />
              <Link href="/"  className="w-full flex">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/20 transition-transform group-hover:scale-105 shrink-0 mx-auto md:mx-0 group-data-[collapsible=icon]:hidden">
                  <Pizza className="size-6" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight ml-2 group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-bold text-lg text-zinc-900 dark:text-zinc-100">
                    PizzaDash
                  </span>
                  <span className="truncate text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    {isAdmin ? "Admin Portal" : "Customer Hub"}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <Separator  className="group-data-[collapsible=icon]:hidden" />

      {/* 2. Main Navigation */}
      <SidebarContent className="py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-2 group-data-[collapsible=icon]:hidden">
            Menu
          </SidebarGroupLabel>
          
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "h-10 rounded-lg transition-all duration-200",
                        "group-data-[collapsible=icon]:mx-auto flex items-center justify-center",
                        isActive 
                          ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 font-semibold shadow-sm" 
                          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      )}
                    >
                      <Link href={item.url} className="flex items-center gap-3 w-full h-fit justify-center md:justify-start">
                        <item.icon className={cn("size-5 shrink-0", isActive && "text-orange-600 dark:text-orange-400")} />
                        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* 3. Footer Section */}
      <SidebarFooter className="pb-6">
        <div 
          className={cn(
            "flex items-center gap-3 p-1 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-all duration-200",
            "group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:w-fit group-data-[collapsible=icon]:mx-auto"
          )}
        >
          <Avatar className="size-9 group-data-[collapsible=icon]:size-6 rounded-lg border-2 border-white dark:border-zinc-800 shadow-sm shrink-0">
            <AvatarImage src={user?.image || ""} alt={user?.name} />
            <AvatarFallback className="rounded-lg bg-orange-100 text-orange-600 font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {user?.name || "Guest User"}
            </span>
            <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {user?.email}
            </span>
          </div>

          <button 
            onClick={handleSignOut}
            className={cn(
              "p-2 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors",
              "group-data-[collapsible=icon]:hidden"
            )}
            title="Sign Out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </SidebarFooter>
      
      <SidebarRail />
    </Sidebar>
  )
}