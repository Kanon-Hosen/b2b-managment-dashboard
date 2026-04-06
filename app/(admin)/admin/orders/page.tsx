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
import { Label } from "@/components/ui/label"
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
  X,
  ArrowUpRight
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
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2rem] bg-background">
          {selectedOrder && (
            <div className="flex flex-col max-h-[95vh]">
              {/* Header with status ribbon */}
              <div className="relative overflow-hidden pt-8 pb-6 px-8 border-b border-border/40">
                <div className={`absolute top-0 left-0 w-full h-1.5 ${
                  selectedOrder.status === 'COMPLETED' ? 'bg-emerald-500' : 
                  selectedOrder.status === 'ACTIVE' ? 'bg-blue-500' : 'bg-slate-500'
                }`} />
                
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="outline" className={`${
                    selectedOrder.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 
                    selectedOrder.status === 'ACTIVE' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' : 'bg-slate-500/10 text-slate-600 border-slate-500/20'
                  } text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full italic`}>
                    {selectedOrder.status === 'COMPLETED' ? 'Processed' : selectedOrder.status} Order
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(null)} className="size-8 rounded-full hover:bg-muted font-bold">
                    <X className="size-4" />
                  </Button>
                </div>
                
                <h2 className="text-3xl font-black tracking-tight text-foreground leading-[1.1] mb-2 sm:max-w-[90%]">
                  {selectedOrder.productName}
                </h2>
                <div className="flex items-center gap-3 text-xs text-muted-foreground font-bold italic">
                  <span className="flex items-center gap-1.5">
                    <Package className="size-3.5" /> ID: {selectedOrder.id.slice(0, 10).toUpperCase()}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-border" />
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5" /> {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
                {/* 1. Status Controls (Actionable) */}
                <div className="flex flex-col sm:flex-row items-center gap-4 p-5 rounded-3xl bg-muted/30 border border-border/40">
                  <div className="flex-1 space-y-1">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground italic flex items-center gap-2">
                       <TrendingUp className="size-3.5 text-primary" /> Lifecycle Stage
                    </h3>
                  </div>
                  <Select
                    value={selectedOrder.status}
                    onValueChange={(value) => updateStatus(selectedOrder.id, value)}
                  >
                    <SelectTrigger className="w-full sm:w-[180px] h-10 rounded-xl font-bold bg-background shadow-sm border-border/60">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/60">
                      <SelectItem value="ACTIVE" className="font-bold">Active</SelectItem>
                      <SelectItem value="INACTIVE" className="font-bold">Inactive</SelectItem>
                      <SelectItem value="COMPLETED" className="font-bold">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 2. SUBMITTED ORDER DATA (Match's Screenshot - Green Theme) */}
                {((selectedOrder as any).txId || (selectedOrder as any).paymentMethod) && (
                  <div className="rounded-[2.5rem] bg-emerald-50/50 dark:bg-emerald-950/10 border-2 border-emerald-500/20 overflow-hidden shadow-lg shadow-emerald-500/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-emerald-500/10 px-8 py-3.5 border-b-2 border-emerald-500/20 flex items-center gap-2">
                       <div className="size-5 rounded-full bg-emerald-500 flex items-center justify-center text-white italic text-[10px] font-black">✔</div>
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400 italic">Submitted Order Data</span>
                    </div>
                    
                    <div className="p-8 space-y-8">
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          {/* Method */}
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase text-emerald-800/40 tracking-widest italic ml-1">Method</Label>
                            <div className="h-12 bg-white dark:bg-slate-900 border-2 border-emerald-500/10 rounded-2xl flex items-center px-5 text-sm font-black text-slate-800 dark:text-slate-200">
                               {(selectedOrder as any).paymentMethod || 'manual'}
                            </div>
                          </div>

                          {/* Transaction ID */}
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase text-emerald-800/40 tracking-widest italic ml-1">Transaction ID</Label>
                            <div className="h-12 bg-slate-900 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-between px-5">
                               <p className="font-mono text-xs text-white truncate pr-4">{(selectedOrder as any).txId || 'N/A'}</p>
                               <Button variant="ghost" size="icon" className="size-8 text-emerald-500 hover:bg-emerald-500/20 rounded-full" onClick={() => {
                                  if ((selectedOrder as any).txId) navigator.clipboard.writeText((selectedOrder as any).txId);
                                  toast.success("TXID Captured");
                               }}>
                                  <Copy className="size-3.5" />
                               </Button>
                            </div>
                          </div>
                       </div>

                       {/* Additional Info */}
                       {(selectedOrder as any).adminPaymentDetails && (
                         <div className="space-y-3">
                           <Label className="text-[10px] font-black uppercase text-emerald-800/40 tracking-widest italic ml-1">Sent To / Additional Info</Label>
                           <div className="bg-white/80 dark:bg-slate-900/80 border-2 border-emerald-500/10 rounded-3xl p-6 text-sm font-bold text-slate-700 dark:text-slate-300 italic min-h-[80px] whitespace-pre-wrap leading-relaxed">
                              {(selectedOrder as any).adminPaymentDetails}
                           </div>
                         </div>
                       )}
                    </div>
                  </div>
                )}

                {/* 3. Merchant & Logistic Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-4">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic flex items-center gap-2 px-1">
                        <User className="size-3.5 text-primary" /> Merchant Entity
                     </h3>
                     <div className="flex items-center gap-4">
                        <div className="size-14 rounded-2xl bg-indigo-500/10 border-2 border-indigo-500/20 flex items-center justify-center font-black text-indigo-600 italic text-lg">
                           {((selectedOrder as any).merchant?.name || "G")[0]}
                        </div>
                        <div className="min-w-0">
                           <p className="font-black text-lg text-slate-900 dark:text-slate-100 truncate">
                              {(selectedOrder as any).merchant?.name || "Global / Unassigned"}
                           </p>
                           <p className="text-xs text-muted-foreground font-bold italic truncate">
                              {(selectedOrder as any).merchant?.email || "Open for all merchants"}
                           </p>
                        </div>
                     </div>
                  </div>

                  <div className="p-6 rounded-[2rem] bg-indigo-50/30 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/50 space-y-4">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic flex items-center gap-2 px-1">
                        <Package className="size-3.5 text-indigo-600" /> Fulfillment
                     </h3>
                     <div className="flex items-center justify-between">
                        <div>
                           <p className="text-xl font-black text-indigo-950 dark:text-indigo-200">{selectedOrder.quantity}</p>
                           <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600/60 italic">Units Ordered</p>
                        </div>
                        <div className="h-10 w-px bg-indigo-500/20" />
                        <div className="text-right">
                           <p className="text-xl font-black text-indigo-950 dark:text-indigo-200">{selectedOrder.profitPercentage}%</p>
                           <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600/60 italic">Profit Share</p>
                        </div>
                     </div>
                  </div>
                </div>

                {/* 4. Financial Dashboard (Bento Grid) */}
                <section className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic px-2 flex items-center gap-2">
                    <CreditCard className="size-3.5 text-primary" /> Revenue Dashboard
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Unit Price", value: formatCurrency(selectedOrder.unitPrice), color: "text-slate-900" },
                      { label: "Gross Total", value: formatCurrency(selectedOrder.totalAmount), color: "text-slate-900" },
                      { label: "Profit Rate", value: `${selectedOrder.profitPercentage}%`, color: "text-primary" },
                      { label: "Net Expected", value: formatCurrency(selectedOrder.expectedProfit), color: "text-emerald-600" },
                    ].map((item, idx) => (
                      <div key={idx} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.15em] mb-2">{item.label}</p>
                        <p className={`text-sm font-black ${item.color} tabular-nums`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="relative group p-6 rounded-[2.5rem] bg-slate-900 text-white overflow-hidden shadow-2xl shadow-slate-900/20">
                     <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 blur-[80px] -translate-y-1/2 translate-x-1/2" />
                     <div className="relative flex items-center justify-between">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/50 italic">Total Disbursement Value</p>
                           <p className="text-3xl font-black italic tracking-tighter tabular-nums text-white">
                              {formatCurrency(selectedOrder.totalAmount + selectedOrder.expectedProfit)}
                           </p>
                        </div>
                        <div className="size-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                           <ArrowUpRight className="size-6 text-primary" />
                        </div>
                     </div>
                  </div>
                </section>
              </div>

              {/* Sticky Action Footer */}
              <div className="p-8 bg-background border-t border-border/80 flex flex-col sm:flex-row gap-4">
                <Button
                  variant="outline"
                  className="flex-1 h-14 rounded-2xl font-black uppercase italic border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all border-2 gap-2"
                  onClick={() => setDeleteTarget(selectedOrder.id)}
                >
                  <Trash2 className="size-5" /> Terminate Order
                </Button>
                <div className="flex flex-1 gap-3">
                   <Button
                     variant="outline"
                     className="flex-1 h-14 rounded-2xl font-black uppercase italic border-2"
                     onClick={() => setSelectedOrder(null)}
                   >
                     Discard
                   </Button>
                   <Button
                     className="flex-[2] h-14 rounded-2xl font-black uppercase italic bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-200 gap-2"
                     onClick={() => {
                        const orderToEdit = selectedOrder;
                        setSelectedOrder(null);
                        setEditingOrder(orderToEdit);
                     }}
                   >
                     <Plus className="size-5" /> Adjust Data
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
