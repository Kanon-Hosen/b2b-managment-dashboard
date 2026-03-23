"use client"

import * as React from "react"
import { WITHDRAWAL_STATUS_CONFIG } from "@/lib/constants"
import type { WithdrawalStatus } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  PageHeader,
  EmptyState,
  formatCurrency,
  formatDate,
  truncateAddress,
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
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ArrowDownToLine,
  CheckCircle2,
  XCircle,
  Copy,
  MoreHorizontal,
  Eye,
  Wallet,
  QrCode,
  ExternalLink,
  WalletCards,
  ClockAlert,
  BadgeCheck
} from "lucide-react"
import { toast } from "sonner"

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [totalPages, setTotalPages] = React.useState(1)
  const [stats, setStats] = React.useState({ lifetimeVolume: 0, pendingVolume: 0, completedVolume: 0 })

  const [detailItem, setDetailItem] = React.useState<any | null>(null)
  const [confirmPaid, setConfirmPaid] = React.useState<any | null>(null)
  const [confirmReject, setConfirmReject] = React.useState<any | null>(null)
  const [exchangeRate, setExchangeRate] = React.useState<number>(120)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true)
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search: debouncedSearch,
        status: statusFilter
      })
      const [wRes, sRes] = await Promise.all([
        fetch(`/api/admin/withdrawals?${query}`),
        fetch("/api/admin/settings")
      ])

      if (wRes.ok) {
        const data = await wRes.json()
        setWithdrawals(data.data || [])
        setTotalPages(data.meta?.totalPages || 1)
        if (data.stats) setStats(data.stats)
      }

      if (sRes.ok) {
        const settings = await sRes.json()
        if (settings.usdtToBdtRate) {
          setExchangeRate(settings.usdtToBdtRate)
        }
      }
    } catch (error) {
      console.error("Error fetching withdrawals:", error)
      toast.error("Failed to load withdrawals")
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, statusFilter])

  React.useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleStatusChange = (val: string) => {
    setStatusFilter(val)
    setPage(1)
  }

  const filterOptions = Object.entries(WITHDRAWAL_STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  const updateStatus = async (id: string, status: string, notes?: string) => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Failed to update status")
      }

      toast.success(`Withdrawal marked as ${status.toLowerCase()}`)
      fetchData()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Withdrawal Management" description="Review and process merchant withdrawal requests" />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/60 bg-muted/10 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-4">
              <WalletCards className="size-4" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Lifetime Volume</h3>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-black">{formatCurrency(stats.lifetimeVolume)}</span>
              <span className="text-xs text-muted-foreground font-medium">
                ৳{(stats.lifetimeVolume * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-amber-500/5 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-amber-600 mb-4">
              <ClockAlert className="size-4" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Pending Review</h3>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-black">{formatCurrency(stats.pendingVolume)}</span>
              <span className="text-xs text-amber-600/70 font-medium">
                ৳{(stats.pendingVolume * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-emerald-500/5 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-emerald-600 mb-4">
              <BadgeCheck className="size-4" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Completed Value</h3>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-black">{formatCurrency(stats.completedVolume)}</span>
              <span className="text-xs text-emerald-600/70 font-medium">
                ৳{(stats.completedVolume * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <DataTableToolbar
              searchPlaceholder="Search by ID or merchant..."
              searchValue={search}
              onSearchChange={setSearch}
              filterOptions={filterOptions}
              filterValue={statusFilter}
              onFilterChange={handleStatusChange}
              filterLabel="Status"
            />

            {loading ? (
              <div className="flex items-center justify-center h-24 text-muted-foreground">
                Loading withdrawals...
              </div>
            ) : withdrawals.length === 0 ? (
              <EmptyState
                title="No withdrawals found"
                description="Try adjusting your search or filter criteria."
                icon={ArrowDownToLine}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Merchant</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Method</TableHead>
                    <TableHead className="hidden md:table-cell">Number/Wallet</TableHead>
                    <TableHead className="hidden lg:table-cell">Requested</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {withdrawals.map((w) => (
                    <TableRow
                      key={w.id}
                      className="cursor-pointer hover:bg-muted/40"
                      onClick={() => setDetailItem(w)}
                    >
                      <TableCell className="font-medium text-foreground">{w.id}</TableCell>
                      <TableCell>{w.merchantName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">{formatCurrency(w.amount)}</span>
                          <span className="text-[10px] text-muted-foreground font-medium">
                            ৳{(w.amount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={w.status as WithdrawalStatus} type="withdrawal" />
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] font-mono whitespace-nowrap">
                            {w.methodType}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <span className="font-mono text-xs text-muted-foreground">
                            {w.methodNumber}
                          </span>
                          <Button
                            variant="ghost" size="icon" className="size-6"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigator.clipboard.writeText(w.methodNumber)
                              toast.success("Copied!")
                            }}
                          >
                            <Copy className="size-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {formatDate(w.createdAt)}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8">
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setDetailItem(w)}>
                              <Eye className="mr-2 size-4" /> View Details
                            </DropdownMenuItem>
                            {(w.status.toLowerCase() === "pending") && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-emerald-600"
                                  onClick={() => setConfirmPaid(w)}
                                >
                                  <CheckCircle2 className="mr-2 size-4" /> Mark as Paid
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => setConfirmReject(w)}
                                >
                                  <XCircle className="mr-2 size-4" /> Reject
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {!loading && totalPages > 1 && (
              <PaginationControls
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── Detail Dialog ─────────────────────────────────────── */}
      <Dialog open={!!detailItem} onOpenChange={(open) => !open && setDetailItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {detailItem?.id}
              {detailItem && (
                <StatusBadge status={detailItem.status as WithdrawalStatus} type="withdrawal" />
              )}
            </DialogTitle>
            <DialogDescription>{detailItem?.merchantName}</DialogDescription>
          </DialogHeader>

          {detailItem && (
            <div className="space-y-5 pt-1">
              {/* Amount */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3 gap-2">
                <span className="text-sm text-muted-foreground">Withdrawal Amount</span>
                <div className="flex flex-col items-start sm:items-end">
                  <span className="text-2xl font-black tracking-tight text-primary">{formatCurrency(detailItem.amount)}</span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    ≈ ৳{(detailItem.amount * exchangeRate).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Merchant Wallet */}
              <section className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Wallet className="size-3" /> Withdrawal Method
                </p>
                <div className="rounded-lg border border-border/50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{detailItem.methodType}</Badge>
                    <span className="text-xs text-muted-foreground">{detailItem.merchantEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-sm text-foreground flex-1 break-all">
                      {detailItem.methodNumber}
                    </code>
                    <Button
                      variant="ghost" size="icon" className="size-7 shrink-0"
                      onClick={() => {
                        navigator.clipboard.writeText(detailItem.methodNumber)
                        toast.success("Copied!")
                      }}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                  </div>
                  {detailItem.walletNetwork && (
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {detailItem.walletNetwork}
                    </Badge>
                  )}
                </div>
              </section>

              <div className="flex items-center gap-2 rounded-lg bg-muted/30 border border-border/40 p-3">
                <ExternalLink className="size-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Admin can view full merchant profile for QR codes if needed.</p>
              </div>

              {/* TxHash (if paid) */}
              {detailItem.txHash && (
                <section className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">TxHash</p>
                  <code className="font-mono text-xs text-foreground bg-muted/50 px-2 py-1 rounded block break-all">
                    {detailItem.txHash}
                  </code>
                </section>
              )}

              {/* Notes */}
              {detailItem.notes && (
                <section className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</p>
                  <p className="text-sm text-muted-foreground italic">"{detailItem.notes}"</p>
                </section>
              )}

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>Requested: {formatDate(detailItem.createdAt)}</span>
                {detailItem.processedAt && (
                  <span>Processed: {formatDate(detailItem.processedAt)}</span>
                )}
              </div>

              <Separator />

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDetailItem(null)}>Close</Button>
                {(detailItem.status.toLowerCase() === "pending") && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => { setConfirmReject(detailItem); setDetailItem(null) }}
                    >
                      <XCircle className="size-4 mr-1.5" /> Reject
                    </Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => { setConfirmPaid(detailItem); setDetailItem(null) }}
                    >
                      <CheckCircle2 className="size-4 mr-1.5" /> Mark as Paid
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Mark as Paid Confirmation ─────────────────────────── */}
      <AlertDialog open={!!confirmPaid} onOpenChange={(open) => !open && setConfirmPaid(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Payment Sent</AlertDialogTitle>
            <AlertDialogDescription>
              Confirm that you have manually sent{" "}
              <strong>{formatCurrency(confirmPaid?.amount ?? 0)}</strong> to{" "}
              <strong>{confirmPaid?.merchantName}</strong>'s {confirmPaid?.methodType} ({confirmPaid?.methodNumber}).
              This will mark the withdrawal as completed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                if (confirmPaid) {
                  updateStatus(confirmPaid.id, "COMPLETED")
                  setConfirmPaid(null)
                }
              }}
            >
              Yes, Mark as Paid
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Reject Confirmation ───────────────────────────────── */}
      <AlertDialog open={!!confirmReject} onOpenChange={(open) => !open && setConfirmReject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Withdrawal?</AlertDialogTitle>
            <AlertDialogDescription>
              Reject withdrawal <strong>{confirmReject?.id}</strong> for{" "}
              <strong>{confirmReject?.merchantName}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (confirmReject) {
                  updateStatus(confirmReject.id, "REJECTED")
                  setConfirmReject(null)
                }
              }}
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
