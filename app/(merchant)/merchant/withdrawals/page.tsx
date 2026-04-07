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
import { Separator } from "@/components/ui/separator"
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
    <div className="space-y-6 pb-20 max-w-7xl mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-2">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">Withdrawal Hub</h1>
          <p className="text-muted-foreground mt-1 font-medium">Manage and track your global profit distributions securely.</p>
        </div>
      </div>

      {/* Financial Snapshot Hero */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Available Balance spanning 2 cols */}
          <Card className="md:col-span-2 border-none bg-gradient-to-tr from-primary/20 via-primary/5 to-background shadow-xl overflow-hidden relative">
              <CardContent className="p-6 sm:p-8 md:p-10 flex flex-col justify-between h-full z-10 relative">
                  <div className="flex flex-row items-center justify-between gap-4">
                      <div className="p-2 sm:p-3 bg-primary/10 rounded-xl sm:rounded-2xl text-primary inline-flex shrink-0">
                          <ArrowDownToLine className="size-6 sm:size-8" />
                      </div>
                      <Dialog open={newWithdrawalOpen} onOpenChange={setNewWithdrawalOpen}>
                          <DialogTrigger asChild>
                            <Button 
                              className="gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-black h-11 sm:h-12 px-4 sm:px-6 text-xs sm:text-sm whitespace-nowrap"
                              disabled={profile?.kycStatus !== "APPROVED"}
                            >
                              {profile?.kycStatus === "APPROVED" ? (
                                <><Plus className="size-4" /> <span className="inline">Request Payout</span></>
                              ) : (
                                <><ShieldAlert className="size-4" /> <span className="inline">KYC Required</span></>
                              )}
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader className="pt-2 sm:pt-4">
                              <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2 sm:mb-4">
                                <ArrowDownToLine className="size-6 text-primary" />
                              </div>
                              <DialogTitle className="text-2xl font-black tracking-tight text-center">New Request</DialogTitle>
                              <DialogDescription className="text-center font-medium">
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
                              className="space-y-4 mt-2 sm:mt-4"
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
                                    body: JSON.stringify({ amount: parseFloat(amount), methodId, notes, pin }),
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
                                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                                      <Label htmlFor="wd-amount" className="font-bold text-sm tracking-tight">Withdrawal Amount ({currencyLabel})</Label>
                                      {profile && (
                                        <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-0">
                                          <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest whitespace-nowrap">
                                            Available: {formatCurrency(bdtBalance)}
                                          </span>
                                          {isUsdt && (
                                            <span className="text-[10px] font-black text-primary uppercase tracking-widest whitespace-nowrap flex items-center gap-1">
                                              <span className="size-1 rounded-full bg-primary animate-pulse hidden sm:inline-block" />
                                              ≈ ${usdtBalance.toFixed(2)} USDT
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                    <div className="relative group">
                                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-xl group-focus-within:text-primary transition-colors">
                                        {currencySymbol}
                                      </span>
                                      <Input
                                        id="wd-amount"
                                        name="amount"
                                        type="number"
                                        placeholder={minAmount.toFixed(2)}
                                        step="0.01"
                                        min={parseFloat(minAmount.toFixed(2))}
                                        className="pl-12 font-black text-xl sm:text-2xl h-14 sm:h-16 rounded-2xl border-border/60 bg-muted/5 focus:bg-background transition-all"
                                        required
                                      />
                                    </div>
                                    <div className="flex items-center justify-between px-1">
                                      <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1.5 font-bold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                        Min. withdrawal: {currencySymbol}{minAmount.toFixed(2)}
                                        {isUsdt && <span className="text-muted-foreground/60">(≈ ৳{bdtMin.toFixed(0)} BDT)</span>}
                                      </p>
                                    </div>
                                  </div>
                                )
                              })()}

                              <div className="space-y-2">
                                <Label htmlFor="wd-method" className="font-extrabold text-sm tracking-tight px-1">Destination Method</Label>
                                <Select 
                                  name="methodId" 
                                  required 
                                  onValueChange={(val) => setSelectedMethodId(val)}
                                >
                                  <SelectTrigger className="h-14 sm:h-16 font-bold rounded-2xl border-border/60 bg-muted/5 focus:bg-background transition-all">
                                    <SelectValue placeholder="Select an approved channel" />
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
                                          <SelectItem key={m.id} value={m.id} disabled={!isEnabled} className="rounded-xl">
                                            <div className="flex items-center justify-between w-full gap-2 overflow-hidden py-1">
                                              <div className="flex items-center gap-3 min-w-0">
                                                <Badge variant="secondary" className="px-1.5 py-0.5 text-[9px] uppercase font-black tracking-widest shrink-0">{m.type}</Badge>
                                                <span className="font-mono truncate font-bold text-xs">{m.number}</span>
                                              </div>
                                              {!isEnabled && <span className="text-[9px] text-destructive bg-destructive/10 px-1.5 py-0.5 rounded font-black uppercase shrink-0">Unavailable</span>}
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

                              <div className="space-y-2">
                                <Label htmlFor="wd-notes" className="font-extrabold text-sm tracking-tight px-1">Notes <span className="text-muted-foreground font-medium italic">(Optional)</span></Label>
                                <Input
                                  id="wd-notes"
                                  name="notes"
                                  className="h-12 sm:h-14 rounded-2xl border-border/60 bg-muted/5 focus:bg-background transition-all"
                                  placeholder="e.g. For March expenses"
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="wd-pin" className="font-extrabold text-sm tracking-tight px-1 text-rose-500 uppercase flex items-center gap-2">
                                  <span className="size-1.5 rounded-full bg-rose-500" />
                                  Secure PIN <span className="text-muted-foreground/60 font-medium normal-case tracking-normal">(Required)</span>
                                </Label>
                                <Input
                                  id="wd-pin"
                                  name="pin"
                                  type="password"
                                  required
                                  maxLength={4}
                                  className="h-14 sm:h-16 rounded-2xl tracking-[1.5em] font-black text-2xl sm:text-3xl text-center placeholder:tracking-normal placeholder:font-bold placeholder:text-base border-rose-500/20 bg-rose-500/5 focus:bg-background focus:ring-rose-500/20 transition-all"
                                  placeholder="••••"
                                  autoComplete="off"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3 pt-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="w-full h-12 font-bold rounded-xl border-border/60"
                                  onClick={() => setNewWithdrawalOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  className="w-full h-12 font-bold group rounded-xl"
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
                  <div className="mt-8">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary/80 mb-2">Available Balance</p>
                      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                          <h2 className="text-4xl md:text-6xl font-black tracking-tighter truncate text-primary leading-none">
                              {profile ? formatCurrency(profile.balance) : "৳0.00"}
                          </h2>
                          {profile && globalSettings && (
                              <p className="text-xs font-bold text-primary/70 mb-1 sm:mb-2 bg-background/50 px-3 py-1 rounded-lg border border-primary/10">
                                  ≈ ${(profile.balance / globalSettings.usdtToBdtRate).toFixed(2)} USDT
                              </p>
                          )}
                      </div>
                  </div>
              </CardContent>
          </Card>

          {/* Quick Stats spanning 1 col */}
          <Card className="md:col-span-1 border-border/60 shadow-sm bg-muted/10">
              <CardContent className="p-8 flex flex-col justify-center h-full gap-8">
                  <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Pending</p>
                      <h3 className="text-2xl lg:text-3xl font-black text-amber-500 truncate">
                          {formatCurrency(withdrawals.filter(w => w.status === 'PENDING').reduce((acc, curr) => acc + curr.amount, 0))}
                      </h3>
                  </div>
                  <Separator className="border-border/40" />
                  <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Completed</p>
                      <h3 className="text-2xl lg:text-3xl font-black text-emerald-500 truncate">
                          {formatCurrency(withdrawals.filter(w => w.status === 'COMPLETED').reduce((acc, curr) => acc + curr.amount, 0))}
                      </h3>
                  </div>
              </CardContent>
          </Card>
      </div>

      {/* Withdrawals Table Card */}
      <Card className="border-border/60 shadow-sm overflow-hidden pt-4">
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between px-6 pb-4 border-b border-border/40 gap-4">
            <div>
              <h3 className="font-bold text-lg tracking-tight">Withdrawal History</h3>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">Monitor the status of your past requests</p>
            </div>
            
            {/* Switched to capsule tabs for premium design */}
            <TabsList className="bg-muted/50 p-1 h-auto rounded-xl w-full sm:w-auto flex-wrap justify-start">
              {['all', 'pending', 'approved', 'completed', 'rejected'].map((tab) => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground rounded-lg px-4 py-1.5 text-xs font-bold capitalize transition-all"
                  >
                    {tab}
                  </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <CardContent className="p-0">
            <div className="p-4 border-b border-border/40 bg-muted/5">
              <DataTableToolbar
                searchPlaceholder="Search IDs or dates..."
                searchValue={search}
                onSearchChange={setSearch}
              />
            </div>

            {filteredWithdrawals.length === 0 ? (
              <div className="py-16 bg-muted/5">
                <EmptyState
                  title="No Request Records Found"
                  description="Your financial pipeline is clear. New requests will populate here."
                  icon={ArrowDownToLine}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/10 border-b-2 border-border/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-[100px] font-bold py-4">ID</TableHead>
                      <TableHead className="font-bold">Transaction Value</TableHead>
                      <TableHead className="font-bold">System Status</TableHead>
                      <TableHead className="hidden sm:table-cell font-bold">Network</TableHead>
                      <TableHead className="hidden sm:table-cell font-bold">Trace Details</TableHead>
                      <TableHead className="hidden md:table-cell text-right font-bold">Execution Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWithdrawals.map((withdrawal) => (
                      <TableRow key={withdrawal.id} className="hover:bg-muted/30 transition-colors cursor-pointer group">
                        <TableCell className="font-mono text-[10px] font-black text-muted-foreground uppercase py-5">
                          WD-{withdrawal.id.split("-")[0]}
                        </TableCell>
                        <TableCell>
                          <div className={`text-base font-black tracking-tight ${withdrawal.status === 'COMPLETED' ? 'text-emerald-600' : 'text-foreground'}`}>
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
                          <Badge variant="secondary" className={`text-[9px] font-black tracking-widest px-1.5 py-0.5 uppercase border ${withdrawal.methodType === 'USDT' ? 'bg-primary/5 text-primary border-primary/20' : 'bg-rose-500/5 text-rose-600 border-rose-500/20'}`}>
                            {withdrawal.methodType}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <span className="font-mono text-xs text-muted-foreground font-bold group-hover:text-foreground transition-colors mix-blend-luminosity opacity-80 group-hover:opacity-100">
                            {withdrawal.methodNumber}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-right align-middle">
                          <div className="text-xs font-bold text-muted-foreground/80">
                            {formatDate(withdrawal.createdAt)}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Tabs>
      </Card>
    </div>
  )
}
