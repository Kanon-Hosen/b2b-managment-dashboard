"use client"

import * as React from "react"
import type { MerchantStatus, Merchant, KycStatus } from "@/lib/types"

import { StatCard } from "@/components/shared/stat-card"
import {
  DataTableToolbar,
  PageHeader,
  EmptyState,
  formatCurrency,
} from "@/components/shared/data-table-toolbar"
import { PaginationControls } from "@/components/shared/pagination-controls"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  MoreHorizontal, Plus, Store, Ban, CheckCircle, UserCheck, 
  UserPlus, Trash2, Percent, AlertCircle, XCircle, CheckCircle2,
  Users, TrendingUp, ShieldCheck, Info, FileText, Maximize2, X, Clock, ArrowRight
} from "lucide-react"
import { toast } from "sonner"
import { createMerchantAction, getMerchantsAction, deleteMerchantAction } from "@/lib/actions/merchant"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import NextImage from "next/image"

export default function AdminMerchantsPage() {
  const [merchants, setMerchants] = React.useState<Merchant[]>([])
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [totalPages, setTotalPages] = React.useState(1)
  
  const [stats, setStats] = React.useState({
    total: 0,
    waiting: 0,
    registered: 0,
    manual: 0,
    blocked: 0,
    kycPending: 0,
    globalCommissionRate: 0,
  })

  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [isCommissionOpen, setIsCommissionOpen] = React.useState(false)
  const [selectedMerchant, setSelectedMerchant] = React.useState<Merchant | null>(null)
  const [isReviewOpen, setIsReviewOpen] = React.useState(false)
  const [kycNotes, setKycNotes] = React.useState("")
  const [previewImage, setPreviewImage] = React.useState<string | null>(null)
  const [commissionRate, setCommissionRate] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const fetchMerchants = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await getMerchantsAction({
        page,
        limit: 10,
        search: debouncedSearch,
        statusFilter: statusFilter
      })

      if (result.merchants) {
        setMerchants(result.merchants)
        setTotalPages(result.meta.totalPages)
        setStats({
          total: result.stats.total,
          waiting: result.stats.waiting,
          registered: result.stats.registered,
          manual: result.stats.manual,
          blocked: result.stats.blocked,
          kycPending: result.stats.kycPending || 0,
          globalCommissionRate: result.stats.globalCommissionRate || 0,
        })
      }
    } catch (error) {
      toast.error("Failed to load merchants")
    } finally {
      setIsLoading(false)
    }
  }, [page, debouncedSearch, statusFilter])

  React.useEffect(() => {
    fetchMerchants()
  }, [fetchMerchants])

  const handleCreateMerchant = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    
    try {
      const result = await createMerchantAction(formData)
      if (result.success) {
        toast.success("Merchant created successfully")
        setIsAddOpen(false)
        fetchMerchants()
      } else {
        toast.error(result.error || "Failed to create merchant")
      }
    } catch (error) {
      toast.error("An unexpected error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteMerchant = async (id: string) => {
    if (!confirm("Are you sure you want to delete this merchant? This action cannot be undone.")) return
    
    setIsDeleting(id)
    try {
      const result = await deleteMerchantAction(id)
      if (result.success) {
        toast.success("Merchant deleted successfully")
        fetchMerchants()
      } else {
        toast.error(result.error || "Failed to delete merchant")
      }
    } catch (error) {
      toast.error("Network error")
    } finally {
      setIsDeleting(null)
    }
  }

  const handleUpdateStatus = async (id: string, status: MerchantStatus) => {
    try {
      const response = await fetch(`/api/admin/merchants/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        toast.success(`Merchant ${status.toLowerCase()} successfully`)
        fetchMerchants()
      } else {
        toast.error("Failed to update status")
      }
    } catch (error) {
      toast.error("Network error")
    }
  }

  const handleUpdateCommission = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMerchant) return

    setIsSubmitting(true)
    try {
      const rate = commissionRate === "" ? null : parseFloat(commissionRate)
      const response = await fetch(`/api/admin/merchants/${selectedMerchant.id}/commission`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCommissionRate: rate }),
      })

      if (response.ok) {
        toast.success("Commission updated successfully")
        setIsCommissionOpen(false)
        fetchMerchants()
      } else {
        toast.error("Failed to update commission")
      }
    } catch (error) {
      toast.error("Network error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKycAction = async (status: KycStatus) => {
    if (!selectedMerchant) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/merchants/${selectedMerchant.id}/kyc`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes: kycNotes }),
      })

      if (response.ok) {
        toast.success(`Identity Certification ${status === "APPROVED" ? "Granted" : "Denied"}`)
        setIsReviewOpen(false)
        fetchMerchants()
      } else {
        const data = await response.json()
        toast.error(data.error || "Failed to update certification status")
      }
    } catch (error) {
      toast.error("Network synchronization error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getKycBadge = (status: KycStatus) => {
    switch (status) {
      case "APPROVED":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none gap-1 px-2 py-0.5 text-[10px]"><CheckCircle2 className="size-3" /> VERIFIED</Badge>
      case "PENDING":
        return <Badge className="bg-amber-500 hover:bg-amber-600 border-none gap-1 px-2 py-0.5 text-[10px] animate-pulse"><AlertCircle className="size-3" /> PENDING</Badge>
      case "REJECTED":
        return <Badge className="bg-rose-500 hover:bg-rose-600 border-none gap-1 px-2 py-0.5 text-[10px]"><XCircle className="size-3" /> REJECTED</Badge>
      default:
        return <Badge variant="outline" className="text-muted-foreground border-dashed gap-1 px-2 py-0.5 text-[10px]">NONE</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Merchant Management" description="Manage merchant profiles and their detailed performance analytics">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 font-bold shadow-lg shadow-primary/20">
              <Plus className="size-4" />
              Add Merchant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-black text-xl">Add New Merchant</DialogTitle>
              <DialogDescription>
                Create a new merchant account manually.
              </DialogDescription>
            </DialogHeader>
            <form className="space-y-4 py-4" onSubmit={handleCreateMerchant}>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase text-muted-foreground">Business Name</Label>
                <Input id="name" name="name" placeholder="Acme Corp" className="h-11" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase text-muted-foreground">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="merchant@example.com" className="h-11" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-bold uppercase text-muted-foreground">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" className="h-11" required />
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="font-bold">
                  {isSubmitting ? "Creating..." : "Create Merchant"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <StatCard title="Total Merchants" value={stats.total.toString()} icon="Store" />
        <StatCard title="Active Merchants" value={(stats.total - stats.blocked - stats.waiting).toString()} icon="UserCheck" />
        <StatCard title="Unapproved" value={stats.waiting.toString()} icon="Clock" variant="default" />
        <StatCard title="KYC Pending" value={stats.kycPending.toString()} icon="ShieldCheck" variant="warning" />
        <StatCard title="Blocked" value={stats.blocked.toString()} icon="Ban" variant="danger" />
      </div>

      <Card className="border-border/60 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="p-4 border-b border-border/40 bg-slate-50/50">
            <DataTableToolbar
              searchPlaceholder="Search merchants..."
              searchValue={search}
              onSearchChange={setSearch}
              filterLabel="Status"
              filterValue={statusFilter}
              onFilterChange={setStatusFilter}
              filterOptions={[
                { label: "All Statuses", value: "all" },
                { label: "Active", value: "ACTIVE" },
                { label: "Unapproved (Inactive)", value: "INACTIVE" },
                { label: "Blocked", value: "BLOCKED" }
              ]}
            />
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-20 text-center text-muted-foreground italic font-medium">Loading merchants...</div>
            ) : merchants.length === 0 ? (
              <div className="p-20">
                <EmptyState title="No merchants found" description="Try adjusting your search or filters." icon={Store} />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border/50 bg-muted/20">
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 pl-4 min-w-[220px]">Merchant</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[130px]">Status</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[140px]">Referral</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[52px] text-center text-emerald-700">Done</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[64px] text-center text-amber-600">Review</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[56px] text-center text-indigo-700">Queue</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[120px]">Investment</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[110px] text-emerald-700">Profit</TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wide h-11 min-w-[120px] text-right pr-4">Balance</TableHead>
                    <TableHead className="w-10 h-11" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {merchants.map((merchant) => (
                    <TableRow key={merchant.id} className="group border-border/40 hover:bg-muted/20 transition-colors">

                      {/* Merchant name + email */}
                      <TableCell className="py-4 pl-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10 rounded-xl border border-border/60 shrink-0">
                            <AvatarFallback className="bg-primary/10 text-primary font-black text-sm rounded-xl">
                              {merchant.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-foreground truncate">{merchant.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{merchant.email}</p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Account status + KYC */}
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold w-fit ${
                            merchant.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" :
                            merchant.status === "BLOCKED" ? "bg-rose-100 text-rose-700" :
                            "bg-slate-100 text-slate-600"
                          }`}>
                            <span className={`size-1.5 rounded-full ${
                              merchant.status === "ACTIVE" ? "bg-emerald-500" :
                              merchant.status === "BLOCKED" ? "bg-rose-500" : "bg-slate-400"
                            }`} />
                            {merchant.status}
                          </span>
                          {getKycBadge(merchant.kycStatus)}
                        </div>
                      </TableCell>

                      {/* Referral team + commission */}
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <Users className="size-3.5 text-muted-foreground" />
                            <span className="text-sm font-semibold text-foreground">{merchant.referralCount || 0} refs</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-primary">
                              {merchant.referralCommissionRate !== null ? merchant.referralCommissionRate : stats.globalCommissionRate}%
                            </span>
                            <span className="text-[10px] text-muted-foreground">({merchant.referralCommissionRate !== null ? "custom" : "global"})</span>
                          </div>
                          <span className="text-xs text-emerald-600 font-medium">+{formatCurrency(merchant.referralEarnings || 0)}</span>
                        </div>
                      </TableCell>

                      {/* Completed orders */}
                      <TableCell className="py-4 text-center">
                        <span className="text-lg font-black text-emerald-700">{(merchant as any).completedCount ?? 0}</span>
                      </TableCell>

                      {/* Pending review orders */}
                      <TableCell className="py-4 text-center">
                        <span className="text-lg font-black text-amber-600">{(merchant as any).pendingApprovalCount ?? 0}</span>
                      </TableCell>

                      {/* Queue orders */}
                      <TableCell className="py-4 text-center">
                        <span className="text-lg font-black text-indigo-700">{(merchant as any).queueCount ?? 0}</span>
                      </TableCell>

                      {/* Investment */}
                      <TableCell className="py-4">
                        <span className="text-sm font-semibold text-foreground tabular-nums">{formatCurrency(merchant.totalVolume || 0)}</span>
                      </TableCell>

                      {/* Profit */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="size-3 text-emerald-500" />
                          <span className="text-sm font-bold text-emerald-600 tabular-nums">{formatCurrency(merchant.totalProfit || 0)}</span>
                        </div>
                      </TableCell>

                      {/* Balance */}
                      <TableCell className="py-4 text-right pr-4">
                        <span className="text-sm font-black text-foreground tabular-nums">{formatCurrency(merchant.balance)}</span>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8 rounded-full">
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                            <DropdownMenuItem
                              onClick={() => { setSelectedMerchant(merchant); setCommissionRate(merchant.referralCommissionRate?.toString() || ""); setIsCommissionOpen(true); }}
                              className="gap-2 font-bold cursor-pointer rounded-xl h-10"
                            >
                              <Percent className="size-4 text-primary" /> Set Referral Rate
                            </DropdownMenuItem>
                            {merchant.kycStatus !== "NOT_SUBMITTED" && (
                              <DropdownMenuItem
                                onClick={() => { setSelectedMerchant(merchant); setKycNotes(merchant.kycNotes || ""); setIsReviewOpen(true); }}
                                className="gap-2 font-bold cursor-pointer rounded-xl h-10"
                              >
                                <ShieldCheck className="size-4 text-amber-500" /> Review KYC
                              </DropdownMenuItem>
                            )}
                            <div className="h-px bg-muted my-1" />
                            {merchant.status !== "ACTIVE" && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(merchant.id, "ACTIVE")} className="text-emerald-600 font-bold gap-2 rounded-xl h-10">
                                <CheckCircle className="size-4" /> Approve Merchant
                              </DropdownMenuItem>
                            )}
                            {merchant.status === "ACTIVE" && (
                              <DropdownMenuItem className="text-destructive font-bold gap-2 rounded-xl h-10" onClick={() => handleUpdateStatus(merchant.id, "BLOCKED")}>
                                <Ban className="size-4" /> Block Account
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => handleDeleteMerchant(merchant.id)}
                              disabled={isDeleting === merchant.id}
                              className="text-destructive focus:bg-destructive/10 focus:text-destructive font-bold gap-2 rounded-xl h-10 mt-1"
                            >
                              <Trash2 className="size-4" /> Delete Account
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

          {!isLoading && totalPages > 1 && (
            <div className="p-4 border-t border-border/40 flex justify-end">
              <PaginationControls currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Commission Dialog */}
      <Dialog open={isCommissionOpen} onOpenChange={setIsCommissionOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-none shadow-2xl">
          <DialogHeader className="pt-4">
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 mx-auto">
              <Percent className="size-6 text-primary" />
            </div>
            <DialogTitle className="font-black text-2xl tracking-tight text-center italic uppercase">Referral Economics</DialogTitle>
            <DialogDescription className="text-center font-medium">
              Configure custom commission rate for <strong>{selectedMerchant?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-6 py-6" onSubmit={handleUpdateCommission}>
            <div className="space-y-3">
              <Label htmlFor="rate" className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Fixed Percentage (%)</Label>
              <div className="relative">
                <Input 
                  id="rate" 
                  type="number" 
                  step="0.01" 
                  min="0"
                  max="100"
                  placeholder="e.g. 5.0" 
                  className="h-14 font-black text-lg rounded-2xl border-slate-200 bg-slate-50 focus:bg-white transition-all pl-12"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-black text-xl">%</span>
              </div>
              <p className="text-[10px] text-muted-foreground italic font-bold px-2 flex items-center gap-2">
                <Info className="size-3" />
                {commissionRate === "" ? "Global platform rate will be dynamic." : `Fixed rate of ${commissionRate}% override applied.`}
              </p>
            </div>
            <DialogFooter className="gap-3 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => setIsCommissionOpen(false)} disabled={isSubmitting} className="h-12 rounded-xl font-bold border-2">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="h-12 rounded-xl font-black bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-200">
                {isSubmitting ? "PROCESSING..." : "ACTIVATE RATE"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* KYC Review Dashboard Modal */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-[900px] max-h-[90vh] p-0 overflow-hidden border-none rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.2)]">
          <div className="h-full flex flex-col">
            <DialogHeader className="p-8 bg-slate-900 text-white flex flex-row items-center justify-between text-left sm:text-left space-y-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  <DialogTitle className="text-2xl font-black tracking-tight italic uppercase">Identity Verification</DialogTitle>
                </div>
                <DialogDescription className="text-slate-400 text-sm font-bold">
                  Auditing credentials for: <span className="text-white">{selectedMerchant?.name}</span>
                </DialogDescription>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsReviewOpen(false)}
                className="rounded-full text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="size-5" />
              </Button>
            </DialogHeader>

            <div className="flex-1 min-h-0 overflow-y-auto">
              <div className="p-8 space-y-10">
                {/* Data Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Full Legal Name", value: selectedMerchant?.kycFullName },
                    { label: "Document Type", value: selectedMerchant?.kycType?.replace('_', ' ') },
                    { label: "Identification ID", value: selectedMerchant?.kycDocumentNumber }
                  ].map((item, idx) => (
                    <div key={idx} className={`p-4 rounded-3xl bg-slate-50 border border-slate-100 space-y-1 ${(item as any).className || ""}`}>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                      <p className="font-black text-slate-900 border-b-2 border-primary/20 inline-block">{item.value || 'N/A'}</p>
                    </div>
                  ))}
                </div>

                {/* Image Gallery */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <FileText className="size-4 text-primary" /> Visual Evidence
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Front Document */}
                    <div className="space-y-2 group">
                      <div className="flex items-center justify-between px-1">
                         <span className="text-[10px] font-black text-slate-500 uppercase">Document Primary (Front)</span>
                         <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycFrontImage || null)} />
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycFrontImage || null)}>
                        {selectedMerchant?.kycFrontImage ? (
                          <NextImage 
                            src={selectedMerchant.kycFrontImage} 
                            alt="Front" 
                            fill 
                            className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Primary record missing</div>
                        )}
                        <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                      </div>
                    </div>

                    {/* Back Document (optional) */}
                    {(selectedMerchant?.kycType === "NID" || selectedMerchant?.kycType === "DRIVING_LICENSE") && (
                      <div className="space-y-2 group">
                        <div className="flex items-center justify-between px-1">
                           <span className="text-[10px] font-black text-slate-500 uppercase">Document Secondary (Back)</span>
                           <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycBackImage || null)} />
                        </div>
                        <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycBackImage || null)}>
                          {selectedMerchant?.kycBackImage ? (
                             <NextImage 
                               src={selectedMerchant.kycBackImage} 
                               alt="Back" 
                               fill 
                               className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                             />
                          ) : (
                            <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Secondary record missing</div>
                          )}
                          <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                        </div>
                      </div>
                    )}

                    {/* Selfie */}
                    <div className="space-y-2 group">
                      <div className="flex items-center justify-between px-1">
                         <span className="text-[10px] font-black text-slate-500 uppercase">Biometric Verification (Selfie)</span>
                         <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycSelfieImage || null)} />
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycSelfieImage || null)}>
                        {selectedMerchant?.kycSelfieImage ? (
                           <NextImage 
                             src={selectedMerchant.kycSelfieImage} 
                             alt="Selfie" 
                             fill 
                             className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                           />
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Biometric record missing</div>
                        )}
                        <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Audit Comments */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <Info className="size-4 text-primary" /> Audit Determinations
                  </h3>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase italic">Reviewer Feedback (Secure Transmission)</Label>
                    <Textarea 
                      placeholder="Specify findings or reasons for disapproval..." 
                      className="min-h-[120px] rounded-[2rem] border-slate-200 bg-slate-50 focus:bg-white transition-all font-medium p-6 text-sm"
                      value={kycNotes}
                      onChange={(e) => setKycNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-4">
              <Button 
                variant="outline" 
                size="lg"
                className="flex-1 h-14 rounded-2xl font-black uppercase italic border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 gap-2 border-2"
                onClick={() => handleKycAction("REJECTED")}
                disabled={isSubmitting}
              >
                <XCircle className="size-5" /> Deny Certification
              </Button>
              <Button 
                size="lg"
                className="flex-1 h-14 rounded-2xl font-black uppercase italic bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-200 gap-2"
                onClick={() => handleKycAction("APPROVED")}
                disabled={isSubmitting}
              >
                <CheckCircle2 className="size-5" /> Grant Certification
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Preview Overlay */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-black/95 shadow-none overflow-hidden rounded-[3rem]">
          <DialogTitle className="sr-only">Image Preview</DialogTitle>
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {previewImage && (
              <div className="relative w-full h-[90vh]">
                <NextImage 
                  src={previewImage} 
                  alt="Preview" 
                  fill 
                  className="object-contain rounded-2xl shadow-2xl" 
                />
              </div>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setPreviewImage(null)}
              className="absolute top-6 right-6 text-white bg-white/10 hover:bg-white/20 rounded-full"
            >
              <XCircle className="size-8" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
