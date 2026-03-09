"use client"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import type { OrderStatus, WithdrawalStatus, MerchantStatus } from "@/lib/types"
import {
  ORDER_STATUS_CONFIG,
  WITHDRAWAL_STATUS_CONFIG,
  MERCHANT_STATUS_CONFIG,
} from "@/lib/constants"

interface StatusBadgeProps {
  status: OrderStatus | WithdrawalStatus | MerchantStatus
  type: "order" | "withdrawal" | "merchant"
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const config =
    type === "order"
      ? ORDER_STATUS_CONFIG[status as OrderStatus]
      : type === "withdrawal"
        ? WITHDRAWAL_STATUS_CONFIG[status as WithdrawalStatus]
        : MERCHANT_STATUS_CONFIG[status.toLowerCase() as keyof typeof MERCHANT_STATUS_CONFIG]

  if (!config) return null

  return (
    <Badge
      variant="outline"
      className={cn("text-[11px] font-medium", config.className)}
    >
      {config.label}
    </Badge>
  )
}
