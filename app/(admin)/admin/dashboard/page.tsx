"use client"

import { StatCard } from "@/components/shared/stat-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { PageHeader } from "@/components/shared/data-table-toolbar"
import { MOCK_ADMIN_STATS, MOCK_ORDERS } from "@/lib/constants"
import { formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function AdminDashboardPage() {
  const stats = MOCK_ADMIN_STATS

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your payment system performance"
      />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Received"
          value={formatCurrency(stats.totalRevenue)}
          change={stats.revenueChange}
          icon="DollarSign"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          change={stats.ordersChange}
          icon="ShoppingCart"
        />
        <StatCard
          title="Active Merchants"
          value={stats.activeMerchants.toString()}
          change={stats.merchantsChange}
          icon="Store"
        />
        <StatCard
          title="Pending Withdrawals"
          value={stats.pendingWithdrawals.toString()}
          change={stats.withdrawalsChange}
          icon="ArrowDownToLine"
        />
      </div>

      {/* Recent Orders */}
      <Card className="border-border/60">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Orders</CardTitle>
          <Link href="/admin/orders">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              View all
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <RecentOrdersTable orders={MOCK_ORDERS.slice(0, 5)} />
        </CardContent>
      </Card>
    </div>
  )
}
