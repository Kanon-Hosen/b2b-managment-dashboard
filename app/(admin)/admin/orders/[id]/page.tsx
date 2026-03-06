"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import {
    ArrowLeft, Copy, Package, TrendingUp, Clock, CheckCircle2,
    Wallet, QrCode, SendHorizontal, AlertCircle, PackageCheck,
    Calendar, User, LayoutGrid, ListFilter, Smartphone, CreditCard,
    ExternalLink, Trash2, Edit3, Settings, ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { formatCurrency, formatDate, PageHeader } from "@/components/shared/data-table-toolbar"
import { StatusBadge } from "@/components/shared/status-badge"
import { MOCK_ORDERS, ORDER_STATUS_CONFIG } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
import { toast } from "sonner"

export default function AdminOrderDetailPage() {
    const params = useParams()
    const router = useRouter()
    const orderId = params.id as string

    const [order, setOrder] = React.useState<any | null>(null)
    const [isLoading, setIsLoading] = React.useState(true)

    const fetchOrder = React.useCallback(async () => {
        try {
            setIsLoading(true)
            const response = await fetch(`/api/admin/orders/${orderId}`)
            if (!response.ok) throw new Error("Failed to fetch order")
            const data = await response.json()
            setOrder(data)
        } catch (error) {
            console.error(error)
            toast.error("Order not found or access denied")
        } finally {
            setIsLoading(false)
        }
    }, [orderId])

    React.useEffect(() => {
        fetchOrder()
    }, [fetchOrder])

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <p className="text-muted-foreground">Loading order details...</p>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="size-16 rounded-full bg-muted flex items-center justify-center">
                    <AlertCircle className="size-8 text-muted-foreground" />
                </div>
                <div className="text-center">
                    <p className="text-xl font-bold">Order not found</p>
                    <p className="text-muted-foreground">The order with ID {orderId} does not exist.</p>
                </div>
                <Button onClick={() => router.push("/admin/orders")}>Back to Orders List</Button>
            </div>
        )
    }

    const handleStatusChange = async (newStatus: OrderStatus) => {
        try {
            const response = await fetch(`/api/admin/orders/${orderId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            })
            if (!response.ok) throw new Error("Failed to update status")
            const updatedOrder = await response.json()
            setOrder(updatedOrder)
            toast.success(`Order status updated to ${newStatus.replace("_", " ")}`)
        } catch (error) {
            toast.error("Failed to update order status")
        }
    }

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast.success(`${label} copied!`)
    }

    return (
        <div className="container mx-auto py-8 space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="group -ml-2 text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => router.push("/admin/orders")}
                    >
                        <ArrowLeft className="mr-2 size-4 group-hover:-translate-x-1 transition-transform" />
                        Back to All Orders
                    </Button>
                    <div className="flex items-center gap-4">
                        <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                            <Package className="size-7 text-primary" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-black tracking-tight">{order.id}</h1>
                                <StatusBadge status={order.status as OrderStatus} type="order" />
                            </div>
                            <p className="text-muted-foreground flex items-center gap-2 mt-1 font-medium italic">
                                <Calendar className="size-3.5" /> Placed on {formatDate(order.createdAt)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="font-bold border-border/60 hover:bg-accent/50 transition-colors">
                        <Edit3 className="mr-2 size-4" /> Edit Order
                    </Button>
                    <Button variant="destructive" className="font-bold shadow-lg shadow-destructive/10 transition-all hover:scale-[1.02]">
                        <Trash2 className="mr-2 size-4" /> Delete
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Status Management Card */}
                    <Card className="border-primary/20 bg-primary/[0.02] shadow-sm overflow-hidden border-l-4 border-l-primary">
                        <CardHeader className="flex flex-row items-center gap-3 pb-4">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                <ShieldCheck className="size-5" />
                            </div>
                            <div className="flex-1">
                                <CardTitle className="text-lg font-black uppercase tracking-widest text-primary/80">Order Orchestration</CardTitle>
                                <CardDescription className="text-xs font-medium">Update the current state of this order in the system.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row items-center gap-4 bg-background p-4 rounded-xl border border-border/60 shadow-inner">
                                <div className="flex-1 text-center sm:text-left">
                                    <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Current Active Status</p>
                                    <p className="text-sm font-bold mt-1 capitalize text-foreground">{order.status.replace("_", " ")}</p>
                                </div>
                                <div className="w-full sm:w-[240px]">
                                    <Select value={order.status} onValueChange={(v) => handleStatusChange(v as OrderStatus)}>
                                        <SelectTrigger className="font-bold h-11 border-primary/20 focus:ring-primary/20">
                                            <SelectValue placeholder="Update Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(ORDER_STATUS_CONFIG).map(([key, config]) => (
                                                <SelectItem key={key} value={key} className="font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`size-2 rounded-full ${config.className?.split(" ")[0] || "bg-muted"}`} />
                                                        {config.label}
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Product & Merchants Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="border-border/60 shadow-none bg-muted/10">
                            <CardHeader className="pb-4">
                                <div className="flex items-center gap-2 text-primary">
                                    <LayoutGrid className="size-4" />
                                    <CardTitle className="text-xs font-black uppercase tracking-widest">Merchants Involved</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex flex-wrap gap-2">
                                    {order.merchant ? (
                                        <Badge variant="secondary" className="px-3 py-1 font-bold bg-background border border-border/80">
                                            <User className="mr-1.5 size-3 opacity-60" /> {order.merchant.name}
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="px-3 py-1 font-bold border-dashed">
                                            Unassigned
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-xl font-black text-foreground">{order.productName}</p>
                            </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-none bg-muted/10">
                            <CardHeader className="pb-4">
                                <div className="flex items-center gap-2 text-primary">
                                    <TrendingUp className="size-4" />
                                    <CardTitle className="text-xs font-black uppercase tracking-widest">Financial Blueprint</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                <div className="space-y-1 bg-background p-3 rounded-xl border border-border/50">
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Unit Value</p>
                                    <p className="text-lg font-black">{formatCurrency(order.unitPrice)}</p>
                                </div>
                                <div className="space-y-1 bg-background p-3 rounded-xl border border-border/50">
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Volume (Qty)</p>
                                    <p className="text-lg font-black">× {order.quantity}</p>
                                </div>
                                <div className="col-span-2 space-y-1 bg-primary/5 p-4 rounded-xl border border-primary/10">
                                    <p className="text-[10px] font-black uppercase text-primary/70 tracking-widest">Total Valuation</p>
                                    <p className="text-2xl font-black text-primary">{formatCurrency(order.totalAmount)}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Payment & Profit Highlight */}
                    <Card className="border-emerald-500/20 bg-emerald-500/[0.02] shadow-sm overflow-hidden flex flex-col md:flex-row items-stretch">
                        <div className="p-6 md:w-2/3 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
                                    <Smartphone className="size-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black uppercase tracking-widest text-emerald-800/80">Payment Signature</h3>
                                    <p className="text-xs font-medium text-emerald-600/70">Verified Transaction ID on TRC20</p>
                                </div>
                            </div>

                            {order.txId ? (
                                <div className="group relative flex items-center gap-3 bg-white/80 p-3 rounded-xl border border-emerald-200/50 shadow-inner">
                                    <code className="flex-1 font-mono text-sm break-all font-bold text-emerald-900/80">
                                        {order.txId}
                                    </code>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-10 text-emerald-600 hover:bg-emerald-500/10 rounded-lg shrink-0"
                                        onClick={() => copyToClipboard(order.txId!, "Transaction ID")}
                                    >
                                        <Copy className="size-5" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="p-4 rounded-xl bg-muted/40 border border-dashed border-border/80 text-center">
                                    <p className="text-xs font-medium text-muted-foreground italic">No Transaction ID submitted yet.</p>
                                </div>
                            )}
                        </div>

                        <div className="md:w-1/3 bg-emerald-600 p-8 flex flex-col justify-center items-center text-center text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-10">
                                <TrendingUp className="size-24 scale-150 rotate-12" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-80 leading-none mb-2">Projected Profit</p>
                            <p className="text-3xl font-black tracking-tight drop-shadow-sm">{formatCurrency(order.expectedProfit)}</p>
                            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                                <Badge className="bg-white/20 hover:bg-white/30 border-none text-[10px] font-black px-2">{order.profitPercentage}% Markup</Badge>
                                <Badge className="bg-white/20 hover:bg-white/30 border-none text-[10px] font-black px-2">USDT</Badge>
                            </div>
                        </div>
                    </Card>

                    {/* Admin Notes */}
                    {order.notes && (
                        <Card className="border-amber-500/20 bg-amber-500/[0.01] shadow-none border-l-4 border-l-amber-500">
                            <CardContent className="pt-6 pb-6 flex gap-4">
                                <div className="size-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                                    <AlertCircle className="size-5" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-black uppercase tracking-widest text-amber-700/70">Context & Notes</p>
                                    <p className="text-base text-foreground/90 font-medium leading-relaxed italic">"{order.notes}"</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                </div>

                {/* Sidebar: Lifecycle & Insights */}
                <div className="space-y-8">

                    <Card className="border-border/60 shadow-sm bg-muted/[0.03]">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                <Clock className="size-4 text-primary" /> Order Lifecycle
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative space-y-8 before:absolute before:inset-0 before:left-3.5 before:top-1 before:h-[calc(100%-8px)] before:w-0.5 before:bg-muted-foreground/10">

                                <div className="relative pl-10 group">
                                    <div className="absolute left-0 top-1 size-7 rounded-full bg-background border-2 border-primary ring-4 ring-primary/5 flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                                        <Package className="size-3.5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-foreground/80">Order Genesis</p>
                                        <p className="text-xs font-bold text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
                                        <p className="text-[10px] mt-2 font-medium bg-muted px-2 py-0.5 rounded w-fit">ADMIN_INITIATED</p>
                                    </div>
                                </div>

                                <div className="relative pl-10 group">
                                    <div className={`absolute left-0 top-1 size-7 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-110 ${order.paymentDate ? "border-emerald-500" : "border-border"
                                        }`}>
                                        <Smartphone className={`size-3.5 ${order.paymentDate ? "text-emerald-500" : "text-muted-foreground/40"}`} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-black uppercase tracking-widest ${order.paymentDate ? "text-foreground/80" : "text-muted-foreground/40"}`}>Payment Confirmation</p>
                                        <p className="text-xs font-bold text-muted-foreground mt-1">
                                            {order.paymentDate ? formatDate(order.paymentDate) : "Awaiting validation..."}
                                        </p>
                                    </div>
                                </div>

                                <div className="relative pl-10 group">
                                    <div className={`absolute left-0 top-1 size-7 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-110 ${order.status === "COMPLETED" ? "border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]" : "border-border"
                                        }`}>
                                        <CheckCircle2 className={`size-3.5 ${order.status === "COMPLETED" ? "text-emerald-500" : "text-muted-foreground/40"}`} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-black uppercase tracking-widest ${order.status === "COMPLETED" ? "text-foreground/80" : "text-muted-foreground/40"}`}>Fulfillment Complete</p>
                                        <p className="text-xs font-bold text-muted-foreground mt-1">
                                            {order.status === "COMPLETED" ? `Finalized at ${formatDate(order.updatedAt)}` : "Pending completion..."}
                                        </p>
                                    </div>
                                </div>

                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-primary/5 shadow-none overflow-hidden group">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary/80">Security Audit</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-2 border-b border-primary/10">
                                <span className="text-xs font-bold text-primary/60">System Integrity</span>
                                <Badge className="bg-primary/20 text-primary border-none text-[10px] font-black">VALIDATED</Badge>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-primary/10">
                                <span className="text-xs font-bold text-primary/60">Tx Proof</span>
                                <span className="text-xs font-black">{order.txId ? "ATTACHED" : "MISSING"}</span>
                            </div>
                            <div className="pt-2">
                                <Button variant="link" className="text-[10px] font-black uppercase tracking-widest p-0 h-auto text-primary group-hover:underline">
                                    View Internal Logs <ExternalLink className="ml-1.5 size-2.5" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                </div>

            </div>
        </div>
    )
}
