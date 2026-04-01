"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import NextImage from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
    ArrowLeft,
    Copy,
    AlertCircle,
    TrendingUp,
    CheckCircle2,
    Send,
    Phone,
    Bitcoin,
    ShieldCheck,
    Package,
    RefreshCw,
    Wallet,
    Info
} from "lucide-react"
import { toast } from "sonner"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"

type PayMethod = "bkash" | "nagad" | "crypto"

const METHOD_CONFIG: Record<PayMethod, {
    label: string
    color: string
    bg: string
    border: string
    ring: string
    icon: React.ReactNode
}> = {
    bkash: {
        label: "bKash",
        color: "text-[#E2136E]",
        bg: "bg-[#E2136E]/10",
        border: "border-[#E2136E]/30",
        ring: "ring-[#E2136E]",
        icon: <Phone className="size-6 text-[#E2136E]" />,
    },
    nagad: {
        label: "Nagad",
        color: "text-[#F7941D]",
        bg: "bg-[#F7941D]/10",
        border: "border-[#F7941D]/30",
        ring: "ring-[#F7941D]",
        icon: <Phone className="size-6 text-[#F7941D]" />,
    },
    crypto: {
        label: "Crypto (USDT)",
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/30",
        ring: "ring-emerald-500",
        icon: <Bitcoin className="size-6 text-emerald-500" />,
    },
}

/** Format BDT amount */
function bdtFormat(amount: number) {
    return `৳ ${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/** Format USDT amount */
function usdtFormat(amount: number) {
    return `${amount.toFixed(4)} USDT`
}

export default function MerchantPaymentPage() {
    const params = useParams()
    const router = useRouter()
    const orderId = params.id as string

    const [order, setOrder] = React.useState<Order | null>(null)
    const [settings, setSettings] = React.useState<any>(null)
    const [loading, setLoading] = React.useState(true)
    const [submitting, setSubmitting] = React.useState(false)
    const [submitted, setSubmitted] = React.useState(false)

    const [paymentMethod, setPaymentMethod] = React.useState<PayMethod>("bkash")
    const [txId, setTxId] = React.useState("")
    const [senderDetails, setSenderDetails] = React.useState("")

    // Live USDT → BDT exchange rate
    const usdtRate = settings?.usdtToBdtRate || 110;

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [orderRes, settingsRes] = await Promise.all([
                    fetch(`/api/merchant/orders/${orderId}`),
                    fetch(`/api/admin/settings`)
                ])
                if (orderRes.ok) {
                    const currentOrder = await orderRes.json()
                    if (currentOrder && !currentOrder.error) {
                        setOrder(currentOrder)
                    } else {
                        toast.error("Order not found")
                        router.push("/merchant/new-orders")
                    }
                } else {
                    toast.error("Order not found or access denied")
                    router.push("/merchant/new-orders")
                }
                if (settingsRes.ok) {
                    const data = await settingsRes.json();
                    setSettings(data);
                    
                    if (data.isBkashEnabled !== false) setPaymentMethod("bkash");
                    else if (data.isNagadEnabled !== false) setPaymentMethod("nagad");
                    else if (data.isUsdtEnabled !== false) setPaymentMethod("crypto");
                }
            } catch (error) {
                console.error("Failed to fetch payment data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [orderId, router])

    const getReceiverNumber = (): string => {
        if (!settings) return "—"
        if (paymentMethod === "bkash") return settings.bkashNumber || "Not configured"
        if (paymentMethod === "nagad") return settings.nagadNumber || "Not configured"
        if (paymentMethod === "crypto") return settings.adminWalletAddress || "Not configured"
        return "—"
    }

    const getMethodTypeStr = (): string => {
        if (!settings) return "Send Money"
        const typeMap: Record<string, string> = {
            SEND_MONEY: "Send Money",
            CASH_OUT: "Cash Out",
            PAYMENT: "Payment",
        }
        if (paymentMethod === "bkash") return typeMap[settings.bkashType] ?? "Send Money"
        if (paymentMethod === "nagad") return typeMap[settings.nagadType] ?? "Send Money"
        return "Send USDT"
    }

    // Order values are in BDT (primary currency).
    const getPaymentAmount = () => {
        if (!order) return { usdtDisplay: "—", usdtRaw: "", bdtDisplay: "—", bdtRaw: "" }
        const bdtAmount = order.totalAmount
        const usdtAmount = bdtAmount / usdtRate
        return {
            usdtDisplay: usdtFormat(usdtAmount),
            usdtRaw: usdtAmount.toFixed(4),
            bdtDisplay: bdtFormat(bdtAmount),
            bdtRaw: bdtAmount.toFixed(2),
        }
    }

    const getExpectedProfitDisplay = () => {
        if (!order) return { usdt: "—", bdt: "—" }
        const bdtProfit = order.expectedProfit
        const usdtProfit = bdtProfit / usdtRate
        return {
            usdt: usdtFormat(usdtProfit),
            bdt: bdtFormat(bdtProfit)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!txId.trim() || !senderDetails.trim()) {
            toast.error("Please enter both Transaction ID and Sender Details")
            return
        }

        const adminDetailsPayload = `Sent To: ${getReceiverNumber()}\nSent From: ${senderDetails.trim()}`;

        setSubmitting(true)
        try {
            const res = await fetch(`/api/merchant/orders/${orderId}/pay`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    paymentMethod,
                    txId: txId.trim(),
                    adminPaymentDetails: adminDetailsPayload,
                }),
            })
            if (res.ok) {
                setSubmitted(true)
                toast.success("Payment submitted successfully!")
                setTimeout(() => router.push("/merchant/orders"), 2500)
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to submit payment")
            }
        } catch {
            toast.error("An error occurred during submission")
        } finally {
            setSubmitting(false)
        }
    }

    const copyText = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast.success(`${label} copied!`)
    }

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4 animate-in fade-in duration-500">
                    <div className="size-14 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
                    <p className="text-muted-foreground font-medium tracking-tight">Initializing secure payment...</p>
                </div>
            </div>
        )
    }

    if (!order) return null

    if (submitted) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center p-4">
                <Card className="w-full max-w-md border-primary/20 shadow-2xl shadow-primary/5 animate-in zoom-in-95 duration-500 rounded-3xl">
                    <CardContent className="pt-12 pb-10 px-8 text-center space-y-6">
                        <div className="size-24 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
                            <CheckCircle2 className="size-12 text-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-bold tracking-tight text-foreground">Payment Received</h2>
                            <p className="text-muted-foreground text-sm">
                                Your transaction is securely logged and awaiting admin verification.
                                We'll process your profit shortly.
                            </p>
                        </div>
                        <div className="pt-4 flex justify-center">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 py-2 px-4 rounded-full">
                                <RefreshCw className="size-3 animate-spin" />
                                Redirecting to your orders...
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const cfg = METHOD_CONFIG[paymentMethod]
    const receiverNumber = getReceiverNumber()
    const payAmount = getPaymentAmount()
    const isCrypto = paymentMethod === "crypto"

    return (
        <div className="max-w-3xl mx-auto space-y-8 pb-32 px-4 sm:px-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header & Navigation */}
            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-xl hover:bg-muted/60 transition-colors border-border/50 shrink-0"
                >
                    <ArrowLeft className="size-5 text-muted-foreground" />
                </Button>
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Complete Payment</h1>
                    <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="inline-block size-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Awaiting Payment for Order <strong className="text-foreground tracking-widest font-mono select-all">#{order.id.slice(0, 8)}</strong>
                    </p>
                </div>
            </div>

            {/* Order Overview Card */}
            <Card className="rounded-3xl border-primary/10 shadow-xl shadow-primary/5 bg-gradient-to-br from-background via-background to-primary/[0.02] overflow-hidden">
                <CardContent className="p-0 sm:p-2">
                    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-6">
                        <div className="p-4 rounded-2xl bg-primary/10 ring-1 ring-primary/20 shrink-0">
                            <Package className="size-8 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
                            <p className="font-semibold text-lg text-foreground truncate">{order.productName}</p>
                            <p className="text-sm text-muted-foreground">Quantity: <span className="font-medium text-foreground">{order.quantity} units</span></p>
                        </div>
                        <div className="w-full sm:w-px sm:h-16 bg-border/50 hidden sm:block" />
                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 w-full sm:w-auto">
                            <div className="text-center sm:text-right shrink-0 bg-muted/30 sm:bg-transparent rounded-2xl p-4 sm:p-0 w-full sm:w-auto">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Total Paying Amount</p>
                                <p className="font-bold text-lg text-foreground tracking-tight">{isCrypto ? payAmount.usdtDisplay : payAmount.bdtDisplay}</p>
                            </div>
                            <div className="text-center sm:text-right shrink-0 bg-muted/30 sm:bg-transparent rounded-2xl p-4 sm:p-0 w-full sm:w-auto">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Total Profit</p>
                                <p className="font-bold text-2xl text-primary tracking-tight">{isCrypto ? getExpectedProfitDisplay().usdt : getExpectedProfitDisplay().bdt}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-6">
                {/* Step 1: Select Method */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 ring-1 ring-primary/20">1</div>
                        <h2 className="text-lg font-semibold tracking-tight">Select Payment Method</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pl-0 sm:pl-11">
                        {(Object.keys(METHOD_CONFIG) as PayMethod[]).map((method) => {
                            if (method === "bkash" && settings?.isBkashEnabled === false) return null;
                            if (method === "nagad" && settings?.isNagadEnabled === false) return null;
                            if (method === "crypto" && settings?.isUsdtEnabled === false) return null;

                            const m = METHOD_CONFIG[method]
                            const active = paymentMethod === method
                            return (
                                <button
                                    key={method}
                                    type="button"
                                    onClick={() => setPaymentMethod(method)}
                                    className={cn(
                                        "group relative flex flex-row sm:flex-col items-center sm:items-start sm:justify-center gap-4 sm:gap-3 p-4 sm:p-5 rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden",
                                        "border border-border/50 bg-card hover:bg-muted/30",
                                        active && `ring-2 ${m.ring} ring-offset-2 ring-offset-background border-transparent bg-background shadow-md`
                                    )}
                                >
                                    {active && (
                                        <div className={cn("absolute inset-0 opacity-10 pointer-events-none", m.bg)} />
                                    )}
                                    <div className={cn(
                                        "size-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110",
                                        m.bg,
                                        active ? "ring-1 ring-black/5 dark:ring-white/10 shadow-sm" : ""
                                    )}>
                                        {m.icon}
                                    </div>
                                    <div className="flex-1 text-left sm:text-center">
                                        <span className={cn(
                                            "text-base sm:text-sm font-semibold block transition-colors duration-200",
                                            active ? m.color : "text-foreground group-hover:text-primary"
                                        )}>
                                            {m.label}
                                        </span>
                                    </div>
                                    {active && (
                                        <CheckCircle2 className={cn("size-5 hidden sm:block absolute top-4 right-4", m.color)} />
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Step 2: Payment Details */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="size-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 ring-1 ring-primary/20">2</div>
                        <h2 className="text-lg font-semibold tracking-tight">
                            {isCrypto ? "Send USDT Funds" : `Complete ${cfg.label} Payment`}
                        </h2>
                    </div>

                    <div className="pl-0 sm:pl-11">
                        <Card className="rounded-3xl border-border/50 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
                            {!isCrypto && (
                                <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-4 flex items-start sm:items-center gap-3">
                                    <AlertCircle className="size-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
                                    <p className="text-sm text-amber-800 dark:text-amber-400/90 font-medium">
                                        Must use <strong className="font-bold underline">{getMethodTypeStr()}</strong>. Any other transaction type will be automatically rejected.
                                    </p>
                                </div>
                            )}

                            <CardContent className="p-6 sm:p-8 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Receiver Details */}
                                    <div className="space-y-3">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                            {isCrypto ? <Wallet className="size-4" /> : <Phone className="size-4" />}
                                            {isCrypto ? "Recipient Wallet Address" : `Recipient ${cfg.label} Number`}
                                        </Label>
                                        <div className={cn(
                                            "group relative flex items-center justify-between rounded-2xl p-4 border transition-colors",
                                            cfg.bg, cfg.border,
                                            "hover:border-opacity-50"
                                        )}>
                                            <span className={cn(
                                                "font-mono text-lg sm:text-xl font-bold break-all leading-tight pr-4 select-all",
                                                cfg.color
                                            )}>
                                                {receiverNumber}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="shrink-0 rounded-xl bg-background/50 backdrop-blur-sm hover:bg-background border-border/50 shadow-sm"
                                                onClick={() => copyText(receiverNumber, isCrypto ? "Wallet address" : "Number")}
                                                title="Copy to clipboard"
                                            >
                                                <Copy className={cn("size-4", cfg.color)} />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Amount Details */}
                                    <div className="space-y-3">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                            <Bitcoin className="size-4" />
                                            Required Amount
                                        </Label>
                                        <div className="flex items-center justify-between rounded-2xl p-4 bg-muted/40 border border-border/50 relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-muted/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <div className="relative z-10 space-y-1">
                                                <span className="font-bold text-2xl tracking-tight text-foreground flex items-baseline gap-2">
                                                    {isCrypto ? payAmount.usdtDisplay : payAmount.bdtDisplay}
                                                </span>
                                            </div>

                                            <div className="relative z-10 flex flex-col gap-2 shrink-0">
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    className="h-8 rounded-lg text-xs font-medium shadow-sm hover:shadow"
                                                    onClick={() => isCrypto ? copyText(payAmount.usdtRaw, "USDT Amount") : copyText(payAmount.bdtRaw, "BDT Amount")}
                                                >
                                                    <Copy className="size-3.5 mr-1.5 opacity-70" />
                                                    {isCrypto ? "Copy USDT" : "Copy BDT"}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Admin QR Code for crypto payments (Centered Layout) */}
                                {isCrypto && settings?.adminQrCodeUrl && (
                                    <div className="flex justify-center w-full pt-4 pb-2">
                                        <div className="flex flex-col items-center gap-3 rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-emerald-500/10 to-transparent p-5 sm:p-6 w-full max-w-sm">
                                            <div className="flex items-center gap-2">
                                                <div className="size-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                                                    <Wallet className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                </div>
                                                <p className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                                    Scan to Pay
                                                </p>
                                            </div>
                                            
                                            <div className="relative group p-3 bg-white rounded-2xl shadow-sm border border-emerald-100">
                                                <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl opacity-0 group-hover:opacity-20 transition duration-500 blur"></div>
                                                <NextImage
                                                    src={settings.adminQrCodeUrl}
                                                    alt="Admin crypto wallet QR code"
                                                    width={192}
                                                    height={192}
                                                    className="relative object-contain rounded-xl"
                                                />
                                            </div>
                                            
                                            <p className="text-xs font-medium text-emerald-600/70 text-center px-4">
                                                Scan with your Exchange or Wallet app to send funds instantly
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Divider */}
                                <div className="relative py-2">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-border/50 border-dashed" />
                                    </div>
                                    <div className="relative flex justify-center">
                                        <span className="bg-card px-3 text-xs text-muted-foreground flex items-center gap-2">
                                            <Info className="size-3.5" />
                                            Payment Instructions
                                        </span>
                                    </div>
                                </div>

                                {/* Step-by-step instructions */}
                                <div className="bg-muted/30 rounded-2xl p-5 border border-border/40">
                                    {isCrypto ? (
                                        <ol className="space-y-3">
                                            {[
                                                "Open your preferred Crypto Wallet (TRC20 or ERC20 network)",
                                                `Send exactly ${payAmount.usdtDisplay} to the address above`,
                                                "Wait for the transaction to be confirmed on the blockchain",
                                                "Copy the Transaction Hash (TxID) and paste it in the final step below",
                                            ].map((step, i) => (
                                                <li key={i} className="flex gap-4 items-start">
                                                    <span className="size-6 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0 shadow-sm border border-emerald-500/10">{i + 1}</span>
                                                    <span className="text-sm text-foreground/80 pt-0.5 leading-relaxed font-medium">{step}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    ) : (
                                        <ol className="space-y-3">
                                            {[
                                                `Open your ${cfg.label} application`,
                                                `Tap on "${getMethodTypeStr()}" option`,
                                                `Enter destination number: ${receiverNumber}`,
                                                `Enter exact amount: ${payAmount.bdtDisplay}`,
                                                `Confirm with your PIN`,
                                                `Copy the Transaction ID (TxID) from the confirmation screen and paste it below`,
                                            ].map((step, i) => (
                                                <li key={i} className="flex gap-4 items-start">
                                                    <span className={cn(
                                                        "size-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 shadow-sm border",
                                                        cfg.bg, cfg.color, cfg.border
                                                    )}>{i + 1}</span>
                                                    <span className="text-sm text-foreground/80 pt-0.5 leading-relaxed font-medium">{step}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Step 3: Submission */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="size-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 ring-1 ring-primary/20">3</div>
                        <h2 className="text-lg font-semibold tracking-tight">Verify Payment</h2>
                    </div>

                    <div className="pl-0 sm:pl-11">
                        <Card className="rounded-3xl border-border/50 shadow-sm bg-card relative overflow-hidden">
                            {/* Decorative gradient */}
                            <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                            <CardContent className="p-6 sm:p-8 space-y-6 relative z-10">
                                <div className="space-y-3">
                                    <Label htmlFor="txId" className="text-sm font-semibold text-foreground">
                                        Enter {cfg.label} Transaction ID (TxID)
                                    </Label>
                                    <div className="relative group">
                                        <Input
                                            id="txId"
                                            placeholder={isCrypto ? "e.g. 0x1a2b3c4d5e..." : "e.g. 8K02X4P9"}
                                            value={txId}
                                            onChange={(e) => setTxId(e.target.value)}
                                            className="h-14 text-lg font-mono tracking-wider border-border/60 bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all pr-12 rounded-xl"
                                            required
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity duration-300">
                                            {txId.length > 5 ? (
                                                <CheckCircle2 className="size-5 text-emerald-500 animate-in zoom-in" />
                                            ) : (
                                                <ShieldCheck className="size-5 text-muted-foreground/30" />
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mb-4">
                                        <Info className="size-3" />
                                        Please double-check the TxID before submitting to avoid delays.
                                    </p>
                                </div>

                                <div className="space-y-3 mt-4">
                                    <Label htmlFor="senderDetails" className="text-sm font-semibold text-foreground">
                                        Your {isCrypto ? "Wallet Address" : `${cfg.label} Number`} (Sender)
                                    </Label>
                                    <Input
                                        id="senderDetails"
                                        placeholder={isCrypto ? "e.g. Txyz123..." : "e.g. 017..."}
                                        value={senderDetails}
                                        onChange={(e) => setSenderDetails(e.target.value)}
                                        className="h-14 text-lg font-mono tracking-wider border-border/60 bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all rounded-xl"
                                        required
                                    />
                                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                        <Info className="size-3" />
                                        Enter the number or wallet address you sent the funds from.
                                    </p>
                                </div>

                                {/* Order Summary Confirmation */}
                                <div className="rounded-2xl bg-muted/30 p-4 border border-border/40 space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">Total Sent</span>
                                        <span className="font-semibold text-foreground">
                                            {isCrypto ? payAmount.usdtDisplay : payAmount.bdtDisplay}
                                        </span>
                                    </div>
                                    <Separator className="bg-border/50" />
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium text-foreground flex items-center gap-2">
                                            <TrendingUp className="size-4 text-primary" />
                                            Expected Profit
                                        </span>
                                        <span className="font-bold text-primary text-base">
                                            {isCrypto ? getExpectedProfitDisplay().usdt : getExpectedProfitDisplay().bdt}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={submitting || !txId.trim() || !senderDetails.trim()}
                                    className="w-full h-14 text-base font-bold tracking-wide rounded-2xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all gap-2 relative overflow-hidden group"
                                >
                                    <div className="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                                    {submitting ? (
                                        <>
                                            <div className="size-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                                            Confirming Payment...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="size-5" />
                                            Submit Payment for Verification
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </form>
            </div>

            {/* Tailwind Shimmer Keyframes */}
            <style jsx global>{`
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </div>
    )
}
