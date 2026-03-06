"use client"

import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { PageHeader } from "@/components/shared/data-table-toolbar"
import { MOCK_MERCHANT_STATS, MOCK_ORDERS } from "@/lib/constants"
import { formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function MerchantDashboardPage() {
  const stats = MOCK_MERCHANT_STATS

  // Simulate merchant-specific orders
  const merchantOrders = MOCK_ORDERS.filter(
    (o) => o.merchantId === "M-001"
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your store performance"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          change={stats.ordersChange}
          icon="ShoppingCart"
        />
        <StatCard
          title="Completed Orders"
          value={(merchantOrders.filter(o => o.status === 'COMPLETED').length).toLocaleString()}
          change={2.5}
          icon="CheckCircle2"
        />
        <StatCard
          title="Pending Orders"
          value={(merchantOrders.filter(o => o.status !== 'COMPLETED' && o.status !== 'REJECTED_FAILED').length).toLocaleString()}
          change={-1.2}
          icon="Clock"
        />
        <StatCard
          title="Wallet Balance"
          value={formatCurrency(12340)}
          change={4.2}
          icon="Wallet"
        />
        <StatCard
          title="Total Profit"
          value={formatCurrency(stats.totalRevenue)}
          change={stats.revenueChange}
          icon="TrendingUp"
        />
      </div>

      {/* Recent Orders */}
      <Card className="border-border/60">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Your Recent Orders</CardTitle>
          <Link href="/merchant/orders">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              View all
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <RecentOrdersTable orders={merchantOrders.slice(0, 5)} />
        </CardContent>
      </Card>
    </div>
  )
}
