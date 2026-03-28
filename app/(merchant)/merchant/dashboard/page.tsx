"use client"

import * as React from "react"
import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { SupportPopup } from "@/components/merchant/support-popup"
import { PageHeader, formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, Loader2, TrendingUp, PackageSearch, Activity } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts"

export default function MerchantDashboardPage() {
  const [stats, setStats] = React.useState({
    totalOrders: 0,
    totalVolume: 0,
    totalProfit: 0,
    balance: 0,
  })
  const [merchantOrders, setMerchantOrders] = React.useState<any[]>([])
  const [availableOrders, setAvailableOrders] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, ordersRes, availableRes] = await Promise.all([
          fetch("/api/merchant/profile"),
          fetch("/api/merchant/orders"),
          fetch("/api/merchant/orders/available")
        ])
        if (profileRes.ok) {
          const profile = await profileRes.json()
          setStats({
            totalOrders: profile.totalOrders || 0,
            totalVolume: profile.totalVolume || 0,
            totalProfit: profile.totalProfit || 0,
            balance: profile.balance || 0,
          })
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

  // Calculate Chart Data (Order volume breakdown)
  const chartData = React.useMemo(() => {
    const statusCounts = {
      ACTIVE: 0,
      COMPLETED: 0,
      REJECTED: 0,
    }
    merchantOrders.forEach(o => {
      if (statusCounts[o.status as keyof typeof statusCounts] !== undefined) {
        statusCounts[o.status as keyof typeof statusCounts]++
      }
    })

    return [
      { name: 'Pending', count: statusCounts.ACTIVE, color: 'hsl(var(--warning))' },
      { name: 'Completed', count: statusCounts.COMPLETED, color: 'hsl(var(--success))' },
      { name: 'Rejected', count: statusCounts.REJECTED, color: 'hsl(var(--destructive))' },
    ]
  }, [merchantOrders])

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4 text-muted-foreground w-full">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="text-sm font-semibold animate-pulse tracking-widest uppercase">Syncing Wallet Nodes...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <SupportPopup />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <PageHeader
          title="Merchant Command Center"
          description="Track your performance, claim new orders, and monitor your wallet"
        />
        <div className="flex items-center gap-3">
          <Link href="/merchant/wallet">
            <Button variant="outline" className="gap-2 rounded-full border-primary/20 hover:bg-primary/5 transition-all">
              <TrendingUp className="size-4 text-primary" />
              View Wallet
            </Button>
          </Link>
          <Link href="/merchant/new-orders">
            <Button className="gap-2 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
              <PackageSearch className="size-4" />
              Find Orders
            </Button>
          </Link>
        </div>
      </div>

      {/* Premium Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Lifetime Orders"
          value={stats.totalOrders.toLocaleString()}
          change={0}
          icon="ShoppingCart"
        />
        <div className="bg-primary border border-primary/20 rounded-xl flex flex-col justify-center p-6 relative overflow-hidden group hover:shadow-md transition-all cursor-pointer text-primary-foreground sm:col-span-2 shadow-xl shadow-primary/20">
          <div className="absolute -right-4 -top-8 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
            <TrendingUp className="size-32" />
          </div>
          <p className="text-sm font-bold opacity-80 uppercase tracking-widest mb-1 z-10">Available Wallet Balance</p>
          <p className="text-4xl font-black z-10">{formatCurrency(stats.balance)}</p>
          <Link href="/merchant/wallet" className="absolute inset-0 z-20"></Link>
        </div>
        <StatCard
          title="Total Profit"
          value={formatCurrency(stats.totalProfit)}
          change={0}
          icon="TrendingUp"
        />
        <StatCard
          title="Total Investment"
          value={formatCurrency(stats.totalVolume)}
          change={0}
          icon="DollarSign"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Animated Available Orders Stream */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-border/60 shadow-md h-full flex flex-col overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none"></div>
            <CardHeader className="flex-row items-center justify-between pb-4 z-10 border-b border-border/40 bg-background/50 backdrop-blur-sm">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                Live Order Queue
              </CardTitle>
              <Link href="/merchant/new-orders">
                <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground h-8 px-2 hover:bg-emerald-500/10 hover:text-emerald-600 transition-colors">
                  Market <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4 z-10 bg-background/80 backdrop-blur-xl">
              {availableOrders.length > 0 ? (
                <div className="space-y-4">
                  {availableOrders.slice(0, 3).map((order) => (
                    <div key={order.id} className="p-4 rounded-xl border border-border/80 bg-background hover:bg-muted/40 transition-all shadow-sm group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 group-hover:w-1.5 transition-all"></div>
                      <div className="flex justify-between items-start mb-2 pl-2">
                        <h4 className="font-bold text-sm leading-tight max-w-[70%] text-foreground">{order.productName}</h4>
                        <span className="text-[10px] font-mono font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm shrink-0 text-right uppercase tracking-wider">#{order.id.slice(0, 6)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mb-3 text-xs pl-2">
                        <div>
                          <p className="text-muted-foreground mb-0.5">Quantity</p>
                          <p className="font-semibold">{order.quantity} units</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Investment</p>
                          <p className="font-semibold">{formatCurrency(order.totalAmount)}</p>
                        </div>
                        <div className="bg-success/10 rounded-md p-1.5 mt-1 border border-success/20">
                          <p className="text-[10px] uppercase font-bold text-success mb-0.5 opacity-80">Profit %</p>
                          <p className="font-black text-success">{order.profitPercentage}%</p>
                        </div>
                        <div className="bg-primary/5 rounded-md p-1.5 mt-1 border border-primary/10">
                          <p className="text-[10px] uppercase font-bold text-primary mb-0.5 opacity-80">Expected</p>
                          <p className="font-black text-primary">+{formatCurrency(order.expectedProfit)}</p>
                        </div>
                      </div>
                      <Link href={`/merchant/orders/${order.id}/pay`} className="block w-full pl-2">
                        <Button size="sm" className="w-full text-xs h-8 shadow-sm hover:shadow-md hover:bg-emerald-600 bg-emerald-500 text-white transition-all group-hover:gap-2">
                          Claim Order
                          <ArrowRight className="size-3.5 ml-1 transition-all" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {availableOrders.length > 3 && (
                    <div className="text-center pt-2">
                      <p className="text-xs text-muted-foreground font-semibold">
                        + {availableOrders.length - 3} more orders waiting...
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center h-[250px] border border-dashed rounded-xl mt-2 bg-muted/10">
                  <div className="p-4 bg-background shadow-sm rounded-full mb-3 border border-border/50">
                    <PackageSearch className="size-6 text-muted-foreground opacity-50" />
                  </div>
                  <p className="text-sm font-semibold mb-1">Queue Empty</p>
                  <p className="text-xs text-muted-foreground">Check back later for available drops.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Audit Tables & Charts Matrix */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Order Activity Heatmap */}
          <Card className="border-border/60 shadow-md">
            <CardHeader className="flex-row items-center justify-between pb-2 bg-muted/10 border-b border-border/40">
              <div>
                <CardTitle className="text-base">Order Status Matrix</CardTitle>
                <CardDescription>Visual breakdown of your processing funnel</CardDescription>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <Activity className="size-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="h-[200px] pt-6 flex items-center justify-center">
              {merchantOrders.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 20, left: 10, bottom: 0 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: 'hsl(var(--foreground))' }} />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => [value, 'Orders']}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-sm font-semibold">No active data to graph</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders Stream */}
          <Card className="border-border/60 shadow-md flex-1">
            <CardHeader className="flex-row items-center justify-between bg-muted/10 border-b border-border/40">
              <CardTitle className="text-base">Your Active Inventory</CardTitle>
              <Link href="/merchant/orders">
                <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground bg-background">
                  View full ledger
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <RecentOrdersTable orders={merchantOrders.slice(0, 5)} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
