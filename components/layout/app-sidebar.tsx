"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Store,
  ShoppingCart,
  ArrowDownToLine,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Eye,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  CheckSquare,
  PackagePlus,
  Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  Store,
  ShoppingCart,
  ArrowDownToLine,
  Settings,
  User,
  Eye,
  ShieldCheck,
  CheckSquare,
  PackagePlus,
  Wallet,
}

interface NavItem {
  title: string
  href: string
  icon: string
  badge?: number
}

interface AppSidebarProps {
  navItems: NavItem[]
  role: "admin" | "merchant"
  userName: string
  userEmail?: string
}

function NavLink({
  item,
  isActive,
  collapsed,
}: {
  item: NavItem
  isActive: boolean
  collapsed: boolean
}) {
  const Icon = ICON_MAP[item.icon] ?? LayoutDashboard

  const link = (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
        collapsed && "justify-center px-2.5"
      )}
    >
      <Icon className="size-[18px] shrink-0" />
      {!collapsed && <span>{item.title}</span>}
      {!collapsed && item.badge !== undefined && item.badge > 0 && (
        <span className="ml-auto inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  )

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          {item.title}
        </TooltipContent>
      </Tooltip>
    )
  }

  return link
}

export function AppSidebar({ navItems, role, userName, userEmail }: AppSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)

  // Global Settings State
  const [platformName, setPlatformName] = React.useState("PayAdmin")
  const [telegramUrl, setTelegramUrl] = React.useState<string | null>(null)
  const [whatsappUrl, setWhatsappUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    setMounted(true)

    // Only merchants get the support block
    if (role === "merchant") {
      fetch("/api/admin/settings")
        .then(res => res.json())
        .then(data => {
          if (data.platformName) setPlatformName(data.platformName)
          if (data.telegramUrl) setTelegramUrl(data.telegramUrl)
          if (data.whatsappUrl) setWhatsappUrl(data.whatsappUrl)
        })
        .catch(console.error)
    } else {
      // Admins still need the platform name even without the support block
      fetch("/api/admin/settings")
        .then(res => res.json())
        .then(data => {
          if (data.platformName) setPlatformName(data.platformName)
        })
        .catch(console.error)
    }
  }, [role])

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={cn(
          "flex h-20 items-center border-b border-sidebar-border px-4",
          collapsed && "justify-center px-2"
        )}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center">
            {collapsed ? (
              <Image src="/logo.png" alt="Logo" width={32} height={32} className="object-contain" />
            ) : (
              <Image src="/logo.png" alt="Logo" width={110} height={40} className="object-contain" />
            )}
          </div>
        </div>
      </div>

      {/* Role label */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {role === "admin" ? "Administration" : "Merchant Portal"}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className={cn("flex-1 space-y-0.5 px-3", collapsed ? "pt-4" : "pt-1")}>
        <TooltipProvider delayDuration={0}>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={pathname === item.href}
              collapsed={collapsed}
            />
          ))}
        </TooltipProvider>

        {/* Merchant Support Block */}
        {role === "merchant" && (telegramUrl || whatsappUrl) && (
          <div className="mt-8 mb-4 px-2">
            {!collapsed && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 mb-2 px-2">
                Help & Support
              </p>
            )}
            <div className="space-y-1">
              {telegramUrl && (
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={telegramUrl} target="_blank" rel="noreferrer" className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors text-muted-foreground hover:bg-blue-500/10 hover:text-blue-500 group",
                        collapsed && "justify-center px-2.5"
                      )}>
                        <MessageCircle className="size-[18px] shrink-0" />
                        {!collapsed && <span className="flex-1">Telegram</span>}
                        {!collapsed && <ExternalLink className="size-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </a>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right" sideOffset={8}>Telegram Support</TooltipContent>}
                  </Tooltip>
                </TooltipProvider>
              )}
              {whatsappUrl && (
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={whatsappUrl} target="_blank" rel="noreferrer" className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-500 group",
                        collapsed && "justify-center px-2.5"
                      )}>
                        <MessageCircle className="size-[18px] shrink-0" />
                        {!collapsed && <span className="flex-1">WhatsApp</span>}
                        {!collapsed && <ExternalLink className="size-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </a>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right" sideOffset={8}>WhatsApp Status</TooltipContent>}
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-3",
            collapsed && "justify-center"
          )}
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
              {userName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex flex-1 items-center justify-between">
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-sidebar-foreground truncate">
                  {userName}
                </span>
                <span className="text-[11px] text-muted-foreground truncate">
                  {userEmail ?? role}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={async () => {
                  try {
                    await fetch("/api/auth/logout", { method: "POST" });
                    window.location.href = "/login";
                  } catch (error) {
                    console.error("Logout failed:", error);
                    window.location.href = "/login";
                  }
                }}
              >
                <LogOut className="size-4 text-muted-foreground" />
                <span className="sr-only">Log out</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border bg-sidebar transition-all duration-300 lg:flex lg:flex-col",
          collapsed ? "w-[68px]" : "w-[260px]"
        )}
      >
        {sidebarContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft
            className={cn(
              "size-3.5 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </aside>

      {/* Mobile header bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center border-b border-border bg-card px-4 lg:hidden">
        {mounted && (
          <div className="z-50">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-10 rounded-xl hover:bg-accent/50">
                  <Menu className="size-6 text-foreground/80" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] p-0 [&>button]:hidden">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="h-full" onClick={() => setMobileOpen(false)}>
                  {sidebarContent}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        )}
        
        {/* Centered Logo Overlay */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-center h-16 pointer-events-none select-none">
          <Image 
            src="/logo.png" 
            alt="Logo" 
            width={120} 
            height={40} 
            className="h-8 w-auto object-contain brightness-[1.2] drop-shadow-sm" 
          />
        </div>

        {/* Right side spacer to keep layout balanced */}
        <div className="ml-auto flex items-center gap-2">
           <div className="w-10" />
        </div>
      </div>

      {/* Spacer for content offset */}
      <div
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-300",
          collapsed ? "w-[68px]" : "w-[260px]"
        )}
      />
    </>
  )
}
