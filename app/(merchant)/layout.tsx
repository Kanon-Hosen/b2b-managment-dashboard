"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { MERCHANT_NAV_ITEMS } from "@/lib/constants"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    // Validate that the session is still active (not blocked or deleted)
    fetch('/api/auth/me')
      .then(res => {
        if (!res.ok && res.status === 401) {
          toast.error("Your session has expired or your account is restricted.");
          router.push('/login');
        }
      })
      .catch(console.error);
  }, [router]);

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        navItems={MERCHANT_NAV_ITEMS}
        role="merchant"
        userName="CryptoStore"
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
