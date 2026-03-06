"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, Package, ArrowRight, TrendingUp, History, Info, Sparkles, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader, formatCurrency, formatDate } from "@/components/shared/data-table-toolbar"
import { MOCK_ORDERS } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"

export default function MerchantOrderDetailsSearchPage() {
    const [orderId, setOrderId] = React.useState("")
    const router = useRouter()

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (orderId.trim()) {
            router.push(`/merchant/orders/${orderId.trim()}`)
        }
    }

    const recentOrders = React.useMemo(() => {
        return MOCK_ORDERS.filter(o => o.merchantId === "M-001").slice(0, 4)
    }, [])

    return (
        <div className="max-w-4xl mx-auto py-12 px-4 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-all font-black px-4 py-1.5 uppercase tracking-widest text-[10px] shadow-sm">
                    <Sparkles className="mr-2 size-3" /> Merchant Portal v2.0
                </Badge>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">Track Your Shipments</h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto font-medium">
                    Enter your order ID below to access real-time status updates, financial breakdowns, and payment history.
                </p>
            </div>

            {/* Premium Search Port - Glassmorphism */}
            <Card className="relative overflow-hidden border-primary/20 bg-background/60 backdrop-blur-xl shadow-2xl shadow-primary/5 group">
                <div className="absolute top-0 right-0 p-8 opacity-5 -mr-8 -mt-8 rotate-12 transition-transform group-hover:rotate-0 duration-500">
                    <Search className="size-48" />
                </div>
                <CardHeader className="relative z-10 pb-2">
                    <CardTitle className="text-xl font-black flex items-center gap-2">
                        <Search className="size-5 text-primary" /> Global Order Search
                    </CardTitle>
                    <CardDescription className="text-sm font-medium">Instantly locate any order across the secure network.</CardDescription>
                </CardHeader>
                <CardContent className="relative z-10 pt-4">
                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                            <Input
                                placeholder="e.g. ORD-012345"
                                className="pl-12 h-14 text-lg font-bold bg-muted/30 border-border/60 focus-visible:ring-primary/20 shadow-inner rounded-xl"
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="h-14 px-10 font-black text-lg shadow-xl shadow-primary/15 transition-all hover:scale-[1.02] active:scale-[0.98] rounded-xl">
                            Locate Order
                        </Button>
                    </form>
                    <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">
                        <span className="flex items-center gap-1.5"><History className="size-3.5" /> Recent Queries</span>
                        <div className="flex gap-2">
                            <Badge variant="outline" className="cursor-pointer hover:bg-primary/5 transition-colors border-border/80">ORD-001</Badge>
                            <Badge variant="outline" className="cursor-pointer hover:bg-primary/5 transition-colors border-border/80">ORD-007</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
                {/* Recent Orders List */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                            <History className="size-4 text-primary" /> Active History
                        </h3>
                    </div>
                    <div className="grid gap-4">
                        {recentOrders.map((order) => (
                            <div
                                key={order.id}
                                className="group relative flex items-center justify-between p-4 rounded-2xl bg-muted/40 border border-border/60 hover:bg-primary/[0.03] hover:border-primary/20 cursor-pointer transition-all duration-300"
                                onClick={() => router.push(`/merchant/orders/${order.id}`)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="size-12 rounded-xl bg-background border border-border/80 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                                        <Package className="size-6 text-primary/70" />
                                    </div>
                                    <div>
                                        <p className="font-black text-base text-foreground group-hover:text-primary transition-colors">{order.id}</p>
                                        <p className="text-xs text-muted-foreground font-medium">{formatDate(order.createdAt)}</p>
                                    </div>
                                </div>
                                <div className="text-right flex items-center gap-4">
                                    <div className="hidden sm:block">
                                        <p className="font-black text-sm">{formatCurrency(order.totalAmount)}</p>
                                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter truncate max-w-[100px]">{order.productName}</p>
                                    </div>
                                    <div className="size-8 rounded-full bg-background border border-border/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 group-hover:shadow-md">
                                        <ArrowRight className="size-4 text-primary" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Helpful Tips / Info */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2 px-1">
                        <Info className="size-4 text-primary" /> Platform Insights
                    </h3>
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10 flex gap-4 transition-all hover:bg-primary/[0.07]">
                            <div className="p-2.5 rounded-xl bg-background border border-primary/20 h-fit shadow-inner">
                                <TrendingUp className="size-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-black text-sm text-primary/80 uppercase tracking-tight">Real-time Margin Tracking</p>
                                <p className="text-xs text-muted-foreground leading-relaxed mt-1 font-medium">Click on any completed order to see a detailed breakdown of your net profit and platform fees.</p>
                            </div>
                        </div>

                        <div className="p-5 rounded-2xl border border-border/60 flex gap-4 transition-all hover:border-primary/20 hover:bg-muted/30">
                            <div className="p-2.5 rounded-xl bg-muted/40 border border-border h-fit">
                                <Smartphone className="size-5 text-muted-foreground" />
                            </div>
                            <div>
                                <p className="font-black text-sm text-foreground/80 uppercase tracking-tight">Rapid TxID Verification</p>
                                <p className="text-xs text-muted-foreground leading-relaxed mt-1 font-medium">Submit your transaction hash immediately after payment for prioritized processing within 15 minutes.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
