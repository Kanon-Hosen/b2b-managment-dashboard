"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import {
    ArrowLeft, Copy, Package, TrendingUp, Clock, CheckCircle2,
    Wallet, QrCode, SendHorizontal, AlertCircle, PackageCheck,
    Calendar, User, LayoutGrid, ListFilter, Smartphone, CreditCard,
    History, ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { formatCurrency, formatDate } from "@/components/shared/data-table-toolbar"
import { StatusBadge } from "@/components/shared/status-badge"
import type { OrderStatus } from "@/lib/types"
import { toast } from "sonner"

export default function MerchantOrderDetailPage() {
    const params = useParams()
    const router = useRouter()
    const orderId = params.id as string

    const [order, setOrder] = React.useState<any | null>(null)
    const [isLoading, setIsLoading] = React.useState(true)


    const fetchOrder = React.useCallback(async () => {
        try {
            setIsLoading(true)
            const response = await fetch(`/api/merchant/orders/${orderId}`)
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
                <Button onClick={() => router.push("/merchant/orders/details")}>Back to Search</Button>
            </div>
        )
    }

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast.success(`${label} copied!`)
    }

    return (
        <div className="container mx-auto py-10 max-w-6xl space-y-6 animate-in fade-in duration-700">
            {/* Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <Button
                    variant="ghost"
                    size="sm"
                    className="group -ml-2 text-muted-foreground hover:text-primary transition-colors hover:bg-transparent w-fit"
                    onClick={() => router.push("/merchant/orders")}
                >
                    <ArrowLeft className="mr-2 size-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Search
                </Button>
                <div className="flex gap-2">
                    <Button variant="outline" className="font-bold border-border/60 hover:bg-muted/50 transition-colors">Download PDF</Button>
                    <Button className="font-black shadow-lg shadow-primary/15 transition-all hover:scale-[1.02]">Contact Support</Button>
                </div>
            </div>

            {/* HERO STATUS BANNER */}
            <Card className={`border-none shadow-xl overflow-hidden relative ${
                order.status === 'COMPLETED' ? 'bg-gradient-to-tr from-emerald-500/20 via-emerald-500/5 to-background' :
                order.status === 'ACTIVE' ? 'bg-gradient-to-tr from-primary/20 via-primary/5 to-background' :
                'bg-gradient-to-tr from-amber-500/20 via-amber-500/5 to-background'
            }`}>
                <CardContent className="p-8 md:p-12 flex flex-col md:flex-row justify-between relative z-10 gap-8">
                    <div className="flex items-start gap-6">
                        <div className={`mt-1 size-16 rounded-2xl flex items-center justify-center shrink-0 ${
                            order.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-600' :
                            order.status === 'ACTIVE' ? 'bg-primary/20 text-primary' :
                            'bg-amber-500/20 text-amber-600'
                        }`}>
                            {order.status === 'COMPLETED' ? <PackageCheck className="size-8" /> :
                             order.status === 'ACTIVE' ? <Clock className="size-8 animate-pulse" /> :
                             <Wallet className="size-8" />}
                        </div>
                        <div className="space-y-3">
                            <Badge variant="outline" className={`font-black uppercase tracking-widest text-[10px] px-2 py-0.5 border-2 ${
                                order.status === 'COMPLETED' ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10' :
                                order.status === 'ACTIVE' ? 'border-primary/30 text-primary bg-primary/10' :
                                'border-amber-500/30 text-amber-600 bg-amber-500/10'
                            }`}>
                                {order.status === 'COMPLETED' ? 'Finalized' : order.status === 'ACTIVE' ? 'Under Review' : 'Action Required'}
                            </Badge>
                            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none break-all">{order.id}</h1>
                            <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground font-mono">
                                <span className="flex items-center gap-1.5"><Calendar className="size-3.5" /> {formatDate(order.createdAt)}</span>
                                <Separator orientation="vertical" className="h-3 bg-muted-foreground/30" />
                                <span className="flex items-center gap-1.5"><User className="size-3.5" /> ID: {order.merchantId}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* BENTO GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Financial Powerhouse (Col Span 2) */}
                <Card className="md:col-span-2 border-border/60 shadow-sm bg-background hover:shadow-md transition-shadow">
                    <CardContent className="p-8 flex flex-col justify-center h-full">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 truncate">Unit Rate</p>
                                <p className="text-xl font-bold truncate" title={formatCurrency(order.unitPrice)}>{formatCurrency(order.unitPrice)}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Volume</p>
                                <p className="text-xl font-bold">x{order.quantity}</p>
                            </div>
                            <div className="col-span-2 bg-primary/5 p-4 rounded-xl border border-primary/10">
                                <p className="text-[10px] font-black text-primary/80 uppercase tracking-widest mb-1">Total Investment</p>
                                <p className="text-3xl lg:text-4xl font-black text-primary leading-none truncate" title={formatCurrency(order.totalAmount)}>{formatCurrency(order.totalAmount)}</p>
                            </div>
                        </div>
                        <Separator className="my-8 opacity-50" />
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Expected Profit Margin</p>
                                <Badge variant="outline" className="text-emerald-600 border-emerald-500/30 bg-emerald-500/10 font-bold px-3 py-1">+{order.profitPercentage}% Markup</Badge>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-emerald-600/80 uppercase tracking-widest mb-1">Net Earnings</p>
                                <p className="text-4xl lg:text-5xl font-black text-emerald-500 tracking-tighter truncate leading-none" title={`+${formatCurrency(order.expectedProfit)}`}>+{formatCurrency(order.expectedProfit)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Product Snapshot (Col Span 1) */}
                <Card className="md:col-span-1 border-border/60 shadow-sm bg-muted/10 group">
                    <CardContent className="p-8 h-full flex flex-col justify-between space-y-6">
                        <div>
                            <div className="size-12 rounded-xl bg-background border border-border/60 shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform text-primary">
                                <Package className="size-6" />
                            </div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Target Product</p>
                            <h3 className="text-xl font-black leading-tight line-clamp-4">{order.productName}</h3>
                        </div>
                        <div className="pt-6 border-t border-border/40">
                            <StatusBadge status={order.status as OrderStatus} type="order" />
                        </div>
                    </CardContent>
                </Card>

                {/* Action Center / Security (Col Span 2) */}
                <Card className={`md:col-span-2 border-border/60 shadow-sm overflow-hidden ${order.status === 'COMPLETED' ? 'bg-emerald-500/5 border-emerald-500/20 shadow-emerald-500/10' : ''}`}>
                    <CardContent className="p-0 h-full">
                        <div className="flex flex-col md:flex-row h-full">
                            <div className="p-8 flex-1 flex flex-col justify-center">
                                {order.status === "INACTIVE" && (
                                    <div className="space-y-5">
                                        <div>
                                            <h3 className="text-2xl font-black tracking-tight mb-2">Ready for Processing</h3>
                                            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Please submit your payment details securely to push this order into the active fulfillment phase.</p>
                                        </div>
                                        <Button size="lg" className="w-full sm:w-auto font-bold shadow-lg shadow-primary/20 px-8" onClick={() => router.push(`/merchant/orders/${order.id}/pay`)}>
                                            Secure Payment Portal
                                        </Button>
                                    </div>
                                )}
                                {order.status === "ACTIVE" && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-2xl font-black tracking-tight mb-2">Under Security Review</h3>
                                            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Your submitted payment signatures are currently being verified by the global administration network.</p>
                                        </div>
                                        <div className="bg-background p-5 rounded-2xl border border-border/60 flex items-center gap-4 group">
                                            <div className="p-3 rounded-xl bg-primary/10 text-primary">
                                                <ShieldCheck className="size-6" />
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Method</p>
                                                    <Badge variant="secondary" className="text-[8px] font-black uppercase h-4 px-1">{order.paymentMethod ? order.paymentMethod.replace("_", " ") : "CRYPTO"}</Badge>
                                                </div>
                                                <p className="font-mono text-sm font-bold text-foreground truncate" title={order.txId || ""}>{order.txId || "Awaiting TxID"}</p>
                                            </div>
                                            {order.txId && (
                                                <Button variant="ghost" size="icon" className="hover:bg-muted" onClick={() => copyToClipboard(order.txId, 'TxID')}>
                                                    <Copy className="size-4 text-muted-foreground" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {order.status === "COMPLETED" && (
                                    <div className="space-y-6">
                                        <div className="flex gap-3 items-center">
                                            <CheckCircle2 className="size-8 text-emerald-500" />
                                            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-800">Verified & Finalized</h3>
                                        </div>
                                        <p className="text-emerald-700/80 text-sm font-medium leading-relaxed">Order successfully validated. Your expected earnings have been processed and dispatched to your global ledger.</p>
                                        <div className="bg-white/80 p-5 rounded-2xl border border-emerald-500/30 flex items-center gap-4 relative overflow-hidden group shadow-sm">
                                            <div className="flex-1 z-10 overflow-hidden">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <p className="text-[10px] font-black text-emerald-700/60 uppercase tracking-widest leading-none mt-0.5">Payment Method</p>
                                                    <Badge variant="secondary" className="text-[8px] font-black uppercase h-5 px-1.5 bg-emerald-100 text-emerald-700 border-none">{order.paymentMethod ? order.paymentMethod.replace("_", " ") : "CRYPTO"}</Badge>
                                                </div>
                                                <p className="text-[10px] font-black text-emerald-700/60 uppercase tracking-widest leading-none mb-1">Cryptographic Signature</p>
                                                <code className="text-sm font-mono font-black text-emerald-950 truncate block" title={order.txId || ""}>{order.txId || "INTERNAL_LEDGER_SYNC"}</code>
                                            </div>
                                            {(order.txId) && (
                                                <Button variant="ghost" size="icon" className="z-10 bg-emerald-50/50 hover:bg-emerald-100/80" onClick={() => copyToClipboard(order.txId, 'Signature')}>
                                                    <Copy className="size-4 text-emerald-700" />
                                                </Button>
                                            )}
                                            <Smartphone className="size-32 absolute -right-6 -bottom-6 text-emerald-500/[0.04] z-0 rotate-12 transition-transform duration-700 group-hover:rotate-0" />
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Graphic column */}
                            <div className="hidden md:flex w-1/3 bg-muted/20 border-l border-border/40 items-center justify-center">
                                {order.status === "INACTIVE" ? <Wallet className="size-32 text-muted-foreground/10 rotate-12" /> :
                                 order.status === "ACTIVE" ? <Clock className="size-32 text-primary/10 rotate-12 animate-pulse" /> :
                                 <ShieldCheck className="size-32 text-emerald-500/10 rotate-12" />}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Lifecycle Tracker (Col Span 1) */}
                <Card className="md:col-span-1 border-border/60 shadow-sm bg-background">
                    <CardHeader className="pb-8">
                        <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <History className="size-4" /> Operations Tracker
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative space-y-10 before:absolute before:inset-0 before:left-[11px] before:top-2 before:h-[calc(100%-16px)] before:w-[2px] before:bg-muted-foreground/10 pl-1">
                            
                            <div className="relative pl-8 group">
                                <div className="absolute left-[-4px] top-0 size-6 rounded-full bg-primary border-2 border-background ring-4 ring-primary/5 flex items-center justify-center z-10 transition-transform group-hover:scale-125">
                                    <div className="size-1.5 rounded-full bg-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-foreground">Order Placed</p>
                                    <p className="text-[10px] font-bold text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
                                </div>
                            </div>
                            
                            <div className="relative pl-8 group">
                                <div className={`absolute left-[-4px] top-0 size-6 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-125 ${order.status !== 'INACTIVE' ? 'border-primary ring-4 ring-primary/5' : 'border-border'}`}>
                                    <div className={`size-1.5 rounded-full ${order.status !== 'INACTIVE' ? 'bg-primary' : 'bg-transparent'}`} />
                                </div>
                                <div>
                                    <p className={`text-xs font-black uppercase tracking-widest ${order.status !== 'INACTIVE' ? 'text-foreground' : 'text-muted-foreground/40'}`}>Payment Synced</p>
                                    <p className="text-[10px] font-bold text-muted-foreground mt-1">{order.status === 'INACTIVE' ? 'Awaiting Data' : order.status === 'ACTIVE' ? 'Under Review...' : 'Verified & Approved'}</p>
                                </div>
                            </div>

                            <div className="relative pl-8 group">
                                <div className={`absolute left-[-4px] top-0 size-6 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-125 ${order.status === 'COMPLETED' ? 'border-emerald-500 bg-emerald-500/10 ring-4 ring-emerald-500/10' : 'border-border'}`}>
                                    <div className={`size-1.5 rounded-full ${order.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-transparent'}`} />
                                </div>
                                <div>
                                    <p className={`text-xs font-black uppercase tracking-widest ${order.status === 'COMPLETED' ? 'text-foreground' : 'text-muted-foreground/40'}`}>Order Finalized</p>
                                    <p className="text-[10px] font-bold text-muted-foreground mt-1">{order.status === 'COMPLETED' ? formatDate(order.updatedAt) : 'Pending finalization'}</p>
                                </div>
                            </div>

                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
