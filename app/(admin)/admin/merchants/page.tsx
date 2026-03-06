"use client"

import * as React from "react"
import { MERCHANT_STATUS_CONFIG } from "@/lib/constants"
import type { MerchantStatus, Merchant } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  EmptyState,
  formatCurrency,
} from "@/components/shared/data-table-toolbar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Plus, Store, Eye, Ban, CheckCircle, UserCheck, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { createMerchantAction, getMerchantsAction } from "@/lib/actions/merchant"
import { Badge } from "@/components/ui/badge"

export default function AdminMerchantsPage() {
  const [merchants, setMerchants] = React.useState<Merchant[]>([])
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [sourceFilter, setSourceFilter] = React.useState("all")
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const fetchMerchants = React.useCallback(async () => {
    setIsLoading(true)
    const result = await getMerchantsAction()
    if (result.merchants) {
      // @ts-ignore - mapping prisma user to merchant type
      setMerchants(result.merchants.map(m => ({
        ...m,
        createdAt: m.createdAt.toISOString()
      })))
    } else {
      toast.error("Failed to load merchants")
    }
    setIsLoading(false)
  }, [])

  React.useEffect(() => {
    fetchMerchants()
  }, [fetchMerchants])

  const filteredMerchants = React.useMemo(() => {
    return merchants.filter((merchant) => {
      const matchesSearch =
        merchant.name.toLowerCase().includes(search.toLowerCase()) ||
        merchant.email.toLowerCase().includes(search.toLowerCase())
      const matchesStatus =
        statusFilter === "all" || merchant.status === statusFilter
      const matchesSource =
        sourceFilter === "all" ||
        (sourceFilter === "manual" && merchant.isManual) ||
        (sourceFilter === "registered" && !merchant.isManual)

      return matchesSearch && matchesStatus && matchesSource
    })
  }, [merchants, search, statusFilter, sourceFilter])

  const statusOptions = Object.entries(MERCHANT_STATUS_CONFIG).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  )

  const handleCreateMerchant = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const result = await createMerchantAction(formData)

    if (result.success) {
      toast.success("Merchant created successfully")
      setIsAddOpen(false)
      fetchMerchants()
    } else {
      toast.error(result.error || "Failed to create merchant")
    }
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Merchant Management" description="Manage registered and manually created merchants">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Add Merchant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Merchant</DialogTitle>
              <DialogDescription>
                Create a new merchant account manually. They will be able to log in and manage their orders.
              </DialogDescription>
            </DialogHeader>
            <form className="space-y-4 py-4" onSubmit={handleCreateMerchant}>
              <div className="space-y-2">
                <Label htmlFor="name">Business Name</Label>
                <Input id="name" name="name" placeholder="Acme Corp" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="merchant@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Merchant"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card className="border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <DataTableToolbar
                searchPlaceholder="Search merchants..."
                searchValue={search}
                onSearchChange={setSearch}
                filterOptions={statusOptions}
                filterValue={statusFilter}
                onFilterChange={setStatusFilter}
                filterLabel="Status"
              />
              <div className="flex items-center gap-2">
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="w-[180px] bg-card">
                    <SelectValue placeholder="Creation Source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="manual">Manually Created</SelectItem>
                    <SelectItem value="registered">Self Registered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <div className="text-muted-foreground">Loading merchants...</div>
              </div>
            ) : filteredMerchants.length === 0 ? (
              <EmptyState
                title="No merchants found"
                description="Try adjusting your search or filter criteria."
                icon={Store}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Merchant</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">Orders</TableHead>
                    <TableHead className="hidden lg:table-cell">Balance</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMerchants.map((merchant) => (
                    <TableRow key={merchant.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                            {merchant.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">
                              {merchant.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground md:hidden">
                              {merchant.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {merchant.email}
                      </TableCell>
                      <TableCell>
                        {merchant.isManual ? (
                          <Badge variant="outline" className="gap-1 border-primary/20 bg-primary/5 text-primary">
                            <UserPlus className="size-3" />
                            Manual
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <UserCheck className="size-3" />
                            Registered
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={merchant.status as MerchantStatus}
                          type="merchant"
                        />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {merchant.totalOrders}
                      </TableCell>
                      <TableCell className="hidden font-medium lg:table-cell">
                        {formatCurrency(merchant.balance)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8">
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 size-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                toast.success(`${merchant.name} approved`)
                              }
                            >
                              <CheckCircle className="mr-2 size-4" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() =>
                                toast.error(`${merchant.name} blocked`)
                              }
                            >
                              <Ban className="mr-2 size-4" />
                              Block
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
