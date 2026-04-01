"use client"

import * as React from "react"
import { WITHDRAWAL_STATUS_CONFIG } from "@/lib/constants"
import type { WithdrawalStatus } from "@/lib/types"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DataTableToolbar,
  EmptyState,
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
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowDownToLine, Plus, ShieldAlert } from "lucide-react"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import Link from "next/link"

export default function MerchantWithdrawalsPage() {
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [newWithdrawalOpen, setNewWithdrawalOpen] = React.useState(false)

  const [withdrawals, setWithdrawals] = React.useState<any[]>([])
  const [methods, setMethods] = React.useState<any[]>([])
  const [profile, setProfile] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [globalSettings, setGlobalSettings] = React.useState<any>(null)

  const [hasPIN, setHasPIN] = React.useState(false)
  const [selectedMethodId, setSelectedMethodId] = React.useState<string | null>(null)

  const fetchData = React.useCallback(async () => {
    try {
      const [wRes, mRes, pRes, pinRes] = await Promise.all([
        fetch("/api/merchant/withdrawals"),
        fetch("/api/merchant/withdrawal-methods"),
        fetch("/api/merchant/profile"),
        fetch("/api/merchant/withdrawal-pin"),
      ])

      if (wRes.ok) setWithdrawals(await wRes.json())
      if (mRes.ok) {
        const data = await mRes.json()
        setMethods(data.methods || data)
        setGlobalSettings(data.settings || null)
      }
      if (pRes.ok) setProfile(await pRes.json())
      if (pinRes.ok) {
        const data = await pinRes.json()
        setHasPIN(data.hasPIN)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredWithdrawals = React.useMemo(() => {
    return withdrawals.filter((w) => {
      const matchesSearch = w.id.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = statusFilter === "all" || w.status.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesFilter
    })
  }, [search, statusFilter, withdrawals])

  const filterOptions = Object.entries(WITHDRAWAL_STATUS_CONFIG).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  )

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Withdrawal Requests</h1>
          <p className="text-muted-foreground mt-1">Submit, manage, and track your profit withdrawal requests securely.</p>
        </div>
        <Dialog open={newWithdrawalOpen} onOpenChange={setNewWithdrawalOpen}>
          <DialogTrigger asChild>
            <Button 
              className="w-full md:w-auto gap-2 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-bold tracking-wide group"
              disabled={profile?.kycStatus !== "APPROVED"}
            >
              {profile?.kycStatus === "APPROVED" ? (
                <>
                  <Plus className="size-4 group-hover:rotate-90 transition-transform duration-300" />
                  Request Withdrawal
                </>
              ) : (
                <>
                  <ShieldAlert className="size-4" />
                  KYC Required
                </>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader className="pt-2">
              <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <ArrowDownToLine className="size-6 text-primary" />
              </div>
              <DialogTitle className="text-2xl font-black tracking-tight text-center">New Request</DialogTitle>
              <DialogDescription className="text-center">
                Submit a new withdrawal request to your registered method.
              </DialogDescription>
              {profile?.kycStatus !== "APPROVED" && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center gap-3 mt-2">
                  <ShieldAlert className="size-5 text-amber-600 shrink-0" />
                  <p className="text-[11px] font-bold text-amber-700 italic">
                    Certification Required: Your account is currently restricted. Please complete KYC to enable withdrawals.
                  </p>
                </div>
              )}
            </DialogHeader>
            <form
              className="space-y-5 mt-4"
              onSubmit={async (e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                const amount = formData.get("amount") as string
                const methodId = formData.get("methodId") as string
                const notes = formData.get("notes") as string
                const pin = formData.get("pin") as string

                if (!methodId) {
                  toast.error("Please select a withdrawal method")
                  return
                }

                const selectedMethod = methods.find(m => m.id === methodId)
                const isUsdt = selectedMethod?.type === 'USDT'
                const rate = globalSettings?.usdtToBdtRate ?? 120
                const bdtMin = globalSettings?.minWithdrawalAmount ?? 10
                const minAmount = isUsdt ? bdtMin / rate : bdtMin
                const currencySymbol = isUsdt ? '$' : '৳'
                const currencyLabel = isUsdt ? 'USDT' : 'BDT'

                if (parseFloat(amount) < parseFloat(minAmount.toFixed(2))) {
                  toast.error(`Minimum withdrawal is ${currencySymbol}${minAmount.toFixed(2)} ${currencyLabel}`)
                  return
                }

                if (profile && parseFloat(amount) > (isUsdt ? profile.balance / rate : profile.balance)) {
                  toast.error("Insufficient balance for this withdrawal.")
                  return
                }

                setSubmitting(true)
                try {
                  const res = await fetch("/api/merchant/withdrawals", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ amount, methodId, notes, pin }),
                  })

                  if (!res.ok) {
                    const error = await res.json()
                    throw new Error(error.error || "Failed to submit request")
                  }

                  toast.success("Withdrawal request submitted successfully!")
                  setNewWithdrawalOpen(false)
                  fetchData()
                } catch (error: any) {
                  toast.error(error.message)
                } finally {
                  setSubmitting(false)
                }
              }}
            >
              {(() => {
                const selectedMethod = methods.find(m => m.id === selectedMethodId)
                const isUsdt = selectedMethod?.type === 'USDT'
                const rate = globalSettings?.usdtToBdtRate ?? 120
                const bdtMin = globalSettings?.minWithdrawalAmount ?? 10
                const minAmount = isUsdt ? bdtMin / rate : bdtMin
                const currencySymbol = isUsdt ? '$' : '৳'
                const currencyLabel = isUsdt ? 'USDT' : 'BDT'
                const bdtBalance = profile?.balance ?? 0
                const usdtBalance = bdtBalance / rate
                return (
                  <div className="space-y-2">
                    <div className="flex justify-between items-end">
                      <Label htmlFor="wd-amount" className="font-bold">Withdrawal Amount ({currencyLabel})</Label>
                      {profile && (
                        <div className="text-right">
                          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest block">
                            Available: {formatCurrency(bdtBalance)}
                          </span>
                          {isUsdt && (
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">
                              ≈ ${usdtBalance.toFixed(2)} USDT
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">
                        {currencySymbol}
                      </span>
                      <Input
                        id="wd-amount"
                        name="amount"
                        type="number"
                        placeholder={minAmount.toFixed(2)}
                        step="0.01"
                        min={parseFloat(minAmount.toFixed(2))}
                        className="pl-7 font-bold text-lg h-12"
                        required
                      />
                    </div>
                    <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1 font-semibold">
                      * Minimum withdrawal {currencySymbol}{minAmount.toFixed(2)}
                      {isUsdt && <span className="text-muted-foreground/60">(≈ ৳{bdtMin.toFixed(2)} BDT)</span>}
                    </p>
                  </div>
                )
              })()}

              <div className="space-y-2">
                <Label htmlFor="wd-method" className="font-bold">Destination Method</Label>
                <Select 
                  name="methodId" 
                  required 
                  onValueChange={(val) => setSelectedMethodId(val)}
                >
                  <SelectTrigger className="h-12 font-medium">
                    <SelectValue placeholder="Select a saved method" />
                  </SelectTrigger>
                  <SelectContent>
                    {methods.length === 0 ? (
                      <SelectItem value="none" disabled>No methods found. Add one in Profile.</SelectItem>
                    ) : (
                      methods.map((m) => {
                        const isEnabled = 
                          (m.type === 'BKASH' && (globalSettings?.isBkashEnabled ?? true)) ||
                          (m.type === 'NAGAD' && (globalSettings?.isNagadEnabled ?? true)) ||
                          (m.type === 'USDT' && (globalSettings?.isUsdtEnabled ?? true));
                        
                        return (
                          <SelectItem key={m.id} value={m.id} disabled={!isEnabled}>
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[9px] uppercase">{m.type}</Badge>
                                <span>{m.number}</span>
                              </div>
                              {!isEnabled && <span className="text-[9px] text-destructive bg-destructive/10 px-1.5 py-0.5 rounded font-black uppercase ml-2">Unavailable</span>}
                            </div>
                          </SelectItem>
                        );
                      })
                    )}
                  </SelectContent>
                </Select>
                {selectedMethodId && methods.find(m => m.id === selectedMethodId) && (() => {
                  const m = methods.find(m => m.id === selectedMethodId);
                  const isEnabled = 
                    (m.type === 'BKASH' && (globalSettings?.isBkashEnabled ?? true)) ||
                    (m.type === 'NAGAD' && (globalSettings?.isNagadEnabled ?? true)) ||
                    (m.type === 'USDT' && (globalSettings?.isUsdtEnabled ?? true));
                  
                  if (!isEnabled) {
                    return (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 mt-1.5 animate-in fade-in zoom-in-95 duration-300">
                        <ShieldAlert className="size-4 text-rose-600 shrink-0" />
                        <p className="text-[10px] font-bold text-rose-700 leading-tight">
                          Admin Priority: This payout channel is currently undergoing maintenance. Please select an alternative method or contact support.
                        </p>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>

              {!hasPIN && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <ShieldAlert className="size-4 text-primary" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-black uppercase tracking-tight">Withdrawal PIN Required</p>
                      <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                        For your security, you must establish a 4-digit authorization PIN before requesting your first withdrawal.
                      </p>
                    </div>
                  </div>
                  <Link href="/merchant/profile?tab=security">
                    <Button variant="outline" size="sm" className="w-full text-[10px] font-black h-8 border-primary/30 hover:bg-primary/10 text-primary">
                      SETUP WITHDRAWAL PIN NOW
                    </Button>
                  </Link>
                </div>
              )}

              <div className="space-y-2 pb-2">
                <Label htmlFor="wd-notes" className="font-bold">Notes <span className="text-muted-foreground font-normal">(Optional)</span></Label>
                <Input
                  id="wd-notes"
                  name="notes"
                  className="h-10"
                  placeholder="e.g. For March expenses"
                />
              </div>

              <div className="space-y-2 pb-2">
                <Label htmlFor="wd-pin" className="font-bold text-rose-500">Withdrawal PIN <span className="text-muted-foreground font-normal">(Required)</span></Label>
                <Input
                  id="wd-pin"
                  name="pin"
                  type="password"
                  required
                  maxLength={4}
                  className="h-10 tracking-[0.5em] font-bold text-lg"
                  placeholder="••••"
                  autoComplete="off"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-12 font-bold"
                  onClick={() => setNewWithdrawalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full h-12 font-bold group"
                  disabled={submitting}
                >
                  {submitting ? "Processing..." : (
                    <>
                      Submit Request
                      <ArrowDownToLine className="ml-2 size-4 group-hover:translate-y-0.5 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/60 shadow-sm overflow-hidden mt-8">
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/40 bg-muted/30 px-6 py-2 gap-4">
            <div>
              <h3 className="font-bold text-lg tracking-tight">Withdrawal History</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Monitor the status of your past requests</p>
            </div>
            {/* Switched to a cleaner native Tab interface rather than dropdown filter */}
            <TabsList className="bg-transparent gap-4 h-10 p-0 self-start sm:self-auto overflow-x-auto w-full sm:w-auto justify-start">
              <TabsTrigger
                value="all"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="pending"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                Pending
              </TabsTrigger>
              <TabsTrigger
                value="approved"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                Approved
              </TabsTrigger>
              <TabsTrigger
                value="completed"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                Completed
              </TabsTrigger>
              <TabsTrigger
                value="rejected"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-2 flex gap-2"
              >
                Rejected
              </TabsTrigger>
            </TabsList>
          </div>
          <CardContent className="p-0">
            <div className="p-4 border-b border-border/40 bg-background/50">
              <DataTableToolbar
                searchPlaceholder="Search withdrawals..."
                searchValue={search}
                onSearchChange={setSearch}
              />

              {filteredWithdrawals.length === 0 ? (
                <div className="py-12">
                  <EmptyState
                    title="No withdrawals yet"
                    description="Your withdrawal history will appear here."
                    icon={ArrowDownToLine}
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-muted/20">
                      <TableRow>
                        <TableHead className="w-[100px]">ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden sm:table-cell">Method</TableHead>
                        <TableHead className="hidden sm:table-cell">Details</TableHead>
                        <TableHead className="hidden md:table-cell text-right">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWithdrawals.map((withdrawal) => (
                        <TableRow key={withdrawal.id} className="hover:bg-muted/10 transition-colors">
                          <TableCell className="font-mono text-[10px] text-muted-foreground uppercase py-4">
                            WD-{withdrawal.id.split("-")[0]}
                          </TableCell>
                          <TableCell>
                            <div className="font-black text-foreground">
                              {formatCurrency(withdrawal.amount)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              status={withdrawal.status as WithdrawalStatus}
                              type="withdrawal"
                            />
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge variant="secondary" className="text-[10px] tracking-widest bg-primary/10 text-primary border-primary/20">
                              {withdrawal.methodType}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <span className="font-mono text-xs text-muted-foreground border-b border-dashed border-border/60 pb-0.5">
                              {withdrawal.methodNumber}
                            </span>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-right align-middle">
                            <div className="text-xs text-muted-foreground">
                              {formatDate(withdrawal.createdAt)}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  )
}
