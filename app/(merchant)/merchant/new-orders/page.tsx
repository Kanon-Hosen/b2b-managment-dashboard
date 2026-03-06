"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import type { Order } from "@/lib/types"
import { PageHeader, formatCurrency } from "@/components/shared/data-table-toolbar"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, TrendingUp, Package, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

export default function MerchantNewOrdersPage() {
    const [availableOrders, setAvailableOrders] = React.useState<Order[]>([])
    const [loading, setLoading] = React.useState(true)
    const router = useRouter()

    const fetchAvailableOrders = async () => {
        try {
            setLoading(true)
            const res = await fetch("/api/merchant/orders/available")
            if (res.ok) {
                const data = await res.json()
                setAvailableOrders(data)
            }
        } catch (error) {
            console.error("Failed to fetch available orders:", error)
        } finally {
            setLoading(false)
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
            <PageHeader
                title="New Orders"
                description="Claim today's available orders. Note: Quantities are fixed."
            />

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
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Required Quantity</p>
                                            <p className="text-sm font-bold flex items-center gap-1.5">
                                                <Package className="size-3.5 text-primary" />
                                                {order.quantity} Units
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Your Profit</p>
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
                                            className="rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-105 active:scale-95 transition-all gap-2"
                                        >
                                            Order Now
                                            <ArrowRight className="size-4" />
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
