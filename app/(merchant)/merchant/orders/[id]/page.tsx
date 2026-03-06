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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { formatCurrency, formatDate, PageHeader } from "@/components/shared/data-table-toolbar"
import { StatusBadge } from "@/components/shared/status-badge"
import { MOCK_ORDERS } from "@/lib/constants"
import type { OrderStatus, Order } from "@/lib/types"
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
        <div className="container mx-auto py-10 space-y-10 animate-in fade-in duration-700">
            {/* Premium Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/60">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="group -ml-2 text-muted-foreground hover:text-primary transition-colors hover:bg-transparent"
                        onClick={() => router.push("/merchant/orders/details")}
                    >
                        <ArrowLeft className="mr-2 size-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Search
                    </Button>
                    <div className="flex items-center gap-5">
                        <div className="size-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner group transition-all hover:scale-105">
                            <Package className="size-8 text-primary group-hover:rotate-12 transition-transform" />
                        </div>
                        <div>
                            <div className="flex items-center gap-4">
                                <h1 className="text-4xl font-black tracking-tight">{order.id}</h1>
                                <StatusBadge status={order.status as OrderStatus} type="order" />
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 text-sm font-medium text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="size-3.5" /> {formatDate(order.createdAt)}
                                </span>
                                <Separator orientation="vertical" className="h-3 bg-border/80" />
                                <span className="flex items-center gap-1.5">
                                    <User className="size-3.5" /> ID: {order.merchantId}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="font-bold border-border/60 hover:bg-muted/50 transition-colors">
                        Download PDF
                    </Button>
                    <Button className="font-black shadow-lg shadow-primary/15 transition-all hover:scale-[1.02] px-6">
                        Contact Support
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* Main Content Area: Glassmorphism Cards */}
                <div className="lg:col-span-2 space-y-10">

                    {/* Progress Vertical Timeline - Desktop View Side by Side with Content or as a Top Bar */}
                    <Card className="border-border/60 bg-background/50 backdrop-blur-md shadow-sm overflow-hidden">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary/80">Fulfillment Lifecycle</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="flex flex-col md:flex-row justify-between relative">
                                {/* Horizontal Line for Desktop */}
                                <div className="absolute top-[18px] left-[5%] right-[5%] h-0.5 bg-muted hidden md:block" />

                                {[
                                    { label: 'Pending', icon: Clock, active: true },
                                    { label: 'Payment', icon: Wallet, active: ['PAYMENT_SUBMITTED', 'PAYMENT_VERIFICATION', 'PAID_APPROVED', 'COMPLETED'].includes(order.status) },
                                    { label: 'Confirmed', icon: ShieldCheck, active: ['PAID_APPROVED', 'COMPLETED'].includes(order.status) },
                                    { label: 'Completed', icon: CheckCircle2, active: order.status === 'COMPLETED' }
                                ].map((step, idx) => (
                                    <div key={idx} className="relative z-10 flex md:flex-col items-center gap-4 md:gap-3 py-2 md:py-0 group">
                                        <div className={`size-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ring-4 ring-background ${step.active ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-110" : "bg-background border-border text-muted-foreground/40"
                                            }`}>
                                            <step.icon className="size-4.5" />
                                        </div>
                                        <div className="text-left md:text-center">
                                            <p className={`text-[10px] uppercase font-black tracking-widest transition-colors ${step.active ? "text-primary" : "text-muted-foreground/40"}`}>{step.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Transaction Identity Card */}
                        <Card className="border-border/60 bg-muted/10 shadow-none hover:bg-muted/20 transition-colors">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                    <LayoutGrid className="size-4 text-primary" /> Identity & Product
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-xl font-black text-foreground">{order.productName}</p>
                            </CardContent>
                        </Card>

                        {/* Financial Card */}
                        <Card className="border-primary/10 bg-primary/[0.02] shadow-none">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                    <TrendingUp className="size-4 text-primary" /> Financial Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                <div className="space-y-1 bg-background p-3 rounded-xl border border-border/60 shadow-sm">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase">Rate</p>
                                    <p className="text-base font-black">{formatCurrency(order.unitPrice)}</p>
                                </div>
                                <div className="space-y-1 bg-background p-3 rounded-xl border border-border/60 shadow-sm">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase">Volume</p>
                                    <p className="text-base font-black">× {order.quantity}</p>
                                </div>
                                <div className="col-span-2 p-4 rounded-xl bg-primary text-white shadow-xl shadow-primary/10">
                                    <p className="text-[10px] font-black uppercase opacity-70 mb-1">Total Order Value</p>
                                    <p className="text-2xl font-black">{formatCurrency(order.totalAmount)}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Conditional Views based on status */}
                    {order.status === "PENDING_PAYMENT" ? (
                        <Card className="border-primary/30 bg-primary/[0.03] overflow-hidden border-t-4 border-t-primary animate-in zoom-in-95 duration-500">
                            <CardContent className="p-0">
                                <div className="grid grid-cols-1 md:grid-cols-2">
                                    <div className="p-8 space-y-6">
                                        <div className="space-y-2">
                                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 font-black h-fit">STEP: TRANSFER</Badge>
                                            <h3 className="text-2xl font-black">Waiting for Transfer</h3>
                                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                                Please send the exact total amount to the secure wallet address below using the <span className="text-foreground font-bold underline decoration-primary/50">TRC20 Network</span>.
                                            </p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">USDT (TRC20) Amount</Label>
                                                <div className="text-3xl font-black text-primary p-4 bg-background rounded-xl border border-primary/10 flex items-center justify-between group">
                                                    <span>{order.totalAmount.toFixed(2)} USDT</span>
                                                    <Button variant="ghost" size="icon" className="group-hover:bg-primary/10" onClick={() => copyToClipboard(order.totalAmount.toString(), "Amount")}>
                                                        <Copy className="size-5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Recipient Address</Label>
                                                <div className="p-4 bg-background rounded-xl border border-border/60 flex items-center gap-3 group relative overflow-hidden">
                                                    <code className="flex-1 font-mono text-xs break-all font-bold text-foreground overflow-hidden h-4">
                                                        T9yD...2K4r (MOCK_ADMIN_WALLET)
                                                    </code>
                                                    <Button variant="ghost" size="icon" className="group-hover:bg-muted shrink-0" onClick={() => copyToClipboard("T9yD...2K4r", "Wallet Address")}>
                                                        <Copy className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-muted/30 border-l border-border/60 p-8 flex flex-col items-center justify-center text-center space-y-4">
                                        <div className="size-40 p-4 bg-white rounded-2xl shadow-xl border border-border/40 relative">
                                            <QrCode className="size-full text-muted-foreground/20" />
                                            <div className="absolute inset-0 flex items-center justify-center p-8">
                                                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                                    <Smartphone className="size-8" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Scan with Wallet App</p>
                                            <p className="text-[10px] font-medium text-muted-foreground/60">TRC20 Network Only - Check gas fees carefully</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (order.status === "COMPLETED" || order.status === "PAYMENT_CONFIRMED") && (
                        <Card className="border-emerald-500/20 bg-emerald-500/[0.03] overflow-hidden border-l-4 border-l-emerald-500 shadow-xl shadow-emerald-500/5 animate-in slide-in-from-left-4 duration-500">
                            <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600">
                                            <ShieldCheck className="size-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black uppercase tracking-tight text-emerald-800">Confirmed & Finalized</h3>
                                            <p className="text-sm font-medium text-emerald-600/80 italic">Verified at {formatDate(order.paymentDate || order.updatedAt)}</p>
                                        </div>
                                    </div>
                                    <div className="bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-emerald-100 flex items-center gap-4 group">
                                        <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                            <Smartphone className="size-5 text-emerald-600" />
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className="text-[10px] font-black uppercase text-emerald-600/60 leading-none mb-1">Security Signature (TxID)</p>
                                            <code className="text-xs font-mono font-black text-emerald-900 truncate block">{order.txId || "INTERNAL_SYSTEM_TX"}</code>
                                        </div>
                                        <Button variant="ghost" size="icon" className="hover:bg-emerald-500/10" onClick={() => copyToClipboard(order.txId || "", "TxID")}>
                                            <Copy className="size-4" />
                                        </Button>
                                    </div>
                                </div>

                                <Card className="bg-emerald-600 border-none shrink-0 w-full md:w-auto shadow-2xl relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent p-12 opacity-50" />
                                    <CardHeader className="relative p-6 px-10">
                                        <p className="text-[10px] font-black text-white/70 uppercase tracking-widest text-center mb-1">Your Earned Profit</p>
                                        <p className="text-4xl font-black text-white tracking-tighter drop-shadow-md transition-transform group-hover:scale-105 duration-500">{formatCurrency(order.expectedProfit)}</p>
                                        <div className="flex justify-center mt-3 gap-2">
                                            <Badge className="bg-white/20 hover:bg-white/30 border-none text-[8px] font-black px-1.5">{order.profitPercentage}% Markup</Badge>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Sidebar: Details & Actions */}
                <div className="space-y-8">

                    <Card className="border-border/60 bg-muted/5 shadow-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                <History className="size-4 text-primary" /> Global Timeline
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative space-y-8 before:absolute before:inset-0 before:left-[11px] before:top-1.5 before:h-[calc(100%-12px)] before:w-[2px] before:bg-muted-foreground/10">
                                <div className="relative pl-8 group">
                                    <div className="absolute left-0 top-1 size-6 rounded-full bg-primary border-2 border-background ring-4 ring-primary/5 flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                                        <Package className="size-3 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-foreground/80">Order Created</p>
                                        <p className="text-[10px] font-bold text-muted-foreground mt-0.5">{formatDate(order.createdAt)}</p>
                                    </div>
                                </div>

                                <div className="relative pl-8 group">
                                    <div className={`absolute left-0 top-1 size-6 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-110 ${order.status !== "PENDING" ? "border-primary bg-primary/10" : "border-border"
                                        }`}>
                                        <Smartphone className={`size-3 ${order.status !== "PENDING" ? "text-primary" : "text-muted-foreground/30"}`} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-black uppercase tracking-widest transition-colors ${order.status !== "PENDING" ? "text-foreground/80" : "text-muted-foreground/30"}`}>Payment Stage</p>
                                        <p className="text-[10px] font-bold text-muted-foreground mt-0.5">{order.status === "PENDING" ? "Awaiting start..." : "Active phase"}</p>
                                    </div>
                                </div>

                                <div className="relative pl-8 group">
                                    <div className={`absolute left-0 top-1 size-6 rounded-full border-2 bg-background flex items-center justify-center z-10 transition-transform group-hover:scale-110 ${order.status === "COMPLETED" ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.2)]" : "border-border"
                                        }`}>
                                        <CheckCircle2 className={`size-3 ${order.status === "COMPLETED" ? "text-emerald-500" : "text-muted-foreground/30"}`} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-black uppercase tracking-widest transition-colors ${order.status === "COMPLETED" ? "text-foreground/80" : "text-muted-foreground/30"}`}>Fulfillment Complete</p>
                                        <p className="text-[10px] font-bold text-muted-foreground mt-0.5">{order.status === "COMPLETED" ? "Order finalized" : "Pending..."}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-primary/5 shadow-none group transition-all hover:bg-primary/[0.07]">
                        <CardHeader className="pb-3 px-6 pt-6">
                            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary/80 flex items-center gap-2">
                                <CreditCard className="size-4" /> Payment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-6 pb-6 space-y-4">
                            <div className="flex items-center justify-between py-2 border-b border-primary/10">
                                <span className="text-xs font-bold text-primary/60">Currency</span>
                                <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black uppercase">USDT (TRC20)</Badge>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-primary/10">
                                <span className="text-xs font-bold text-primary/60">Priority</span>
                                <Badge className="bg-emerald-500/20 text-emerald-600 border-none text-[8px] font-black uppercase">INSTANT</Badge>
                            </div>
                            <div className="space-y-2 pt-2">
                                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed italic">
                                    Your balance will be updated instantly upon network confirmation.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                </div>

            </div>
        </div>
    )
}
