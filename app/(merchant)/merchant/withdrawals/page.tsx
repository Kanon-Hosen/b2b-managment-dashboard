"use client"

import * as React from "react"
import { MOCK_WITHDRAWALS, WITHDRAWAL_STATUS_CONFIG } from "@/lib/constants"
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
import { ArrowDownToLine, Plus } from "lucide-react"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function MerchantWithdrawalsPage() {
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [newWithdrawalOpen, setNewWithdrawalOpen] = React.useState(false)

  const [withdrawals, setWithdrawals] = React.useState<any[]>([])
  const [methods, setMethods] = React.useState<any[]>([])
  const [profile, setProfile] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)

  const fetchData = React.useCallback(async () => {
    try {
      const [wRes, mRes, pRes] = await Promise.all([
        fetch("/api/merchant/withdrawals"),
        fetch("/api/merchant/withdrawal-methods"),
        fetch("/api/merchant/profile"),
      ])

      if (wRes.ok) setWithdrawals(await wRes.json())
      if (mRes.ok) setMethods(await mRes.json())
      if (pRes.ok) setProfile(await pRes.json())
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
    <div className="space-y-6">
      <PageHeader
        title="Withdrawal Request"
        description="Submit and track your USDT withdrawal requests."
      >
        <Dialog open={newWithdrawalOpen} onOpenChange={setNewWithdrawalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              New Withdrawal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Withdrawal</DialogTitle>
              <DialogDescription>
                Submit a new USDT withdrawal request
              </DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                const amount = formData.get("amount")
                const methodId = formData.get("methodId")
                const notes = formData.get("notes")

                if (!methodId) {
                  toast.error("Please select a withdrawal method")
                  return
                }

                setSubmitting(true)
                try {
                  const res = await fetch("/api/merchant/withdrawals", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ amount, methodId, notes }),
                  })

                  if (!res.ok) {
                    const error = await res.json()
                    throw new Error(error.error || "Failed to submit request")
                  }

                  toast.success("Withdrawal request submitted")
                  setNewWithdrawalOpen(false)
                  fetchData()
                } catch (error: any) {
                  toast.error(error.message)
                } finally {
                  setSubmitting(false)
                }
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="wd-amount">Amount ($)</Label>
                <Input
                  id="wd-amount"
                  name="amount"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="10"
                  required
                />
                {profile && (
                  <p className="text-xs text-muted-foreground">
                    Available balance: {formatCurrency(profile.balance)}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="wd-method">Withdrawal Method</Label>
                <Select name="methodId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a method" />
                  </SelectTrigger>
                  <SelectContent>
                    {methods.length === 0 ? (
                      <SelectItem value="none" disabled>No methods found. Add one in Profile.</SelectItem>
                    ) : (
                      methods.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.type} - {m.number} ({m.label || "No label"})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="wd-notes">Notes (Optional)</Label>
                <Input
                  id="wd-notes"
                  name="notes"
                  placeholder="Any additional information"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNewWithdrawalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Request"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card className="border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <DataTableToolbar
              searchPlaceholder="Search withdrawals..."
              searchValue={search}
              onSearchChange={setSearch}
              filterOptions={filterOptions}
              filterValue={statusFilter}
              onFilterChange={setStatusFilter}
              filterLabel="Status"
            />

            {filteredWithdrawals.length === 0 ? (
              <EmptyState
                title="No withdrawals yet"
                description="Your withdrawal history will appear here."
                icon={ArrowDownToLine}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">Method</TableHead>
                    <TableHead className="hidden sm:table-cell">Details</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWithdrawals.map((withdrawal) => (
                    <TableRow key={withdrawal.id}>
                      <TableCell className="font-mono text-[10px] text-muted-foreground uppercase">
                        {withdrawal.id.split("-")[0]}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(withdrawal.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={withdrawal.status.toLowerCase() as WithdrawalStatus}
                          type="withdrawal"
                        />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant="outline" className="text-[10px]">
                          {withdrawal.methodType}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="font-mono text-xs text-muted-foreground">
                          {withdrawal.methodNumber}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {formatDate(withdrawal.createdAt)}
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
