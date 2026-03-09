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

export function RecentOrdersTable({ orders }: { orders: Order[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order ID</TableHead>
          <TableHead>Merchant</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium text-foreground">
              <span className="font-mono text-xs">{order.id.slice(0, 8)}</span>
            </TableCell>
            <TableCell>{order.merchantName}</TableCell>
            <TableCell className="font-medium">
              {formatCurrency(order.totalAmount)}
            </TableCell>
            <TableCell>
              <StatusBadge status={order.status} type="order" />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(order.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
