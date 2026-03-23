"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import type { Order } from "@/lib/types"
import { PageHeader, formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, TrendingUp, Package, ArrowRight, RefreshCw, Tag, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"

export default function MerchantNewOrdersPage() {
    const [availableOrders, setAvailableOrders] = React.useState<Order[]>([])
    const [loading, setLoading] = React.useState(true)
    const [isRefreshing, setIsRefreshing] = React.useState(false)
    const [kycStatus, setKycStatus] = React.useState<string>("PENDING")
    const router = useRouter()

    const fetchAvailableOrders = async (isManualRefresh = false) => {
        try {
            if (isManualRefresh) {
                setIsRefreshing(true)
            } else {
                setLoading(true)
            }
            const [res, profileRes] = await Promise.all([
                fetch("/api/merchant/orders/available"),
                fetch("/api/merchant/profile")
            ])
            
            if (res.ok) {
                const data = await res.json()
                setAvailableOrders(data)
            }

            if (profileRes.ok) {
                const profileData = await profileRes.json()
                setKycStatus(profileData.kycStatus)
            }
        } catch (error) {
            console.error("Failed to fetch available orders:", error)
        } finally {
            setLoading(false)
            setIsRefreshing(false)
        }
    }

    React.useEffect(() => {
        fetchAvailableOrders()
    }, [])

    const handleTakeOrder = (id: string) => {
        router.push(`/merchant/orders/${id}/pay`)
    }

    return (
        <div className="space-y-6 pb-20">
            {kycStatus !== "APPROVED" && (
                <Card className="border-none shadow-xl bg-gradient-to-r from-amber-500/90 to-orange-600/90 backdrop-blur-md text-white overflow-hidden rounded-3xl">
                    <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
                        <div className="size-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 border border-white/30 skew-x-[-10deg]">
                            <ShieldAlert className="size-7 skew-x-[10deg]" />
                        </div>
                        <div className="space-y-1 flex-1 text-center sm:text-left">
                            <h2 className="text-lg font-black italic tracking-tight uppercase">Identity Verification Required</h2>
                            <p className="text-white/80 font-bold text-xs leading-relaxed italic">
                                Your KYC certification is currently {kycStatus === "NOT_SUBMITTED" ? "not started" : kycStatus.toLowerCase()}. Please complete your identity verification to enable order placement and profit generation.
                            </p>
                        </div>
                        <Button 
                            asChild
                            variant="outline" 
                            className="bg-white/10 hover:bg-white text-white hover:text-orange-700 border-white/20 font-black rounded-xl h-12 px-8"
                        >
                            <Link href="/merchant/kyc">START VERIFICATION</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <PageHeader
                    title="New Orders"
                    description="Claim today's available orders. Note: Quantities are fixed."
                />
                <Button
                    variant="outline"
                    onClick={() => fetchAvailableOrders(true)}
                    disabled={isRefreshing || loading}
                    className="gap-2 shadow-sm border-border/60 hover:bg-primary/5 hover:text-primary transition-all w-full sm:w-auto"
                >
                    <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <p className="text-muted-foreground">Loading available orders...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableOrders.length > 0 ? (
                        availableOrders.map((order) => (
                            <Card key={order.id} className="group overflow-hidden border-border/60 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5">
                                <div className="bg-primary/[0.03] p-5 border-b border-border/60 group-hover:bg-primary/[0.05] transition-colors">
                                    <div className="flex items-center justify-between mb-3">
                                        <Badge variant="outline" className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 border-primary/20 bg-primary/10 text-primary">
                                            Available Today
                                        </Badge>
                                        <span className="text-[10px] text-muted-foreground font-mono">
                                            #{order.id.slice(0, 8)}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-black tracking-tight mb-3 group-hover:text-primary transition-colors">
                                        {order.productName}
                                    </h3>
                                </div>

                                <CardContent className="p-5 space-y-4">
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        <div className="space-y-1 p-2.5 rounded-lg bg-background border border-border/50">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Quantity</p>
                                            <p className="text-sm font-bold flex items-center gap-1.5">
                                                <Package className="size-3.5 text-primary" />
                                                {order.quantity}
                                            </p>
                                        </div>
                                        <div className="space-y-1 p-2.5 rounded-lg bg-background border border-border/50">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Unit Price</p>
                                            <p className="text-sm font-bold flex items-center gap-1.5">
                                                <Tag className="size-3.5 text-primary" />
                                                {formatCurrency(order.unitPrice)}
                                            </p>
                                        </div>
                                        <div className="space-y-1 p-2.5 rounded-lg bg-primary/5 border border-primary/20 col-span-2 md:col-span-1">
                                            <p className="text-[10px] uppercase font-bold text-primary/80 tracking-tighter">Your Profit</p>
                                            <p className="text-sm font-bold text-primary flex items-center gap-1.5">
                                                <TrendingUp className="size-3.5" />
                                                {formatCurrency(order.expectedProfit)}
                                            </p>
                                        </div>
                                    </div>

                                    <Separator className="opacity-50" />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Total Investment</p>
                                            <p className="text-base font-black">{formatCurrency(order.totalAmount)}</p>
                                        </div>
                                        <Button
                                            onClick={() => handleTakeOrder(order.id)}
                                            disabled={kycStatus !== "APPROVED"}
                                            className="rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-105 active:scale-95 transition-all gap-2"
                                        >
                                            {kycStatus === "APPROVED" ? (
                                                <>
                                                    Order Now
                                                    <ArrowRight className="size-4" />
                                                </>
                                            ) : (
                                                <>
                                                    KYC Required
                                                    <ShieldAlert className="size-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full py-20 bg-muted/20 border border-dashed border-border/60 rounded-3xl flex flex-col items-center justify-center text-center">
                            <div className="size-16 rounded-full bg-background flex items-center justify-center mb-4 shadow-sm border border-border/40">
                                <ShoppingCart className="size-8 text-muted-foreground opacity-20" />
                            </div>
                            <h3 className="text-xl font-black mb-1">No Orders Available</h3>
                            <p className="text-sm text-muted-foreground max-w-[320px]">
                                All of today's available orders have been claimed by other merchants. Check back tomorrow!
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
