"use client"

import * as React from "react"
import { MERCHANT_STATUS_CONFIG } from "@/lib/constants"
import type { MerchantStatus, Merchant } from "@/lib/types"

import { StatCard } from "@/components/shared/stat-card"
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
import { MoreHorizontal, Plus, Store, Eye, Ban, CheckCircle, UserCheck, UserPlus, Users, Clock, ShieldAlert, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { createMerchantAction, getMerchantsAction, deleteMerchantAction } from "@/lib/actions/merchant"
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

  const statusOptions = [
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Pending Approvals" },
    { value: "BLOCKED", label: "Blocked Accounts" },
    { value: "REJECTED", label: "Rejected" },
  ]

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

  const [isDeleting, setIsDeleting] = React.useState<string | null>(null)

  const handleDeleteMerchant = async (merchantId: string) => {
    if (!confirm("Are you sure you want to delete this merchant? This action cannot be undone.")) {
      return
    }

    setIsDeleting(merchantId)
    const result = await deleteMerchantAction(merchantId)

    if (result.success) {
      toast.success("Merchant deleted successfully")
      fetchMerchants()
    } else {
      toast.error(result.error || "Failed to delete merchant")
    }
    setIsDeleting(null)
  }

  const handleUpdateStatus = async (merchantId: string, status: MerchantStatus) => {
    try {
      const response = await fetch(`/api/admin/merchants/${merchantId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update status");
      }

      toast.success(result.message);
      fetchMerchants();
    } catch (error: any) {
      toast.error(error.message || "Failed to update status");
    }
  };

  const stats = React.useMemo(() => {
    return {
      total: merchants.length,
      waiting: merchants.filter(m => m.status === "INACTIVE").length,
      registered: merchants.filter(m => !m.isManual).length,
      manual: merchants.filter(m => m.isManual).length,
      blocked: merchants.filter(m => m.status === "BLOCKED").length,
    }
  }, [merchants]);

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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Merchants"
          value={stats.total.toLocaleString()}
          change={0}
          icon="Users"
          onClick={() => { setStatusFilter("all"); setSourceFilter("all"); }}
          isActive={statusFilter === "all" && sourceFilter === "all"}
        />
        <StatCard
          title="Pending Approvals"
          value={stats.waiting.toLocaleString()}
          change={0}
          icon="Clock"
          onClick={() => { setStatusFilter("INACTIVE"); setSourceFilter("all"); }}
          isActive={statusFilter === "INACTIVE"}
        />
        <StatCard
          title="Self Registered"
          value={stats.registered.toLocaleString()}
          change={0}
          icon="UserCheck"
          onClick={() => { setSourceFilter("registered"); setStatusFilter("all"); }}
          isActive={sourceFilter === "registered"}
        />
        <StatCard
          title="Admin Created"
          value={stats.manual.toLocaleString()}
          change={0}
          icon="UserPlus"
          onClick={() => { setSourceFilter("manual"); setStatusFilter("all"); }}
          isActive={sourceFilter === "manual"}
        />
        <StatCard
          title="Blocked Accounts"
          value={stats.blocked.toLocaleString()}
          change={0}
          icon="ShieldAlert"
          onClick={() => { setStatusFilter("BLOCKED"); setSourceFilter("all"); }}
          isActive={statusFilter === "BLOCKED"}
        />
      </div>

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
                    <SelectItem value="manual">Admin Created</SelectItem>
                    <SelectItem value="registered">Self Registered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="md:hidden flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 p-2 rounded-lg">
              <span className="animate-pulse">👉</span>
              <span>Swipe table horizontally to see more details</span>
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
                    <TableHead>Email</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Total Profit</TableHead>
                    <TableHead>Total Investment</TableHead>
                    <TableHead>Balance</TableHead>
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
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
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
                        <span className="font-medium text-emerald-600">
                          {formatCurrency(merchant.totalProfit || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {formatCurrency(merchant.totalVolume || 0)}
                      </TableCell>
                      <TableCell className="font-medium">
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
                            {/* <DropdownMenuItem>
                              <Eye className="mr-2 size-4" />
                              View Details
                            </DropdownMenuItem> */}
                            {merchant.status === "INACTIVE" && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateStatus(merchant.id, "ACTIVE")}
                                  className="text-emerald-600"
                                >
                                  <CheckCircle className="mr-2 size-4" />
                                  Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateStatus(merchant.id, "REJECTED")}
                                  className="text-destructive"
                                >
                                  <Ban className="mr-2 size-4" />
                                  Reject
                                </DropdownMenuItem>
                              </>
                            )}

                            {merchant.status === "ACTIVE" && (
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleUpdateStatus(merchant.id, "BLOCKED")}
                              >
                                <Ban className="mr-2 size-4" />
                                Block
                              </DropdownMenuItem>
                            )}

                            {merchant.status === "BLOCKED" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateStatus(merchant.id, "ACTIVE")}
                                className="text-emerald-600"
                              >
                                <CheckCircle className="mr-2 size-4" />
                                Unblock
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => handleDeleteMerchant(merchant.id)}
                              disabled={isDeleting === merchant.id}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 size-4" />
                              {isDeleting === merchant.id ? "Deleting..." : "Delete"}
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
