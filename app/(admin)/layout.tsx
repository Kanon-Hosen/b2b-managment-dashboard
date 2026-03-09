"use client"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { ADMIN_NAV_ITEMS } from "@/lib/constants"
import { Toaster } from "@/components/ui/sonner"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        navItems={ADMIN_NAV_ITEMS}
        role="admin"
        userName="Admin User"
      />
      <main className="flex-1 min-w-0 pt-14 lg:pt-0">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
