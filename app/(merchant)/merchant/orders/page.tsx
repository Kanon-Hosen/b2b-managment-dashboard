"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ORDER_STATUS_CONFIG } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  formatCurrency,
  formatDate,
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
import { ShoppingCart, Eye, Clock, TrendingUp, Package, ArrowRight, RefreshCw, Wallet, CheckCircle2, CheckCircle, Ban, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { toast } from "sonner"

export default function MerchantOrdersPage() {
  const [myOrders, setMyOrders] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const router = useRouter()

  const fetchMyOrders = async () => {
    try {
      const res = await fetch("/api/merchant/orders")
      if (res.ok) {
        const data = await res.json()
        setMyOrders(data)
      }
    } catch (error) {
      console.error("Failed to fetch my orders:", error)
    }
  }

  React.useEffect(() => {
    const init = async () => {
      setLoading(true)
      await fetchMyOrders()
      setLoading(false)
    }
    init()
  }, [])

  const filteredMyOrders = React.useMemo(() => {
    return (myOrders || []).filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.productName.toLowerCase().includes(search.toLowerCase())
      const matchesFilter =
        statusFilter === "all" || order.status === statusFilter
      return matchesSearch && matchesFilter
    })
  }, [myOrders, search, statusFilter])

  const filterOptions = Object.entries(ORDER_STATUS_CONFIG).map(
    ([value, config]) => ({
      value,
      label: (config as any).label,
    })
  )

  return (
    <div className="space-y-6 pb-20">
      <PageHeader title="My Orders" description="Track the status and history of your claimed orders" />

      <Card className="border-border/60 shadow-sm overflow-hidden rounded-2xl">
        <CardContent className="p-0">
          <div className="p-4 border-b border-border/40 bg-muted/30">
            <DataTableToolbar
              searchPlaceholder="Search my orders..."
              searchValue={search}
              onSearchChange={setSearch}
              filterOptions={filterOptions}
              filterValue={statusFilter}
              onFilterChange={setStatusFilter}
              filterLabel="Status"
            />
          </div>

          <div className="md:hidden flex items-center gap-2 text-[10px] text-muted-foreground bg-primary/5 p-2 px-4 shadow-inner border-b border-border/40">
            <span className="animate-pulse">👉</span>
            <span>Swipe table horizontally to review payment details</span>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow className="hover:bg-transparent border-border/40">
                  <TableHead className="font-bold text-foreground text-xs h-12">Order ID</TableHead>
                  <TableHead className="font-bold text-foreground text-xs h-12">Product & Qty</TableHead>
                  <TableHead className="font-bold text-foreground text-xs h-12">Payment Info</TableHead>
                  <TableHead className="font-bold text-foreground text-xs h-12 text-right">Profit</TableHead>
                  <TableHead className="font-bold text-foreground text-xs h-12 text-center">Status</TableHead>
                  <TableHead className="font-bold text-foreground text-xs h-12 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMyOrders.length > 0 ? (
                  filteredMyOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/20 border-border/40 transition-colors">
                      <TableCell className="align-middle">
                        <span className="font-mono text-[11px] font-bold text-muted-foreground">#{order.id.slice(0, 8)}</span>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground opacity-70">
                          <Clock className="size-3" /> {formatDate(order.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm tracking-tight">{order.productName}</span>
                          <Badge variant="secondary" className="w-fit h-4 text-[9px] px-1 bg-muted font-medium mt-1">
                            Qty: {order.quantity}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-xs">
                            {order.paymentMethod ? order.paymentMethod.replace("_", " ") : "—"}
                          </span>
                          {order.txId ? (
                            <span className="font-mono text-[9px] text-muted-foreground truncate max-w-[120px]" title={order.txId}>
                              TRX: {order.txId}
                            </span>
                          ) : (
                            <span className="text-[9px] text-muted-foreground italic">No TRX ID</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right align-middle">
                        <div className="flex flex-col items-end">
                          <span className="font-black text-xs text-primary">
                            +{formatCurrency(order.expectedProfit)}
                          </span>
                          <span className="text-[9px] text-muted-foreground font-medium">
                            Cost: {formatCurrency(order.totalAmount)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center align-middle">
                        <StatusBadge
                          status={order.status as OrderStatus}
                          type="order"
                        />
                      </TableCell>
                      <TableCell className="text-right align-middle">
                        <div className="flex items-center justify-end gap-2">
                          {order.status === "INACTIVE" && !order.merchantId && (
                            <Link href={`/merchant/orders/${order.id}/pay`}>
                              <Button variant="default" size="sm" className="w-full sm:w-auto mt-2 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                                Pay Now
                              </Button>
                            </Link>
                          )}
                          {order.status === "ACTIVE" && (
                            <Button variant="outline" size="sm" className="w-full sm:w-auto mt-2 text-success border-success/30 bg-success/10" disabled>
                              Processing
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 rounded-full hover:bg-primary/10 hover:text-primary"
                            onClick={() => router.push(`/merchant/orders/${order.id}`)}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center p-0">
                      <p className="text-muted-foreground text-sm">No orders found.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
