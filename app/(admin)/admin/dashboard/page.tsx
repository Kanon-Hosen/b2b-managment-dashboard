"use client"

import * as React from "react"
import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { PageHeader, formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"
import {
  ArrowRight,
  Loader2,
  TrendingUp,
  Users,
  Activity,
  ShoppingCart,
  Clock,
  Settings,
  ArrowDownToLine,
  ShieldCheck,
  Zap,
  ChevronRight,
  Database,
  BarChart3,
  Search,
  ArrowUpRight
} from "lucide-react"
import dynamic from "next/dynamic"

const AdminRevenueChart = dynamic(
  () => import('./admin-revenue-chart'),
  { ssr: false, loading: () => <div className="w-full h-full animate-pulse bg-muted/50 rounded-xl" /> }
)
import { cn } from "@/lib/utils"

export default function AdminDashboardPage() {
  const [loading, setLoading] = React.useState(true)
  const [stats, setStats] = React.useState({
    totalRevenue: 0,
    revenueChange: 0,
    totalOrders: 0,
    ordersChange: 0,
    activeMerchants: 0,
    merchantsChange: 0,
    pendingWithdrawals: 0,
    withdrawalsChange: 0,
  })
  const [chartData, setChartData] = React.useState([])
  const [recentOrders, setRecentOrders] = React.useState([])
  const [merchantStats, setMerchantStats] = React.useState<any[]>([])
  const [currentTime, setCurrentTime] = React.useState(new Date())

  // Clock Update
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          fetch("/api/admin/dashboard"),
          fetch("/api/admin/orders?status=ACTIVE&limit=8")
        ])

        if (statsRes.ok) {
          const data = await statsRes.json()
          setStats(data.stats)
          setChartData(data.chartData)
          setMerchantStats(data.merchantStats || [])
        }

        if (ordersRes.ok) {
          const response = await ordersRes.json()
          const ordersArray = Array.isArray(response) ? response : (response.data || [])
          setRecentOrders(ordersArray.slice(0, 8))
        }
      } catch (error) {
        console.error("Dashboard mount error:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4 text-muted-foreground w-full">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="text-sm font-semibold animate-pulse tracking-widest uppercase">Initializing Platform Command Center...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Platform Header & Greeting */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-2">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-primary/5 border border-primary/10 backdrop-blur-md flex items-center gap-2 group transition-all hover:bg-primary/10">
              <Database className="size-3.5 text-primary group-hover:rotate-12 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary/80">Master Node</span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-muted/30 border border-border/40 backdrop-blur-md flex items-center gap-2 group transition-all hover:bg-muted/50">
              <Clock className="size-3.5 text-muted-foreground group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-success/5 border border-success/10 backdrop-blur-md flex items-center gap-2 group transition-all hover:bg-success/10">
              <span className="flex h-2 w-2 rounded-full bg-success animate-pulse shrink-0 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></span>
              <span className="text-[10px] font-black uppercase tracking-widest text-success/80">Operational</span>
            </div>
          </div>

          <div className="space-y-2 w-full">
            <h1 className="text-2xl sm:text-5xl lg:text-5xl font-black tracking-tight leading-tight">
              Platform <br className="sm:hidden hidden" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-blue-600 to-indigo-600 italic">
                Command Center
              </span>
            </h1>
            <p className="text-muted-foreground/80 text-xs sm:text-sm font-bold max-w-2xl leading-relaxed flex items-center gap-2">
              <Activity className="size-4 text-primary/40" />
              Real-time oversight of all global transaction cycles and merchant operations.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Link href="/admin/merchants" className="group">
            <Button variant="outline" className="w-full sm:w-auto h-12 px-6 rounded-2xl border-primary/20 bg-background hover:bg-primary/5 text-primary font-black uppercase tracking-widest text-[10px] gap-2.5 shadow-sm transition-all hover:scale-[1.02] active:scale-95">
              <Users className="size-4 group-hover:scale-110 transition-transform" />
              Directory
            </Button>
          </Link>
          <Link href="/admin/settings">
            <Button className="w-full sm:w-auto h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/30 bg-primary hover:bg-primary/90 font-black uppercase tracking-widest text-[10px] gap-2.5 transition-all hover:scale-[1.02] active:scale-95">
              <Settings className="size-4 animate-[spin_8s_linear_infinite]" />
              Global Config
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Metrics Matrix */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-12">
        {/* Main Revenue Portfolio Card */}
        <Card className="md:col-span-12 lg:col-span-5 border-none shadow-2xl bg-card text-card-foreground overflow-hidden relative group rounded-3xl min-h-[220px] flex flex-col justify-center">
          <div className="absolute top-0 right-0 p-8 opacity-10 lg:opacity-[0.07] pointer-events-none group-hover:scale-110 group-hover:rotate-6 transition-transform duration-1000">
            <Database className="size-32 lg:size-48" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-transparent to-transparent"></div>
          <div className="absolute -bottom-24 -left-24 size-64 bg-primary/20 rounded-full blur-[100px]"></div>

          <CardContent className="relative z-10 p-8 space-y-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80 mb-2">Total Managed Volume</p>
              <h3 className="text-3xl xs:text-4xl sm:text-5xl font-black tracking-tight flex items-baseline gap-2">
                {formatCurrency(stats.totalRevenue).split('.')[0]}
                <span className="text-lg sm:text-xl opacity-60 font-bold">.{formatCurrency(stats.totalRevenue).split('.')[1] || '00'}</span>
              </h3>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Link href="/admin/order-approvals" className="flex-1">
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-black text-xs h-11 rounded-2xl gap-2">
                  Review Approvals
                  <ShieldCheck className="size-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Secondary Metrics Tiles */}
        <div className="md:col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-primary/40 transition-all group shadow-sm cursor-pointer relative overflow-hidden">
            <Link href="/admin/orders" className="absolute inset-0 z-10" />
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ShoppingCart className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Orders</p>
              <p className="text-2xl font-black">{stats.totalOrders.toLocaleString()}</p>
              <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-success">
                <ArrowUpRight className="size-3" />
                <span>Verified Platform Data</span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-primary/40 transition-all group shadow-sm cursor-pointer relative overflow-hidden">
            <Link href="/admin/merchants" className="absolute inset-0 z-10" />
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Active Merchants</p>
              <p className="text-2xl font-black">{stats.activeMerchants.toString()}</p>
              <p className="text-[10px] font-bold text-muted-foreground/60 mt-2 uppercase tracking-tighter">Registered Nodes</p>
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 flex flex-col justify-between hover:border-warning/40 transition-all group shadow-sm cursor-pointer relative overflow-hidden">
            <Link href="/admin/withdrawals" className="absolute inset-0 z-10" />
            <div className="size-12 rounded-2xl bg-warning/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ArrowDownToLine className="size-6 text-warning" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Queue Requests</p>
              <p className="text-2xl font-black">{stats.pendingWithdrawals.toString()}</p>
              <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-warning animate-pulse">
                <Zap className="size-3" />
                <span>Awaiting Processing</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Revenue Trajectory & Action Center */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

        {/* Colorful Revenue Chart */}
        <Card className="md:col-span-2 lg:col-span-2 border-none shadow-xl bg-card rounded-3xl overflow-hidden">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 px-8 pt-8 border-b border-border/40">
            <div>
              <CardTitle className="text-xl font-black tracking-tight">Revenue Trajectory</CardTitle>
              <CardDescription className="text-xs font-medium">Daily platform volume aggregate across the last 7 days</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                <div className="size-1.5 rounded-full bg-primary animate-pulse"></div>
                Real-time Sync
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-2 pt-6 pb-2">
            <div className="h-[300px] w-full">
              <AdminRevenueChart data={chartData} />
            </div>
          </CardContent>
        </Card>

        {/* Global Action Grid & Status */}
        <div className="space-y-8">
          <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-black uppercase tracking-widest text-muted-foreground">Global Control Matrix</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 p-4 pt-0">
              <Link href="/admin/merchants" className="group">
                <div className="bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <Users className="size-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-sm font-black text-primary">Merchants</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">Directory</p>
                </div>
              </Link>
              <Link href="/admin/order-approvals" className="group">
                <div className="bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <ShieldCheck className="size-6 text-primary mb-2 group-hover:rotate-12 transition-transform" />
                  <p className="text-sm font-black text-primary">Approvals</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">Pending</p>
                </div>
              </Link>
              <Link href="/admin/orders" className="group">
                <div className="bg-success/5 hover:bg-success/10 border border-success/10 rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <BarChart3 className="size-6 text-success mb-2 group-hover:translate-x-1 transition-transform" />
                  <p className="text-sm font-black text-success">Live Audit</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">Stream</p>
                </div>
              </Link>
              <Link href="/admin/settings" className="group">
                <div className="bg-muted/50 hover:bg-muted/80 border border-muted rounded-2xl p-4 transition-all hover:-translate-y-1">
                  <Settings className="size-6 text-muted-foreground mb-2 group-hover:rotate-90 transition-transform" />
                  <p className="text-sm font-black text-foreground">Systems</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">Config</p>
                </div>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-primary text-white rounded-3xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none group-hover:scale-125 transition-transform duration-700">
              <ShieldCheck className="size-24" />
            </div>
            <CardContent className="p-6 text-center space-y-3 relative z-10">
              <div className="size-12 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-2 backdrop-blur-md border border-white/20">
                <Activity className="size-6 text-white animate-pulse" />
              </div>
              <h4 className="font-black tracking-tight">Platform Synchronized</h4>
              <p className="text-[10px] font-bold text-primary-foreground/80 leading-relaxed px-4">
                All ledger entries are validated across multiple nodes in real-time. System integrity confirmed.
              </p>
              <Link href="/admin/orders" className="block pt-2">
                <Button variant="outline" className="w-full text-[10px] font-black h-9 rounded-xl bg-white text-primary hover:bg-white/90 border-none transition-all">
                  INITIATE SYSTEM AUDIT
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Advanced Merchant Performance Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-2xl bg-card rounded-3xl overflow-hidden border-t-4 border-primary">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4 px-8 pt-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl font-black tracking-tight">Fulfillment Performance</CardTitle>
                <CardDescription className="text-xs font-semibold">Real-time merchant order claim and completion metrics</CardDescription>
              </div>
              <Users className="size-6 text-primary opacity-50" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {merchantStats.length > 0 ? (
              <div className="max-h-[420px] overflow-auto custom-scrollbar">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0 z-10">
                    <TableRow className="hover:bg-transparent border-b border-border/40">
                      <TableHead className="text-[10px] font-black uppercase tracking-widest py-3 pl-8">Merchant</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest py-3 text-center">Success Rate</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest py-3 text-right pr-8">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {merchantStats.map((m) => (
                      <TableRow key={m.id} className="hover:bg-muted/30 transition-all border-b border-border/20 group">
                        <TableCell className="py-4 pl-8">
                          <div className="flex items-center gap-3">
                            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs shrink-0 group-hover:scale-105 transition-transform">
                              {m.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm tracking-tight truncate leading-tight">{m.name}</p>
                              <p className="text-[9px] text-muted-foreground font-medium truncate opacity-60">{m.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 text-center">
                          <Badge variant="outline" className="bg-success/5 text-success border-success/20 text-[10px] font-black px-2 py-0.5 whitespace-nowrap">
                            {m.completedCount} DONE
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-right pr-8">
                          <Badge variant="outline" className={cn(
                            "text-[10px] font-black border-none px-2 py-0.5 transition-all whitespace-nowrap",
                            m.pendingCount > 0 ? 'bg-warning/10 text-warning animate-pulse' : 'bg-muted/40 text-muted-foreground opacity-50'
                          )}>
                            {m.pendingCount} QUEUE
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-16 text-center">
                <div className="p-4 bg-muted/20 rounded-full inline-block mb-3">
                  <Search className="size-6 text-muted-foreground opacity-30" />
                </div>
                <p className="text-sm font-black text-muted-foreground">Empty Matrix</p>
              </div>
            )}
            <Link href="/admin/merchants" className="block py-5 bg-muted/30 hover:bg-muted/50 transition-all text-center group border-t border-border/40">
              <span className="text-[10px] font-black text-muted-foreground group-hover:text-primary uppercase tracking-[0.3em] transition-colors">
                Manage Full Merchant Directory
              </span>
            </Link>
          </CardContent>
        </Card>

        {/* Global Audit Ledger Table */}
        <Card className="border-none shadow-2xl bg-card rounded-3xl overflow-hidden border-b-4 border-primary/20">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 px-8 pt-8">
            <div>
              <CardTitle className="text-xl font-black tracking-tight">Recent Order Ledger</CardTitle>
              <CardDescription className="text-xs font-medium">Cross-platform validation of latest claimed orders</CardDescription>
            </div>
            <Link href="/admin/orders">
              <Button variant="ghost" className="rounded-xl px-4 font-bold text-primary group gap-2">
                View Master Audit
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="px-6 pb-6">
              <div className="bg-background/50 rounded-2xl overflow-x-auto border border-border/40">
                <RecentOrdersTable orders={recentOrders.slice(0, 5)} mode="admin" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
