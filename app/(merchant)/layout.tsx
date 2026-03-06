"use client"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { MERCHANT_NAV_ITEMS } from "@/lib/constants"
import { Toaster } from "@/components/ui/sonner"

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        navItems={MERCHANT_NAV_ITEMS}
        role="merchant"
        userName="CryptoStore"
      />
      <main className="flex-1 pt-14 lg:pt-0">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
