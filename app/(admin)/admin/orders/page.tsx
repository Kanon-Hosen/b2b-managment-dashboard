"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { MOCK_ORDERS, ORDER_STATUS_CONFIG, MOCK_ADMIN_SETTINGS } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  EmptyState,
  formatCurrency,
  formatDate,
} from "@/components/shared/data-table-toolbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  ShoppingCart,
  Plus,
  Copy,
  CheckCircle,
  PackageCheck,
  Eye,
  MoreHorizontal,
  TrendingUp,
  Trash2,
  Play,
  User,
  Package,
  CreditCard,
  Calendar as CalendarIcon,
  LayoutGrid,
  ListFilter,
  Clock,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { OrderCreationForm } from "@/components/admin/order-creation-form"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export default function AdminOrdersPage() {
  const [orders, setOrders] = React.useState<Order[]>(MOCK_ORDERS)
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
  const [editingOrder, setEditingOrder] = React.useState<Order | null>(null)
  const router = useRouter()
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState("all")

  const today = new Date().toISOString().split("T")[0]

  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      const merchantNameStr = Array.isArray(order.merchantName)
        ? order.merchantName.join(", ")
        : order.merchantName
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        merchantNameStr.toLowerCase().includes(search.toLowerCase()) ||
        order.productName.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = statusFilter === "all" || order.status === statusFilter

      const isToday = order.createdAt.startsWith(today)
      const matchesTab = activeTab === "all" || (activeTab === "today" && isToday)

      return matchesSearch && matchesFilter && matchesTab
    })
  }, [orders, search, statusFilter, activeTab, today])

  const updateStatus = (id: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o
      )
    )
    // Also update selectedOrder if it's the same one
    setSelectedOrder((prev) =>
      prev?.id === id ? { ...prev, status: newStatus, updatedAt: new Date().toISOString() } : prev
    )
  }

  const deleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id))
    if (selectedOrder?.id === id) setSelectedOrder(null)
    toast.success(`Order ${id} deleted successfully`)
  }

  const renderMerchantName = (order: Order) => {
    if (Array.isArray(order.merchantName)) {
      if (order.merchantName.length > 1) {
        return (
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[10px] h-4 px-1 bg-primary/5 text-primary border-primary/20">
              {order.merchantName.length} Merchants
            </Badge>
            <span className="truncate max-w-[120px]">{order.merchantName[0]}...</span>
          </div>
        )
      }
      return order.merchantName[0]
    }
    return order.merchantName
  }

  const filterOptions = Object.entries(ORDER_STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="Monitor and manage all orders">
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="size-4" />
          Create Order
        </Button>
      </PageHeader>

      <Card className="border-border/60 shadow-sm overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between border-b px-6 py-2 bg-muted/30">
            <TabsList className="bg-transparent gap-4 h-10 p-0">
              <TabsTrigger
                value="all"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2"
              >
                All Orders
              </TabsTrigger>
              <TabsTrigger
                value="today"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                Today
                <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px] bg-primary/10 text-primary border-primary/20">
                  {orders.filter(o => o.createdAt.startsWith(today)).length}
                </Badge>
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:inline-block">
                Showing {filteredOrders.length} {activeTab === "today" ? "of today's" : ""} orders
              </span>
            </div>
          </div>

          <CardContent className="pt-6">
            <div className="space-y-4">
              <DataTableToolbar
                searchPlaceholder="Search by order ID, merchant, or product..."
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
                  description="Try adjusting your search or filter criteria."
                  icon={ShoppingCart}
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Merchant</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Profit</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell">Date</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id} className="cursor-pointer hover:bg-muted/40" onClick={() => router.push(`/admin/orders/${order.id}`)}>
                        <TableCell className="font-medium text-foreground">{order.id}</TableCell>
                        <TableCell>{renderMerchantName(order)}</TableCell>
                        <TableCell className="max-w-[160px]">
                          <div className="flex flex-col">
                            <span className="font-medium truncate">{order.productName}</span>
                            <span className="text-xs text-muted-foreground">Qty: {order.quantity}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{formatCurrency(order.totalAmount)}</TableCell>
                        <TableCell>
                          <span className="text-xs text-primary font-semibold">
                            +{formatCurrency(order.expectedProfit)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={order.status as OrderStatus} type="order" />
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground lg:table-cell">
                          {formatDate(order.createdAt)}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => router.push(`/admin/orders/${order.id}`)}>
                                <Eye className="mr-2 size-4" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setEditingOrder(order)}>
                                Edit Order
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-primary"
                                onClick={() => {
                                  updateStatus(order.id, "processing")
                                  toast.info(`Order ${order.id} is now in progress`)
                                }}
                              >
                                <Play className="mr-2 size-4" /> Set to Processing
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-emerald-600"
                                onClick={() => {
                                  updateStatus(order.id, "completed")
                                  toast.success(`Order ${order.id} marked as completed`)
                                }}
                              >
                                <PackageCheck className="mr-2 size-4" /> Set to Completed
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive font-medium"
                                onClick={() => setDeleteTarget(order.id)}
                              >
                                <Trash2 className="mr-2 size-4" /> Delete Order
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Tabs>
      </Card>

      {/* ── Order Detail Dialog ──────────────────────────────── */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedOrder?.id}
              {selectedOrder && (
                <StatusBadge status={selectedOrder.status as OrderStatus} type="order" />
              )}
            </DialogTitle>
            {selectedOrder && (
              <DialogDescription className="text-sm font-medium text-primary">
                Created on {formatDate(selectedOrder.createdAt)}
              </DialogDescription>
            )}
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6 pt-4">
              {/* Status Management - Premium Card */}
              <Card className="bg-primary/[0.02] border-primary/10 overflow-hidden shadow-none">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                        <TrendingUp className="size-4" />
                      </div>
                      <p className="text-sm font-semibold">Change Order Status</p>
                    </div>
                    <StatusBadge status={selectedOrder.status as OrderStatus} type="order" />
                  </div>

                  <Select
                    value={selectedOrder.status}
                    onValueChange={(value) => {
                      updateStatus(selectedOrder.id, value as OrderStatus)
                      toast.success(`Status updated to ${ORDER_STATUS_CONFIG[value as keyof typeof ORDER_STATUS_CONFIG].label}`)
                    }}
                  >
                    <SelectTrigger className="w-full h-11 border-primary/20 focus:ring-primary/20 hover:bg-muted/50 transition-colors">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="waiting_for_payment">Waiting for Payment</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="size-3" /> Last updated: {formatDate(selectedOrder.updatedAt)}
                  </p>
                </CardContent>
              </Card>

              {/* Merchant & Product Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section className="space-y-3 p-4 rounded-xl border border-border/60 bg-muted/20">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="size-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Merchants</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.isArray(selectedOrder.merchantName) ? (
                      selectedOrder.merchantName.map((name, i) => (
                        <Badge key={i} variant="secondary" className="bg-background border-border/60 text-foreground font-medium text-[11px] px-2">
                          {name}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="secondary" className="bg-background border-border/60 text-foreground font-medium text-[11px] px-2">
                        {selectedOrder.merchantName}
                      </Badge>
                    )}
                  </div>
                </section>

                <section className="space-y-3 p-4 rounded-xl border border-border/60 bg-muted/20">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Package className="size-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Product Info</span>
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{selectedOrder.productName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Quantity: {selectedOrder.quantity} units</p>
                  </div>
                </section>
              </div>

              {/* Financial Breakdown - Grid */}
              <section className="space-y-3 p-4 rounded-xl border border-primary/10 bg-primary/[0.01]">
                <div className="flex items-center gap-2 text-primary/80">
                  <CreditCard className="size-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Financial Overview</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div className="p-3 rounded-lg bg-background border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Unit Price</p>
                    <p className="text-sm font-bold mt-0.5">{formatCurrency(selectedOrder.unitPrice)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-background border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Total Amount</p>
                    <p className="text-sm font-bold mt-0.5">{formatCurrency(selectedOrder.totalAmount)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-background border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Profit Share</p>
                    <p className="text-sm font-bold mt-0.5 text-primary">{selectedOrder.profitPercentage}%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-primary text-primary-foreground p-3.5 shadow-lg shadow-primary/10">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="size-5" />
                    <div>
                      <p className="text-[10px] opacity-80 uppercase font-bold leading-none">Net Expected Profit</p>
                      <p className="text-lg font-black tracking-tight mt-1">{formatCurrency(selectedOrder.expectedProfit)}</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* TxID & Footer Actions */}
              {selectedOrder.txId && (
                <section className="space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground px-1">
                    <ListFilter className="size-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Transaction ID</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 p-3 overflow-hidden">
                    <code className="font-mono text-xs text-foreground flex-1 truncate">
                      {selectedOrder.txId}
                    </code>
                    <Button
                      variant="ghost" size="icon" className="size-8 shrink-0 hover:bg-primary/10 hover:text-primary transition-colors"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedOrder.txId!)
                        toast.success("TxID copied to clipboard")
                      }}
                    >
                      <Copy className="size-4" />
                    </Button>
                  </div>
                </section>
              )}

              <Separator className="opacity-50" />

              <div className="flex justify-between items-center pb-2 px-1">
                <Button
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive h-10 px-4 transition-all"
                  onClick={() => setDeleteTarget(selectedOrder.id)}
                >
                  <Trash2 className="size-4 mr-2" />
                  <span className="font-semibold text-sm">Delete Order</span>
                </Button>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="h-10 px-5 font-medium border-border/80"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="default"
                    className="h-10 px-5 font-bold shadow-md shadow-primary/5 hover:translate-y-[-1px] transition-all"
                    onClick={() => { setEditingOrder(selectedOrder); setSelectedOrder(null) }}
                  >
                    Edit Order Details
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Create Order Dialog ──────────────────────────────── */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
            <DialogDescription>
              Select a merchant and fill in the order details. Total and expected profit are calculated automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <OrderCreationForm onSuccess={() => setIsCreateOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Edit Order Dialog ────────────────────────────────── */}
      <Dialog open={!!editingOrder} onOpenChange={(open) => !open && setEditingOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Order — {editingOrder?.id}</DialogTitle>
            <DialogDescription>Modify the order details below.</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            {editingOrder && (
              <OrderCreationForm
                initialData={editingOrder}
                onSuccess={() => setEditingOrder(null)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation ─────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete order{" "}
              <span className="font-semibold text-foreground">{deleteTarget}</span> and remove the data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteOrder(deleteTarget)
                  setDeleteTarget(null)
                }
              }}
            >
              Delete Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
