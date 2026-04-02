"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { MERCHANT_NAV_ITEMS } from "@/lib/constants"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { SettingsProvider } from "@/contexts/settings-context"

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [userName, setUserName] = useState("Merchant")
  const [userEmail, setUserEmail] = useState("")

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => {
        if (!res.ok && res.status === 401) {
          toast.error("Your session has expired or your account is restricted.")
          router.push("/login")
          return null
        }
        return res.json()
      })
      .then(data => {
        if (data?.user?.name) setUserName(data.user.name)
        if (data?.user?.email) setUserEmail(data.user.email)
      })
      .catch(console.error)
  }, [router])

  return (
    <SettingsProvider>
      <div className="flex min-h-screen bg-background">
        <AppSidebar
          navItems={MERCHANT_NAV_ITEMS}
          role="merchant"
          userName={userName}
          userEmail={userEmail}
        />
        <main className="flex-1 min-w-0 pt-[72px] lg:pt-0">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 overflow-x-hidden">
            {children}
          </div>
        </main>
        <Toaster />
      </div>
    </SettingsProvider>
  )
}
