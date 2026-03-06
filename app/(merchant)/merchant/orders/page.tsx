"use client"

import * as React from "react"
import { MOCK_ORDERS, ORDER_STATUS_CONFIG } from "@/lib/constants"
import { useRouter } from "next/navigation"
import type { OrderStatus, Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  EmptyState,
  formatCurrency,
  formatDate,
  truncateAddress,
} from "@/components/shared/data-table-toolbar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, Copy, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"

export default function MerchantOrdersPage() {
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const router = useRouter()

  // Filter for current merchant (Demo: M-001)
  const merchantOrders = React.useMemo(() => {
    return MOCK_ORDERS.filter((o) => o.merchantId === "M-001")
  }, [])

  const filteredOrders = React.useMemo(() => {
    return merchantOrders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.productName.toLowerCase().includes(search.toLowerCase())
      const matchesFilter =
        statusFilter === "all" || order.status === statusFilter
      return matchesSearch && matchesFilter
    })
  }, [search, statusFilter, merchantOrders])

  const filterOptions = Object.entries(ORDER_STATUS_CONFIG).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="View and track your orders" />

      <Card className="border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <DataTableToolbar
              searchPlaceholder="Search orders..."
              searchValue={search}
              onSearchChange={setSearch}
              filterOptions={filterOptions}
              filterValue={statusFilter}
              onFilterChange={setStatusFilter}
              filterLabel="Status"
            />

            {filteredOrders.length === 0 ? (
              <EmptyState
                title="No orders found"
                description="Orders from your store will appear here."
                icon={ShoppingCart}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Date</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-foreground">
                        {order.id}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        <div className="flex flex-col">
                          <span className="font-medium">{order.productName}</span>
                          <span className="text-xs text-muted-foreground">Qty: {order.quantity}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={order.status as OrderStatus}
                          type="order"
                        />
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {formatDate(order.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          onClick={() => router.push(`/merchant/orders/${order.id}`)}
                        >
                          <Eye className="size-4" />
                          <span className="sr-only">View details</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
