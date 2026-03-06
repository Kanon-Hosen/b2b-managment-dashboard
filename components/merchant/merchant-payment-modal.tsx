"use client"

import * as React from "react"
import Image from "next/image"
import { Check, Copy, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import type { Order } from "@/lib/types"

interface MerchantPaymentModalProps {
    order: Order | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (orderId: string, txId: string) => void
}

export function MerchantPaymentModal({
    order,
    open,
    onOpenChange,
    onSuccess,
}: MerchantPaymentModalProps) {
    const [txId, setTxId] = React.useState("")
    const [copied, setCopied] = React.useState(false)

    // Demo admin wallet address - usually this would come from global settings or admin profile
    const adminWallet = "bc1qar0srrr7uw94546g69kkv0r82vgyjrcx8g6e42"

    const handleCopy = () => {
        navigator.clipboard.writeText(adminWallet)
        setCopied(true)
        toast.success("Address copied to clipboard")
        setTimeout(() => setCopied(false), 2000)
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!txId.trim()) {
            toast.error("Please enter a transaction ID")
            return
        }
        if (order) {
            onSuccess(order.id, txId)
            setTxId("")
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Complete Payment</DialogTitle>
                    <DialogDescription>
                        Send the payment to the address below and provide your Transaction ID for verification.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="flex flex-col items-center gap-4 p-4 bg-muted/30 rounded-lg border border-border/50">
                        {/* Placeholder for QR Code - In a real app we'd generate this or use a static asset */}
                        <div className="relative size-48 bg-white p-2 rounded-md shadow-sm flex items-center justify-center border border-border/20">
                            <div className="text-center space-y-2">
                                <div className="size-32 bg-slate-100 rounded flex items-center justify-center border-2 border-dashed border-slate-300 mx-auto">
                                    <span className="text-[10px] text-muted-foreground font-medium uppercase">QR Code Placeholder</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-center space-y-1 w-full">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Bitcoin (BTC) Network
                            </p>
                            <div className="flex items-center gap-2 group bg-background p-2 rounded border border-border">
                                <code className="text-[10px] sm:text-xs truncate flex-1 font-mono">
                                    {adminWallet}
                                </code>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-7 shrink-0"
                                    onClick={handleCopy}
                                >
                                    {copied ? <Check className="size-3 text-green-500" /> : <Copy className="size-3" />}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="txId">Transaction ID (TxID)</Label>
                            <Input
                                id="txId"
                                placeholder="Enter your transaction hash or ID"
                                value={txId}
                                onChange={(e) => setTxId(e.target.value)}
                                required
                            />
                            <p className="text-[10px] text-muted-foreground flex items-start gap-1">
                                <Info className="size-3 mt-0.5 shrink-0" />
                                Paste the ID you received after completing the manual payment.
                                Admin will verify this ID to approve your order.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            Confirm Order
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
