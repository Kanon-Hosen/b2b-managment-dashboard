"use client"

import { useEffect, useState } from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { ADMIN_NAV_ITEMS } from "@/lib/constants"
import { Toaster } from "@/components/ui/sonner"
import { SettingsProvider } from "@/contexts/settings-context"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [userName, setUserName] = useState("Admin")
  const [userEmail, setUserEmail] = useState("")

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.user?.name) setUserName(data.user.name)
        if (data?.user?.email) setUserEmail(data.user.email)
      })
      .catch(console.error)
  }, [])

  return (
    <SettingsProvider>
      <div className="flex min-h-screen bg-background">
        <AppSidebar
          navItems={ADMIN_NAV_ITEMS}
          role="admin"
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
