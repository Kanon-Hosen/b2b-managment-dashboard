"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ORDER_STATUS_CONFIG } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  formatCurrency,
  formatDate,
} from "@/components/shared/data-table-toolbar"
import { PaginationControls } from "@/components/shared/pagination-controls"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  Plus,
  Copy,
  TrendingUp,
  Trash2,
  User,
  Package,
  CreditCard,
  Clock,
  ListFilter,
  Eye,
  MoreHorizontal,
  PackageCheck,
  CheckCircle,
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
  const [orders, setOrders] = React.useState<Order[]>([])
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [totalPages, setTotalPages] = React.useState(1)
  const [totalOrders, setTotalOrders] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
  const [editingOrder, setEditingOrder] = React.useState<Order | null>(null)
  const router = useRouter()
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState("all")

  const today = new Date().toISOString().split("T")[0]

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const fetchOrders = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search: debouncedSearch,
        status: statusFilter,
        tab: activeTab
      })
      const res = await fetch(`/api/admin/orders?${query}`)
      if (res.ok) {
        const data = await res.json()
        setOrders(data.data || [])
        setTotalPages(data.meta?.totalPages || 1)
        setTotalOrders(data.meta?.total || 0)
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    } finally {
      setIsLoading(false)
    }
  }, [page, debouncedSearch, statusFilter, activeTab])

  React.useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  // Re-fetch when dialogs close
  React.useEffect(() => {
    if (!isCreateOpen && !editingOrder) {
      fetchOrders()
    }
  }, [isCreateOpen, editingOrder, fetchOrders])

  const handleStatusChange = (val: string) => {
    setStatusFilter(val)
    setPage(1)
  }

  const handleTabChange = (val: string) => {
    setActiveTab(val)
    setPage(1)
  }

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === id ? { ...o, status: newStatus as OrderStatus, updatedAt: new Date().toISOString() } : o
          )
        )
        // Update selectedOrder if it's the one being modified
        if (selectedOrder?.id === id) {
          setSelectedOrder(prev => prev ? { ...prev, status: newStatus as OrderStatus, updatedAt: new Date().toISOString() } : null)
        }
        toast.success(`Order status updated to ${newStatus}`)
      } else {
        throw new Error("Failed to update status")
      }
    } catch (error) {
      toast.error("Failed to update status")
    }
  }

  const deleteOrder = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id))
        if (selectedOrder?.id === id) setSelectedOrder(null)
        toast.success(`Order deleted successfully`)
      } else {
        throw new Error("Failed to delete order")
      }
    } catch (error) {
      toast.error("Failed to delete order")
    }
  }

  const renderMerchantName = (order: Order) => {
    const merchant = (order as any).merchant
    // If the order has actually been claimed / assigned:
    if (merchant) {
      return (
        <div className="flex flex-col">
          <span className="font-medium text-sm text-foreground">{merchant.name}</span>
          <span className="text-[10px] text-muted-foreground lowercase truncate max-w-[150px]">
            {merchant.email}
          </span>
        </div>
      )
      // If it has not been claimed, but is restricted to specific merchants:
    } else if (order.allowedMerchants && order.allowedMerchants.length > 0) {
      return (
        <Badge variant="outline" className="text-[10px] h-4 px-1 bg-amber-500/10 text-amber-500 border-amber-500/20">
          Targeted ({order.allowedMerchants.length})
        </Badge>
      )
    }
    // Otherwise it is truly global
    return (
      <Badge variant="outline" className="text-[10px] h-4 px-1 bg-primary/5 text-primary border-primary/20">
        Global / Unassigned
      </Badge>
    )
  }

  const filterOptions = Object.entries(ORDER_STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: (config as any).label,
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
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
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
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:inline-block">
                Showing {orders.length} of {totalOrders} orders
              </span>
            </div>
          </div>

          <CardContent className="pt-6">
            <div className="space-y-4">
              <DataTableToolbar
                searchPlaceholder="Order ID, merchant name/email, or product..."
                searchValue={search}
                onSearchChange={setSearch}
                filterValue={statusFilter}
                onFilterChange={handleStatusChange}
                filterOptions={filterOptions}
              />

              <div className="sm:hidden flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 p-2 rounded-lg">
                <span className="animate-pulse">👉</span>
                <span>Swipe table horizontally to see more details</span>
              </div>

              <div className="rounded-xl border border-border/60 overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-transparent border-border/60">
                      <TableHead className="font-bold text-foreground h-11">Order ID</TableHead>
                      <TableHead className="font-bold text-foreground h-11">Merchant</TableHead>
                      <TableHead className="font-bold text-foreground h-11">Product</TableHead>
                      <TableHead className="font-bold text-foreground h-11 text-right">Total</TableHead>
                      <TableHead className="font-bold text-foreground h-11 text-center">Status</TableHead>
                      <TableHead className="font-bold text-foreground h-11 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          Loading orders...
                        </TableCell>
                      </TableRow>
                    ) : orders.length > 0 ? (
                      orders.map((order) => (
                        <TableRow key={order.id} className="hover:bg-muted/20 border-border/60 transition-colors">
                          <TableCell className="font-medium align-middle">
                            <span className="text-[10px] text-muted-foreground block leading-none mb-1 uppercase tracking-tighter">
                              {formatDate(order.createdAt)}
                            </span>
                            <span className="font-mono text-xs">{order.id.slice(0, 8)}...</span>
                          </TableCell>
                          <TableCell className="align-middle">
                            {renderMerchantName(order)}
                          </TableCell>
                          <TableCell className="align-middle max-w-[200px] sm:max-w-[300px] lg:max-w-[400px]">
                            <p className="font-medium text-sm leading-tight truncate" title={order.productName}>{order.productName}</p>
                            <p className="text-[10px] text-muted-foreground mt-1 lowercase">Qty: {order.quantity}</p>
                          </TableCell>
                          <TableCell className="text-right align-middle font-bold text-xs">
                            {formatCurrency(order.totalAmount)}
                          </TableCell>
                          <TableCell className="text-center align-middle space-y-2">
                            <StatusBadge status={order.status as OrderStatus} type="order" />
                            {((order as any).paymentMethod || (order as any).txId) && (
                              <div className="flex justify-center">
                                <Badge variant="outline" className="text-[10px] h-5 px-1.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-medium">
                                  Paid via {(order as any).paymentMethod || 'Crypto'}
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-right align-middle">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-primary/10 hover:text-primary transition-colors">
                                  <MoreHorizontal className="size-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48 overflow-hidden rounded-xl border-border/60">
                                <DropdownMenuItem onClick={() => setSelectedOrder(order)} className="flex items-center gap-2 cursor-pointer">
                                  <Eye className="size-4 text-muted-foreground" /> View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { setSelectedOrder(order) }} className="flex items-center gap-2 cursor-pointer">
                                  <TrendingUp className="size-4 text-muted-foreground" /> Update Status
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => setEditingOrder(order)} className="flex items-center gap-2 cursor-pointer">
                                  <Plus className="size-4 text-muted-foreground" /> Edit Order
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setDeleteTarget(order.id)}
                                  className="flex items-center gap-2 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
                                >
                                  <Trash2 className="size-4" /> Delete Order
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-[300px] text-center p-0">
                          <div className="flex flex-col items-center justify-center p-8 bg-muted/5">
                            <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                              <Package className="size-8 text-muted-foreground opacity-20" />
                            </div>
                            <h3 className="font-bold text-lg mb-1">No orders found</h3>
                            <p className="text-sm text-muted-foreground max-w-[300px]">
                              We couldn't find any orders matching your current filters.
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {!isLoading && totalPages > 1 && (
                <PaginationControls
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              )}
            </div>
          </CardContent>
        </Tabs>
      </Card>

      {/* ── Order Details Dialog ────────────────────────────── */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
          {selectedOrder && (
            <div className="flex flex-col max-h-[90vh]">
              <div className="bg-primary/5 p-6 border-b border-primary/10">
                <DialogHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-black uppercase tracking-widest px-2 py-0.5">
                      Order Details
                    </Badge>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                      <Clock className="size-3" /> {formatDate(selectedOrder.createdAt)}
                    </div>
                  </div>
                  <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                    {selectedOrder.productName}
                    <span className="text-muted-foreground font-mono text-sm font-normal">#{selectedOrder.id.slice(0, 8)}</span>
                  </DialogTitle>
                </DialogHeader>
              </div>

              <div className="p-6 space-y-6 overflow-y-auto">
                <Card className="border-primary/10 bg-primary/[0.02] shadow-none overflow-hidden">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                          <TrendingUp className="size-4" />
                        </div>
                        <p className="text-sm font-semibold">Order Status</p>
                      </div>
                      <StatusBadge status={selectedOrder.status as OrderStatus} type="order" />
                    </div>

                    <Select
                      value={selectedOrder.status}
                      onValueChange={(value) => updateStatus(selectedOrder.id, value)}
                    >
                      <SelectTrigger className="w-full h-11 border-primary/20 focus:ring-primary/20 hover:bg-muted/50 transition-colors">
                        <SelectValue placeholder="Update status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>

                {((selectedOrder as any).txId || (selectedOrder as any).paymentMethod) && (
                  <Card className="border-emerald-500/20 bg-emerald-500/[0.02] shadow-sm overflow-hidden shadow-emerald-500/5">
                    <div className="bg-emerald-500/10 border-b border-emerald-500/10 px-4 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle className="size-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Payment Submitted</span>
                      </div>
                    </div>
                    <CardContent className="p-4 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {(selectedOrder as any).paymentMethod && (
                          <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mb-1">Method</p>
                            <Badge variant="secondary" className="font-mono text-xs">{(selectedOrder as any).paymentMethod}</Badge>
                          </div>
                        )}
                        {(selectedOrder as any).txId && (
                          <div className="sm:col-span-2">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mb-1">Transaction ID</p>
                            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2 overflow-hidden">
                              <code className="font-mono text-xs text-foreground flex-1 truncate">
                                {(selectedOrder as any).txId}
                              </code>
                              <Button
                                variant="ghost" size="icon" className="size-6 shrink-0 hover:bg-emerald-500/20 hover:text-emerald-600 transition-colors"
                                onClick={() => {
                                  navigator.clipboard.writeText((selectedOrder as any).txId!)
                                  toast.success("TxID copied to clipboard")
                                }}
                              >
                                <Copy className="size-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                        {(selectedOrder as any).adminPaymentDetails && (
                          <div className="sm:col-span-2">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mb-1">Sent To / Additional Info</p>
                            <div className="p-2.5 rounded-lg border border-border/40 bg-muted/20 text-sm font-medium whitespace-pre-wrap">
                              {(selectedOrder as any).adminPaymentDetails}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="space-y-3 p-4 rounded-xl border border-border/60 bg-muted/20">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="size-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Merchant</span>
                    </div>
                    <div>
                      {renderMerchantName(selectedOrder)}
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


              </div>

              <div className="p-6 bg-muted/30 border-t border-border/60 flex justify-between items-center">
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
                    onClick={() => {
                      const orderToEdit = selectedOrder
                      setSelectedOrder(null)
                      setEditingOrder(orderToEdit)
                    }}
                  >
                    Edit Details
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Create Order Dialog ────────────────────────────── */}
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
              This action cannot be undone. This will permanently delete the order record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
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
