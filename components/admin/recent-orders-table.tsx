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
          <TableHead className="hidden sm:table-cell">Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium text-foreground">
              {order.id}
            </TableCell>
            <TableCell>{order.merchantName}</TableCell>
            <TableCell className="font-medium">
              {formatCurrency(order.totalAmount)}
            </TableCell>
            <TableCell>
              <StatusBadge status={order.status} type="order" />
            </TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">
              {formatDate(order.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
