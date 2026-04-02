"use client"

import * as React from "react"
import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { SupportPopup } from "@/components/merchant/support-popup"
import { formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  ArrowRight,
  Loader2,
  TrendingUp,
  PackageSearch,
  Activity,
  ShieldAlert,
  Wallet,
  PlusCircle,
  History,
  UserCircle,
  Clock,
  ArrowUpRight,
  ChevronRight,
  Zap,
  ArrowDownToLine,
  ShieldCheck
} from "lucide-react"
import dynamic from "next/dynamic"

const MerchantAreaChart = dynamic(
  () => import('./merchant-area-chart'),
  { ssr: false, loading: () => <div className="w-full h-full animate-pulse bg-muted/50 rounded-xl" /> }
)
import { cn } from "@/lib/utils"

export default function MerchantDashboardPage() {
  const [stats, setStats] = React.useState({
    totalOrders: 0,
    totalVolume: 0,
    totalProfit: 0,
    balance: 0,
  })
  const [merchantOrders, setMerchantOrders] = React.useState<any[]>([])
  const [availableOrders, setAvailableOrders] = React.useState<any[]>([])
  const [kycStatus, setKycStatus] = React.useState<string>("PENDING")
  const [registrationBonus, setRegistrationBonus] = React.useState<number>(0)
  const [userName, setUserName] = React.useState<string>("")
  const [loading, setLoading] = React.useState(true)
  const [currentTime, setCurrentTime] = React.useState<Date>(new Date())

  // Clock Update
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const greeting = React.useMemo(() => {
    const hour = currentTime.getHours()
    if (hour < 5 || hour >= 22) return "Good Night"
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }, [currentTime])

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, ordersRes, availableRes, settingsRes] = await Promise.all([
          fetch("/api/merchant/profile"),
          fetch("/api/merchant/orders"),
          fetch("/api/merchant/orders/available"),
          fetch("/api/public/settings")
        ])
        if (profileRes.ok) {
          const profile = await profileRes.json()
          setKycStatus(profile.kycStatus || "PENDING")
          setUserName(profile.name || "Merchant")
          setStats({
            totalOrders: profile.totalOrders || 0,
            totalVolume: profile.totalVolume || 0,
            totalProfit: profile.totalProfit || 0,
            balance: profile.balance || 0,
          })
        }
        if (settingsRes.ok) {
          const settings = await settingsRes.json()
          setRegistrationBonus(settings.registrationBonus || 0)
        }
        if (ordersRes.ok) {
          const orders = await ordersRes.json()
          setMerchantOrders(Array.isArray(orders) ? orders : (orders.data ?? []))
        }
        if (availableRes.ok) {
          const available = await availableRes.json()
          setAvailableOrders(available)
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Process data for AreaChart (Daily volume/profit trend)
  const trendData = React.useMemo(() => {
    if (!merchantOrders.length) return []

    // Group last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - i)
      return d.toISOString().split('T')[0]
    }).reverse()

    const groups: Record<string, number> = {}
    last7Days.forEach(day => groups[day] = 0)

    merchantOrders.forEach(order => {
      const day = order.createdAt.split('T')[0]
      if (groups[day] !== undefined) {
        groups[day] += order.totalAmount
      }
    })

    return last7Days.map(day => ({
      date: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
      amount: groups[day]
    }))
  }, [merchantOrders])

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4 text-muted-foreground w-full">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="text-sm font-semibold animate-pulse tracking-widest uppercase">Initializing Command Center...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <SupportPopup />

      {/* Dynamic Header & Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] py-1">
              Live Terminal
            </Badge>
            <div className="flex items-center gap-1.5 text-muted-foreground/60 text-[10px] font-black uppercase tracking-tighter bg-muted/30 px-2 py-1 rounded-md">
              <Clock className="size-3" />
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="flex items-center gap-1.5 text-success text-[10px] font-black uppercase bg-success/5 border border-success/10 px-2 py-1 rounded-md">
              <span className="size-1.5 rounded-full bg-success animate-pulse shrink-0"></span>
              System: Operational
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-4xl font-black tracking-tighter flex items-center gap-2">
            {greeting}, <span className="text-primary italic">{userName.split(' ')[0]}</span>
          </h1>
          <p className="text-muted-foreground/80 text-xs sm:text-sm font-bold mt-1">Here's an overview of your trading activity for today.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto mt-4 md:mt-0">
          <Link href="/merchant/new-orders" className="w-full sm:w-auto">
            <Button className="w-full rounded-2xl h-12 px-8 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 font-black uppercase tracking-widest text-[10px] gap-2 transition-all hover:scale-[1.02] group">
              <Zap className="size-4 fill-current group-hover:scale-110 transition-transform" />
              New Opportunities
            </Button>
          </Link>
        </div>
      </div>

      {/* High-Impact Alert Area */}
      {kycStatus !== "APPROVED" && (
        <Card className="border-none shadow-2xl bg-gradient-to-r from-destructive/10 via-background to-background border-l-4 border-destructive overflow-hidden rounded-2xl">
          <CardContent className="p-4 sm:p-5 flex flex-col xs:flex-row items-start xs:items-center gap-4 sm:gap-5">
            <div className="size-10 sm:size-12 rounded-2xl bg-destructive flex items-center justify-center shrink-0 shadow-lg shadow-destructive/20">
              <ShieldAlert className="size-5 sm:size-6 text-white" />
            </div>
            <div className="space-y-0.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xs sm:text-sm font-black tracking-tight uppercase text-destructive truncate">Action Required: Identity Verification</h2>
                <Badge className="bg-destructive/10 text-destructive border-none animate-pulse text-[8px] sm:text-[9px] h-4">Critical</Badge>
              </div>
              <p className="text-muted-foreground font-medium text-[10px] sm:text-[11px] leading-relaxed max-w-2xl">
                {registrationBonus > 0 ? (
                  <>Your <strong>৳{registrationBonus.toFixed(2)} BDT</strong> welcome bonus is currently locked. Complete your KYC verification now to claim it and enable withdrawal permissions across the terminal.</>
                ) : (
                  <>Full access to withdrawals is currently restricted. Please complete your <strong>Identity Verification (KYC)</strong> to unlock all merchant features.</>
                )}
              </p>
            </div>
            <Button
              asChild
              className="w-full xs:w-auto bg-destructive hover:bg-destructive/90 text-white font-black text-[10px] sm:text-[11px] h-9 px-5 rounded-xl shadow-lg shadow-destructive/10"
            >
              <Link href="/merchant/kyc">Verify Now</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Primary Stats Matrix */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-12">
        {/* Main Balance Card */}
        <Card className="md:col-span-12 lg:col-span-5 border-none shadow-2xl bg-slate-950 text-white overflow-hidden relative group rounded-3xl min-h-[220px] flex flex-col justify-center">
          <div className="absolute top-0 right-0 p-8 opacity-10 lg:opacity-[0.07] pointer-events-none group-hover:scale-110 group-hover:rotate-6 transition-transform duration-1000">
            <Wallet className="size-32 lg:size-48" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-transparent to-transparent"></div>
          <div className="absolute -bottom-24 -left-24 size-64 bg-primary/20 rounded-full blur-[100px]"></div>

          <CardContent className="relative z-10 p-8 space-y-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">Portfolio Value</p>
              <h3 className="text-3xl xs:text-4xl sm:text-5xl font-black tracking-tight flex items-baseline gap-2">
                {formatCurrency(stats.balance).split('.')[0]}
                <span className="text-lg sm:text-xl opacity-60 font-bold">.{formatCurrency(stats.balance).split('.')[1] || '00'}</span>
              </h3>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Link href="/merchant/wallet" className="flex-1">
                <Button className="w-full bg-white text-slate-950 cursor-pointer hover:bg-slate-200 font-black text-xs h-11 rounded-2xl gap-2">
                  Manage Wallet
                  <ChevronRight className="size-4" />
                </Button>
              </Link>
              <Link href="/merchant/withdraw">
                <Button variant="outline" className="border-white/20 bg-white/5 hover:bg-white cursor-pointer text-white font-black text-xs h-11 px-5 rounded-2xl gap-2 backdrop-blur-md">
                  Withdraw
                  <ArrowDownToLine className="size-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Secondary Stats Grid */}
        <div className="md:col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-primary/40 transition-all group shadow-sm">
            <div className="size-12 rounded-2xl bg-success/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <TrendingUp className="size-6 text-success" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Profit</p>
              <p className="text-2xl font-black">{formatCurrency(stats.totalProfit)}</p>
              <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-success">
                <ArrowUpRight className="size-3" />
                <span>Verified Earnings</span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-primary/40 transition-all group shadow-sm">
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Activity className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Volume</p>
              <p className="text-2xl font-black">{formatCurrency(stats.totalVolume)}</p>
              <p className="text-[10px] font-bold text-muted-foreground/60 mt-2 uppercase tracking-tighter">System Aggregate</p>
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-primary/40 transition-all group shadow-sm">
            <div className="size-12 rounded-2xl bg-warning/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ShieldCheck className="size-6 text-warning" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Success Rate</p>
              <p className="text-2xl font-black">98.2%</p>
              <p className="text-[10px] font-bold text-muted-foreground/60 mt-2 uppercase tracking-tighter">Reputation Score</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Trends and Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

        {/* Earnings Analytics Area */}
        <Card className="md:col-span-2 lg:col-span-2 border-none shadow-xl bg-card rounded-3xl overflow-hidden">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 px-8 pt-8 border-b border-border/40">
            <div>
              <CardTitle className="text-xl font-black tracking-tight">Performance Analytics</CardTitle>
              <CardDescription className="text-xs font-medium">Daily order volume trends across the last week</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 text-success text-[10px] font-bold">
                <div className="size-1.5 rounded-full bg-success animate-pulse"></div>
                Live Tracking
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-2 pt-6 pb-2">
            <div className="h-[280px] w-full">
              <MerchantAreaChart data={trendData} />
            </div>
          </CardContent>
        </Card>

        {/* Quick Action Matrix & Activity */}
        <div className="space-y-8">
          <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-black uppercase tracking-widest text-muted-foreground">Action Center</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 p-4 pt-0">
              <Link href="/merchant/new-orders" className="group">
                <div className="bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <PlusCircle className="size-6 text-primary mb-2 group-hover:rotate-90 transition-transform" />
                  <p className="text-sm font-black">Buy Bulk</p>
                  <p className="text-[10px] text-muted-foreground font-medium">New Drops</p>
                </div>
              </Link>
              <Link href="/merchant/withdraw" className="group">
                <div className="bg-warning/5 hover:bg-warning/10 border border-warning/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <ArrowDownToLine className="size-6 text-warning mb-2 group-hover:translate-y-1 transition-transform" />
                  <p className="text-sm font-black">Withdraw</p>
                  <p className="text-[10px] text-muted-foreground font-medium">Payouts</p>
                </div>
              </Link>
              <Link href="/merchant/orders" className="group">
                <div className="bg-success/5 hover:bg-success/10 border border-success/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <History className="size-6 text-success mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-sm font-black">Orders</p>
                  <p className="text-[10px] text-muted-foreground font-medium">Ledger</p>
                </div>
              </Link>
              <Link href="/merchant/profile" className="group">
                <div className="bg-muted/50 hover:bg-muted/80 border border-muted rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <UserCircle className="size-6 text-muted-foreground mb-2 group-hover:rotate-12 transition-transform" />
                  <p className="text-sm font-black">Profile</p>
                  <p className="text-[10px] text-muted-foreground font-medium">Account</p>
                </div>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden border-t-4 border-success">
            <CardContent className="p-6 text-center space-y-3">
              <div className="size-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                <History className="size-6 text-success animate-spin-slow" />
              </div>
              <h4 className="font-black tracking-tight">Active Operation Filtered</h4>
              <p className="text-[10px] font-medium text-muted-foreground leading-relaxed px-4">
                Your terminal is currently synchronized with safe-nodes. All transactions are logged and encrypted.
              </p>
              <Link href="/merchant/orders" className="block pt-2">
                <Button variant="outline" className="w-full text-[10px] font-black h-8 rounded-xl border-success/20 hover:bg-success/5 text-success">
                  AUDIT RECENT ACTIVITY
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer Table: Recent Operations */}
      <Card className="border-none shadow-2xl bg-card rounded-3xl overflow-hidden border-b-4 border-primary/20">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 px-8 pt-8">
          <div>
            <CardTitle className="text-xl font-black tracking-tight">Recent Ledger Activity</CardTitle>
            <CardDescription className="text-xs font-medium">The most recent 5 operations from your processing funnel</CardDescription>
          </div>
          <Link href="/merchant/orders">
            <Button variant="ghost" className="rounded-xl px-4 font-bold text-primary group gap-2">
              View Full Audit
              <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="px-4 pb-4">
            <div className="bg-background/50 rounded-2xl overflow-x-auto border border-border/40">
              <RecentOrdersTable orders={merchantOrders.slice(0, 5)} mode="merchant" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
