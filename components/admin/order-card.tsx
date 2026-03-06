"use client"

import * as React from "react"
import { MoreHorizontal, Edit, Trash2, ExternalLink } from "lucide-react"
import type { Order, OrderStatus } from "@/lib/types"
import { ORDER_STATUS_CONFIG } from "@/lib/constants"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { formatCurrency, formatDate } from "@/components/shared/data-table-toolbar"
import { StatusBadge } from "@/components/shared/status-badge"

interface OrderCardProps {
    order: Order
    onEdit: (order: Order) => void
    onDelete: (id: string) => void
    onStatusChange: (id: string, status: OrderStatus) => void
    onViewDetails: (order: Order) => void
}

export function OrderCard({
    order,
    onEdit,
    onDelete,
    onStatusChange,
    onViewDetails,
}: OrderCardProps) {
    return (
        <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">{order.id}</span>
                            <StatusBadge status={order.status} type="order" />
                        </div>
                        <Badge variant="outline" className="text-[10px] px-1 h-4">
                            {order.merchantName}
                        </Badge>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => onViewDetails(order)}>
                                <ExternalLink className="mr-2 size-4" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onEdit(order)}>
                                <Edit className="mr-2 size-4" /> Edit Order
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => onDelete(order.id)}
                                className="text-destructive focus:text-destructive"
                            >
                                <Trash2 className="mr-2 size-4" /> Delete Order
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>

            <CardContent className="p-4 pt-2 flex-grow space-y-4 text-sm">
                <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase font-medium">Product</p>
                    <p className="font-semibold line-clamp-1">{order.productName}</p>
                    <p className="text-muted-foreground text-xs">
                        {order.quantity} x {formatCurrency(order.unitPrice)}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-muted-foreground text-xs uppercase font-medium">Total</p>
                        <p className="font-bold">{formatCurrency(order.totalAmount)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-xs uppercase font-medium">Profit</p>
                        <p className="font-bold text-primary">{formatCurrency(order.expectedProfit)}</p>
                    </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t">
                    <p className="text-muted-foreground text-xs uppercase font-medium">Quick Status Change</p>
                    <Select
                        defaultValue={order.status}
                        onValueChange={(value) => onStatusChange(order.id, value as OrderStatus)}
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(ORDER_STATUS_CONFIG).map(([value, config]) => (
                                <SelectItem key={value} value={value} className="text-xs">
                                    {config.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 text-[10px] text-muted-foreground flex justify-between items-center">
                <span>Created: {formatDate(order.createdAt)}</span>
                <Button
                    variant="link"
                    className="h-auto p-0 text-[10px]"
                    onClick={() => onViewDetails(order)}
                >
                    Details
                </Button>
            </CardFooter>
        </Card>
    )
}
