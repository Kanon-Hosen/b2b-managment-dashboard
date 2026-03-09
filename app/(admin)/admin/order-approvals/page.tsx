"use client"

import * as React from "react"
import { ORDER_STATUS_CONFIG } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
    DataTableToolbar,
    PageHeader,
    formatCurrency,
    formatDate,
} from "@/components/shared/data-table-toolbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    CheckCircle2,
    XCircle,
    Package,
    TrendingUp,
    User,
    Clock,
    Eye,
    CreditCard,
    Copy
} from "lucide-react"
import { toast } from "sonner"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"

export default function OrderApprovalsPage() {
    const [orders, setOrders] = React.useState<Order[]>([])
    const [search, setSearch] = React.useState("")
    const [loading, setLoading] = React.useState(true)
    const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
    const [activeTab, setActiveTab] = React.useState("pending")
    const [exchangeRate, setExchangeRate] = React.useState<number>(120)

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const res = await fetch("/api/admin/orders")
            if (res.ok) {
                const data = await res.json()
                setOrders(data)
            }
        } catch (error) {
            console.error("Failed to fetch pending orders:", error)
        } finally {
            setLoading(false)
        }
    }

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/admin/settings")
            if (res.ok) {
                const data = await res.json()
                if (data.usdtToBdtRate) {
                    setExchangeRate(data.usdtToBdtRate)
                }
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error)
        }
    }

    React.useEffect(() => {
        fetchOrders()
        fetchSettings()
    }, [])

    // Identify orders that need approval. These are ACTIVE orders with a paymentMethod and txId/adminPaymentDetails
    const pendingApprovals = React.useMemo(() => {
        return (orders || []).filter((order) => {
            // Typically, an active order with a payment payload is waiting for approval to become COMPLETED
            // Or we just show all ACTIVE orders with txId for the admin to review
            const isPending = order.status === "ACTIVE" && (order.txId || (order as any).adminPaymentDetails)

            const matchesSearch =
                order.id.toLowerCase().includes(search.toLowerCase()) ||
                ((order as any).merchant?.name || "").toLowerCase().includes(search.toLowerCase()) ||
                order.productName.toLowerCase().includes(search.toLowerCase())

            return isPending && matchesSearch
        })
    }, [orders, search])

    const historyApprovals = React.useMemo(() => {
        return (orders || []).filter((order) => {
            const isHistory = (order.status === "COMPLETED" || order.status === "REJECTED") && (order.txId || (order as any).adminPaymentDetails)

            const matchesSearch =
                order.id.toLowerCase().includes(search.toLowerCase()) ||
                ((order as any).merchant?.name || "").toLowerCase().includes(search.toLowerCase()) ||
                order.productName.toLowerCase().includes(search.toLowerCase())

            return isHistory && matchesSearch
        })
    }, [orders, search])

    const currentOrders = activeTab === "pending" ? pendingApprovals : historyApprovals;

    const handleAction = async (id: string, newStatus: OrderStatus) => {
        try {
            const res = await fetch(`/api/admin/orders/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            })
            if (res.ok) {
                setOrders((prev) =>
                    prev.map((o) =>
                        o.id === id ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o
                    )
                )
                toast.success(`Order ${newStatus === "COMPLETED" ? "approved" : "rejected"} successfully!`)
                if (selectedOrder?.id === id) {
                    setSelectedOrder(null)
                }
            } else {
                throw new Error(`Failed to mark order as ${newStatus}`)
            }
        } catch (error) {
            toast.error(`Error updating order status.`)
        }
    }

    return (
        <div className="space-y-6">
            <PageHeader title="Order Approvals" description="Review and approve merchant orders">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                    {pendingApprovals.length} Pending
                </Badge>
            </PageHeader>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <div className="flex items-center justify-between border-b px-6 py-2 bg-muted/30">
                        <TabsList className="bg-transparent gap-4 h-10 p-0">
                            <TabsTrigger
                                value="pending"
                                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
                            >
                                Pending Approvals
                                <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px] bg-primary/10 text-primary border-primary/20">
                                    {pendingApprovals.length}
                                </Badge>
                            </TabsTrigger>
                            <TabsTrigger
                                value="history"
                                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
                            >
                                History
                                <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px] bg-muted-foreground/10 text-muted-foreground border-border/40">
                                    {historyApprovals.length}
                                </Badge>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <CardContent className="pt-6">
                        <div className="space-y-4">
                            <DataTableToolbar
                                searchPlaceholder="Search by ID, Merchant or Product..."
                                searchValue={search}
                                onSearchChange={setSearch}
                            />
                        </div>

                        <div className="overflow-x-auto mt-4 rounded-xl border border-border/60">
                            <Table>
                                <TableHeader className="bg-muted/40">
                                    <TableRow className="hover:bg-transparent border-border/60">
                                        <TableHead className="font-bold text-foreground h-11">Order Info</TableHead>
                                        <TableHead className="font-bold text-foreground h-11">Merchant</TableHead>
                                        <TableHead className="font-bold text-foreground h-11">Order Details</TableHead>
                                        <TableHead className="font-bold text-foreground h-11 text-right">Amount</TableHead>
                                        <TableHead className="font-bold text-foreground h-11 text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-[200px] text-center">
                                                <span className="animate-pulse">Loading approvals...</span>
                                            </TableCell>
                                        </TableRow>
                                    ) : currentOrders.length > 0 ? (
                                        currentOrders.map((order) => (
                                            <TableRow key={order.id} className="hover:bg-muted/20 border-border/60 transition-colors">
                                                <TableCell className="align-middle">
                                                    <span className="text-[10px] text-muted-foreground block leading-none mb-1 uppercase tracking-tighter">
                                                        {formatDate(order.createdAt)}
                                                    </span>
                                                    <div className="font-mono text-xs mb-1">#{order.id.slice(0, 8)}...</div>
                                                    <div className="font-bold text-sm tracking-tight">{order.productName}</div>
                                                </TableCell>
                                                <TableCell className="align-middle">
                                                    <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20 mb-1">
                                                        {(order as any).merchant?.name || "Global"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="align-middle space-y-2">
                                                    <div className="flex gap-2 items-center">
                                                        <Badge variant="secondary" className="font-mono text-[9px]">
                                                            {(order.paymentMethod || 'CRYPTO').toUpperCase()}
                                                        </Badge>
                                                        {order.txId && (
                                                            <span className="font-mono text-[10px] text-muted-foreground truncate max-w-[120px]" title={order.txId}>
                                                                TRX: {order.txId.slice(0, 8)}...
                                                            </span>
                                                        )}
                                                    </div>
                                                    {(order as any).adminPaymentDetails && (
                                                        <div className="text-[10px] text-muted-foreground whitespace-pre-wrap leading-tight border-l-2 border-primary/20 pl-2 opacity-80 max-w-[200px] line-clamp-2">
                                                            {(order as any).adminPaymentDetails}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right align-middle">
                                                    <div className="font-bold text-sm text-foreground">
                                                        {(order as any).paymentMethod === 'crypto'
                                                            ? `$${order.totalAmount.toFixed(2)}`
                                                            : `৳${(order.totalAmount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                                        }
                                                    </div>
                                                    <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                                                        {(order as any).paymentMethod === 'crypto'
                                                            ? `৳${(order.totalAmount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                                            : `$${order.totalAmount.toFixed(2)}`
                                                        }
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right align-middle">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 hover:bg-primary/10 hover:text-primary transition-colors"
                                                            onClick={() => setSelectedOrder(order)}
                                                        >
                                                            <Eye className="size-4" />
                                                        </Button>
                                                        {activeTab === "pending" ? (
                                                            <>
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="size-8 border-success/30 text-success hover:bg-success/10 hover:text-success"
                                                                    onClick={() => handleAction(order.id, "COMPLETED")}
                                                                    title="Approve Order"
                                                                >
                                                                    <CheckCircle2 className="size-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="size-8 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                    onClick={() => handleAction(order.id, "REJECTED")}
                                                                    title="Reject Order"
                                                                >
                                                                    <XCircle className="size-4" />
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <StatusBadge status={order.status as OrderStatus} type="order" />
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-[300px] text-center p-0">
                                                <div className="flex flex-col items-center justify-center p-8 bg-muted/5">
                                                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                                        <CheckCircle2 className="size-8 text-muted-foreground opacity-20" />
                                                    </div>
                                                    <h3 className="font-bold text-lg mb-1">No {activeTab === "pending" ? "pending" : "historical"} approvals</h3>
                                                    <p className="text-sm text-muted-foreground max-w-[300px]">
                                                        {activeTab === "pending"
                                                            ? "All merchant orders have been reviewed and processed."
                                                            : "No order history found."}
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Tabs>
            </Card>

            {/* ── Approval Details Dialog ────────────────────────────── */}
            <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
                <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
                    {selectedOrder && (
                        <div className="flex flex-col max-h-[90vh]">
                            <div className="bg-primary/5 p-6 border-b border-primary/10">
                                <DialogHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-black uppercase tracking-widest px-2 py-0.5">
                                            {selectedOrder.status === "ACTIVE" ? "Pending Approval" : "Processed Order"}
                                        </Badge>
                                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                                            <Clock className="size-3" /> Submitted {formatDate(selectedOrder.updatedAt)}
                                        </div>
                                    </div>
                                    <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                                        {selectedOrder.productName}
                                        <span className="text-muted-foreground font-mono text-sm font-normal">#{selectedOrder.id.slice(0, 8)}</span>
                                    </DialogTitle>
                                </DialogHeader>
                            </div>

                            <div className="p-6 space-y-6 overflow-y-auto">
                                <Card className="border-emerald-500/20 bg-emerald-500/[0.02] shadow-sm overflow-hidden shadow-emerald-500/5">
                                    <div className="bg-emerald-500/10 border-b border-emerald-500/10 px-4 py-2 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                                            <CheckCircle2 className="size-4" />
                                            <span className="text-xs font-bold uppercase tracking-wider">Submitted Order Data</span>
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
                                                    <div className="p-3 rounded-lg border border-border/40 bg-muted/30 text-sm font-medium whitespace-pre-wrap leading-relaxed">
                                                        {(selectedOrder as any).adminPaymentDetails}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <section className="space-y-3 p-4 rounded-xl border border-border/60 bg-muted/20">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <User className="size-4" />
                                            <span className="text-xs font-bold uppercase tracking-wider">Merchant</span>
                                        </div>
                                        <div>
                                            <div className="font-bold">{(selectedOrder as any).merchant?.name || "Global"}</div>
                                            <div className="text-xs text-muted-foreground mt-0.5">{(selectedOrder as any).merchant?.email}</div>
                                        </div>
                                    </section>

                                    <section className="space-y-3 p-4 rounded-xl border border-border/60 bg-muted/20">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <CreditCard className="size-4" />
                                            <span className="text-xs font-bold uppercase tracking-wider">Verification Amount</span>
                                        </div>
                                        <div>
                                            <div className="flex flex-col gap-1">
                                                <p className="font-black tracking-tight text-xl text-primary">
                                                    {(selectedOrder as any).paymentMethod === 'crypto'
                                                        ? `$${selectedOrder.totalAmount.toFixed(2)}`
                                                        : `৳${(selectedOrder.totalAmount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                                    }
                                                </p>

                                                <div className="bg-primary/10 border border-primary/20 rounded-md p-2">
                                                    <p className="text-xs font-bold text-primary flex items-center gap-1">
                                                        <span>≈</span>
                                                        {(selectedOrder as any).paymentMethod === 'crypto'
                                                            ? `৳${(selectedOrder.totalAmount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                                            : `$${selectedOrder.totalAmount.toFixed(2)}`
                                                        }
                                                    </p>
                                                    <p className="text-[9px] text-muted-foreground mt-0.5">
                                                        Rate: 1 USDT = {exchangeRate} BDT
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="text-xs text-muted-foreground mt-2">Please verify you received this exact amount.</p>
                                        </div>
                                    </section>
                                </div>
                            </div>

                            {selectedOrder.status === "ACTIVE" ? (
                                <div className="p-6 bg-muted/30 border-t border-border/60 flex justify-between items-center gap-4">
                                    <Button
                                        variant="outline"
                                        className="flex-1 h-12 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive transition-all"
                                        onClick={() => handleAction(selectedOrder.id, "REJECTED")}
                                    >
                                        <XCircle className="size-4 mr-2" />
                                        <strong>Reject Order</strong>
                                    </Button>

                                    <Button
                                        variant="default"
                                        className="flex-1 h-12 bg-success text-success-foreground hover:bg-success/90 transition-all font-bold shadow-lg shadow-success/20"
                                        onClick={() => handleAction(selectedOrder.id, "COMPLETED")}
                                    >
                                        <CheckCircle2 className="size-4 mr-2" />
                                        Approve & Complete
                                    </Button>
                                </div>
                            ) : (
                                <div className="p-6 bg-muted/30 border-t border-border/60 flex justify-end">
                                    <Button
                                        variant="outline"
                                        onClick={() => setSelectedOrder(null)}
                                    >
                                        Close
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
