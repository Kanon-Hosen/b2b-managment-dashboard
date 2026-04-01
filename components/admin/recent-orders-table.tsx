"use client"

import type { Order } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  formatCurrency,
  formatDate,
} from "@/components/shared/data-table-toolbar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export function RecentOrdersTable({ orders, mode = "admin" }: { orders: Order[], mode?: "admin" | "merchant" }) {
  const isAdmin = mode === "admin"

  const renderMerchantName = (order: Order) => {
    const merchant = (order as any).merchant
    if (merchant) {
      return merchant.name || order.merchantName
    }
    if (order.allowedMerchants && order.allowedMerchants.length > 0) {
      return (
        <Badge variant="outline" className="text-[10px] h-4 px-1.5 bg-warning/10 text-warning border-warning/20">
          Targeted ({order.allowedMerchants.length})
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="text-[10px] h-4 px-1.5 bg-primary/5 text-primary border-primary/20">
        Global Pool
      </Badge>
    )
  }
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/40 shadow-sm bg-card/50 backdrop-blur-sm">
      <div className="overflow-x-auto scrollbar-none hover:scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary/10">
        <Table className="min-w-[650px] sm:min-w-[800px]">
      <TableHeader>
          <TableRow className="bg-muted/30 border-b border-border/40">
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Order ID</TableHead>
            {isAdmin ? (
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Merchant</TableHead>
            ) : (
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Product</TableHead>
            )}
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Amount</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Status</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Date</TableHead>
          </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id} className="hover:bg-muted/20 transition-colors border-b border-border/20 last:border-0">
            <TableCell className="py-4 font-medium text-foreground">
              <span className="font-mono text-[10px] sm:text-xs bg-muted/30 px-2 py-1 rounded-md">{order.id.slice(0, 8)}</span>
            </TableCell>
            {isAdmin ? (
              <TableCell className="py-4 font-bold text-xs">
                {renderMerchantName(order)}
              </TableCell>
            ) : (
              <TableCell className="py-4 font-black text-[10px] sm:text-xs max-w-[120px] sm:max-w-[200px] truncate">{order.productName}</TableCell>
            )}
            <TableCell className="py-4 font-black text-[10px] sm:text-xs">
              <span className="text-primary/70 mr-0.5">৳</span>
              {order.totalAmount.toLocaleString()}
            </TableCell>
            <TableCell className="py-4">
              <StatusBadge status={order.status} type="order" />
            </TableCell>
            <TableCell className="py-4 text-[10px] text-muted-foreground font-medium">
              {formatDate(order.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
        </Table>
      </div>
    </div>
  )
}
