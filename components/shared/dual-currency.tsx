"use client"

import { useSettings } from "@/contexts/settings-context"

interface DualCurrencyProps {
    /** Amount in BDT */
    amount: number
    /** Optional override for exchange rate — defaults to global settings rate */
    rate?: number
    /** Size variant */
    size?: "sm" | "md" | "lg" | "xl"
    className?: string
}

/**
 * Shows an amount in BDT (primary) with USDT equivalent (secondary) — consistent across all pages.
 * Reads the exchange rate from SettingsContext automatically.
 *
 * Usage: <DualCurrency amount={order.totalAmount} />
 */
export function DualCurrency({ amount, rate: rateProp, size = "md", className = "" }: DualCurrencyProps) {
    const { usdtToBdtRate } = useSettings()
    const rate = rateProp ?? usdtToBdtRate
    const bdtStr = `৳${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    const usdtStr = `≈ ${(amount / rate).toFixed(4)} USDT`

    const primaryClass = {
        sm: "text-sm font-bold",
        md: "text-base font-black",
        lg: "text-2xl font-black",
        xl: "text-4xl font-black",
    }[size]

    const secondaryClass = {
        sm: "text-[10px]",
        md: "text-xs",
        lg: "text-sm",
        xl: "text-base",
    }[size]

    return (
        <span className={`inline-flex flex-col leading-tight ${className}`}>
            <span className={primaryClass}>{bdtStr}</span>
            <span className={`${secondaryClass} text-muted-foreground font-medium`}>{usdtStr}</span>
        </span>
    )
}

/**
 * Inline version — shows BDT and USDT on the same line.
 * Usage: <DualCurrencyInline amount={order.totalAmount} />
 */
export function DualCurrencyInline({ amount, rate: rateProp, className = "" }: DualCurrencyProps) {
    const { usdtToBdtRate } = useSettings()
    const rate = rateProp ?? usdtToBdtRate
    const bdtStr = `৳${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    const usdtStr = `≈ ${(amount / rate).toFixed(4)} USDT`

    return (
        <span className={`inline-flex items-baseline gap-2 ${className}`}>
            <span className="font-black">{bdtStr}</span>
            <span className="text-xs text-muted-foreground font-medium">{usdtStr}</span>
        </span>
    )
}
