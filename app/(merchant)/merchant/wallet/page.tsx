"use client"

import * as React from "react"
import { PageHeader, formatCurrency, formatDate } from "@/components/shared/data-table-toolbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Wallet, ArrowUpRight, ArrowDownRight, Clock, Activity, Coins } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

// Mock data until API is wired up
const MOCK_WALLET = {
    currentBalance: 5420.00,
    totalEarnings: 12500.00,
    pendingEarnings: 850.00,
    withdrawnAmount: 6230.00,
}

const MOCK_HISTORY = [
    { id: "TX-001", type: "earned", amount: 125.00, desc: "Profit from Order #ORD-001", date: "2026-03-06T14:30:00Z", status: "COMPLETED" },
    { id: "TX-002", type: "withdrawn", amount: 500.00, desc: "Withdrawal to Binance (TRC20)", date: "2026-03-05T09:15:00Z", status: "COMPLETED" },
    { id: "TX-003", type: "earned", amount: 45.00, desc: "Profit from Order #ORD-042", date: "2026-03-04T16:45:00Z", status: "COMPLETED" },
    { id: "TX-004", type: "pending", amount: 210.00, desc: "Pending Profit from Order #ORD-055", date: "2026-03-06T10:00:00Z", status: "PENDING" },
]

export default function MerchantWalletPage() {
    const router = useRouter()

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <PageHeader
                    title="My Wallet"
                    description="Manage your earnings, view history, and request withdrawals"
                />
                <Button
                    onClick={() => router.push("/merchant/withdrawals")}
                    className="w-full md:w-auto gap-2 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-bold tracking-wide"
                >
                    <ArrowUpRight className="size-4" />
                    Request Withdrawal
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-primary text-primary-foreground border-primary shadow-xl shadow-primary/20 overflow-hidden relative">
                    <div className="absolute -right-6 -top-6 opacity-10">
                        <Wallet className="size-32" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest opacity-80">Current Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black tracking-tighter">
                            {formatCurrency(MOCK_WALLET.currentBalance)}
                        </div>
                        <p className="text-xs font-semibold opacity-80 mt-2">Available for withdrawal</p>
                    </CardContent>
                </Card>

                <Card className="border-border/60 bg-muted/10 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Earnings</CardTitle>
                        <div className="p-2 bg-success/10 text-success rounded-lg">
                            <Coins className="size-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black">{formatCurrency(MOCK_WALLET.totalEarnings)}</div>
                        <p className="text-xs text-muted-foreground font-medium mt-1">Lifetime profit</p>
                    </CardContent>
                </Card>

                <Card className="border-border/60 bg-muted/10 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Pending</CardTitle>
                        <div className="p-2 bg-warning/10 text-warning-foreground rounded-lg">
                            <Clock className="size-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black">{formatCurrency(MOCK_WALLET.pendingEarnings)}</div>
                        <p className="text-xs text-muted-foreground font-medium mt-1">In processing orders</p>
                    </CardContent>
                </Card>

                <Card className="border-border/60 bg-muted/10 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Withdrawn</CardTitle>
                        <div className="p-2 bg-info/10 text-info-foreground rounded-lg">
                            <ArrowUpRight className="size-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black">{formatCurrency(MOCK_WALLET.withdrawnAmount)}</div>
                        <p className="text-xs text-muted-foreground font-medium mt-1">Total successfully withdrawn</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-border/60 shadow-sm">
                <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
                    <div className="flex items-center gap-2">
                        <Activity className="size-5 text-primary" />
                        <div>
                            <CardTitle>Transaction History</CardTitle>
                            <CardDescription>Recent wallet activity including earnings and withdrawals</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border/40">
                        {MOCK_HISTORY.map((tx) => (
                            <div key={tx.id} className="p-4 hover:bg-muted/10 transition-colors flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${tx.type === 'earned' ? 'bg-success/10 text-success' :
                                            tx.type === 'withdrawn' ? 'bg-destructive/10 text-destructive' :
                                                'bg-warning/10 text-warning-foreground'
                                        }`}>
                                        {tx.type === 'earned' ? <ArrowDownRight className="size-5" /> :
                                            tx.type === 'withdrawn' ? <ArrowUpRight className="size-5" /> :
                                                <Clock className="size-5" />}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{tx.desc}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-muted-foreground font-mono bg-muted/50 px-1.5 py-0.5 rounded">{tx.id}</span>
                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Clock className="size-3" /> {formatDate(tx.date)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`font-black text-base ${tx.type === 'earned' ? 'text-success' :
                                            tx.type === 'withdrawn' ? 'text-foreground' :
                                                'text-warning-foreground'
                                        }`}>
                                        {tx.type === 'earned' || tx.type === 'pending' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </p>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">
                                        {tx.status}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
