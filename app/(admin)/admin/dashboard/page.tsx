"use client"

import * as React from "react"
import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { PageHeader, formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, Loader2, TrendingUp, Users, Activity, ShoppingCart } from "lucide-react"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"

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
        <p className="text-sm font-semibold animate-pulse tracking-widest uppercase">Aggregating Live Databases...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <PageHeader
          title="Platform Command Center"
          description="Real-time analytics and dynamic merchant management oversight"
        />
        <div className="flex items-center gap-3">
          <Link href="/admin/merchants">
            <Button variant="outline" className="gap-2 rounded-full border-primary/20 hover:bg-primary/5 transition-all">
              <Users className="size-4 text-primary" />
              Manage Merchants
            </Button>
          </Link>
          <Link href="/admin/order-approvals">
            <Button className="gap-2 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
              <Activity className="size-4" />
              Review Approvals
            </Button>
          </Link>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Lifetime Revenue"
          value={formatCurrency(stats.totalRevenue)}
          change={stats.revenueChange}
          icon="DollarSign"
        />
        <StatCard
          title="Total Processed Orders"
          value={stats.totalOrders.toLocaleString()}
          change={stats.ordersChange}
          icon="ShoppingCart"
        />
        <StatCard
          title="Active Registered Merchants"
          value={stats.activeMerchants.toString()}
          change={stats.merchantsChange}
          icon="Store"
        />
        <div className="bg-warning/5 border border-warning/20 rounded-xl flex flex-col justify-center p-6 relative overflow-hidden group hover:shadow-md transition-all cursor-pointer">
          <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
            <TrendingUp className="size-24" />
          </div>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1 z-10">Pending Withdrawals</p>
          <p className="text-3xl font-black text-warning-foreground z-10">{stats.pendingWithdrawals.toString()}</p>
          <Link href="/admin/withdrawals" className="absolute inset-0 z-20"></Link>
        </div>
      </div>

      {/* Bento Box Analytics Matrix */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Dynamic Recharts Revenue Graph */}
        <Card className="lg:col-span-2 border-border/60 shadow-md">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Revenue Trajectory</CardTitle>
                <CardDescription>7-Day platform aggregate volume</CardDescription>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingUp className="size-5 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  {/* Colorful fill gradient */}
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                    <stop offset="40%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.05} />
                  </linearGradient>
                  {/* Colorful line gradient (left to right) */}
                  <linearGradient id="strokeRevenue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="40%" stopColor="#6366f1" />
                    <stop offset="70%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value) => `৳${value}`}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 8px 24px -4px rgb(99 102 241 / 0.2)',
                  }}
                  itemStyle={{ color: '#6366f1', fontWeight: 'bold' }}
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="url(#strokeRevenue)"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  dot={{ fill: '#6366f1', strokeWidth: 2, r: 4, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#a855f7', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Live Order Stream */}
        <Card className="lg:col-span-1 border-border/60 shadow-md flex flex-col">
          <CardHeader className="flex-row items-center justify-between pb-3 bg-muted/10 border-b border-border/40">
            <CardTitle className="text-base flex items-center gap-2 font-black italic uppercase">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live Order Stream
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto flex flex-col gap-2 py-3 px-3">
            {recentOrders.length > 0 ? (
              recentOrders.map((order: any, index: number) => {
                const colors = [
                  { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', dot: 'bg-emerald-500', icon: 'bg-emerald-500/20 text-emerald-600', amount: 'text-emerald-600' },
                  { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', dot: 'bg-indigo-500', icon: 'bg-indigo-500/20 text-indigo-600', amount: 'text-indigo-600' },
                  { bg: 'bg-violet-500/10', border: 'border-violet-500/30', dot: 'bg-violet-500', icon: 'bg-violet-500/20 text-violet-600', amount: 'text-violet-600' },
                  { bg: 'bg-sky-500/10', border: 'border-sky-500/30', dot: 'bg-sky-500', icon: 'bg-sky-500/20 text-sky-600', amount: 'text-sky-600' },
                  { bg: 'bg-rose-500/10', border: 'border-rose-500/30', dot: 'bg-rose-500', icon: 'bg-rose-500/20 text-rose-600', amount: 'text-rose-600' },
                ]
                const c = colors[index % colors.length]
                return (
                  <div key={order.id} className={`p-3 rounded-xl border ${c.border} ${c.bg} hover:brightness-95 transition-all flex items-center justify-between group`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 ${c.icon} rounded-full transition-all duration-300`}>
                        <ShoppingCart className="size-3.5" />
                      </div>
                      <div>
                        <p className="font-bold text-xs line-clamp-1 leading-tight">{order.productName}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`size-1.5 rounded-full ${c.dot} animate-pulse`}></span>
                          <p className="text-[9px] text-muted-foreground uppercase font-black tracking-wider">{order.merchant?.name || 'Unclaimed'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-black text-xs ${c.amount}`}>{formatCurrency(order.totalAmount)}</p>
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">ACTIVE</p>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center h-full border border-dashed rounded-xl bg-muted/5">
                <p className="text-sm font-semibold mb-1 text-muted-foreground">No active orders</p>
              </div>
            )}
            <Link href="/admin/orders" className="w-full mt-auto pt-2">
              <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-foreground">
                View Order Master <ArrowRight className="size-3 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Merchant Fulfillment & Queue Matrix */}
        <Card className="border-border/60 shadow-md overflow-hidden flex flex-col">
          <CardHeader className="border-b border-border/40 bg-indigo-50/50 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="size-5 text-indigo-600" />
                  Merchant Fulfillment Hub
                </CardTitle>
                <CardDescription>Track claims and active targeted queues per merchant</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-auto">
            {merchantStats.length > 0 ? (
              <div className="divide-y border-t border-border/40">
                {merchantStats.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-black">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black text-sm tracking-tight">{m.name}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">{m.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center px-4 border-r border-border/60 last:border-none">
                        <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">Fulfillment</p>
                        <div className="flex items-center gap-1.5 justify-center">
                          <span className="size-1.5 rounded-full bg-emerald-500"></span>
                          <span className="font-black text-sm">{m.completedCount}</span>
                        </div>
                      </div>
                      <div className="text-center px-4">
                        <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">Targeted Queue</p>
                        <div className="flex items-center gap-1.5 justify-center">
                          <span className={`size-1.5 rounded-full ${m.pendingCount > 0 ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`}></span>
                          <span className="font-black text-sm">{m.pendingCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground italic">No merchant performance data available</div>
            )}
            <Link href="/admin/merchants" className="block p-4 bg-muted/20 border-t hover:bg-muted/40 transition-colors text-center text-xs font-bold text-indigo-600 uppercase tracking-widest">
              Review Full Merchant Directory
            </Link>
          </CardContent>
        </Card>

        {/* Recent Order Audit Table */}
        <Card className="border-border/60 shadow-md">
          <CardHeader className="flex-row items-center justify-between border-b border-border/40 bg-muted/20 pb-4 mb-4">
            <div>
              <CardTitle className="text-lg">Recent Order Audit</CardTitle>
              <CardDescription>Detailed tabular view of latest transactions</CardDescription>
            </div>
            <Link href="/admin/orders">
              <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground bg-background">
                Open Directory
                <ArrowRight className="size-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <RecentOrdersTable orders={recentOrders.slice(0, 5)} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
