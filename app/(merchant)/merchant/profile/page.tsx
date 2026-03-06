"use client"

import * as React from "react"
import { PageHeader } from "@/components/shared/data-table-toolbar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Copy, Wallet, Upload, QrCode, CheckCircle2, AlertCircle,
  Plus, Pencil, Trash2, Lock, Shield, Smartphone, ArrowRight,
  Eye, EyeOff
} from "lucide-react"
import { toast } from "sonner"
import type { WalletNetwork } from "@/lib/types"

const NETWORK_OPTIONS: { value: WalletNetwork; label: string; color: string }[] = [
  { value: "TRC20", label: "USDT (TRC20)", color: "#26A17B" },
  { value: "ERC20", label: "USDT (ERC20)", color: "#627EEA" },
  { value: "BTC", label: "Bitcoin (BTC)", color: "#F7931A" },
  { value: "ETH", label: "Ethereum (ETH)", color: "#627EEA" },
  { value: "BNB", label: "BNB Chain", color: "#F3BA2F" },
  { value: "USDC", label: "USD Coin", color: "#2775CA" },
]

interface WithdrawalMethod {
  id: string
  type: "BKASH" | "NAGAD" | "USDT"
  number: string
  label?: string
  isDefault: boolean
}

export default function MerchantProfilePage() {
  // USDT Wallet state (Legacy/Primary)
  const [walletAddress, setWalletAddress] = React.useState("TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7")
  const [walletNetwork, setWalletNetwork] = React.useState<WalletNetwork>("TRC20")
  const [qrFileName, setQrFileName] = React.useState<string | null>(null)
  const [qrPreview, setQrPreview] = React.useState<string | null>(null)
  const [walletSaved, setWalletSaved] = React.useState(false)

  // Account state
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")

  // Withdrawal Methods (bKash/Nagad)
  const [methods, setMethods] = React.useState<WithdrawalMethod[]>([])
  const [isMethodDialogOpen, setIsMethodDialogOpen] = React.useState(false)
  const [editingMethod, setEditingMethod] = React.useState<WithdrawalMethod | null>(null)
  const [methodForm, setMethodForm] = React.useState({
    type: "BKASH" as "BKASH" | "NAGAD",
    number: "",
    label: "",
    isDefault: false
  })

  // Password state
  const [passwordForm, setPasswordForm] = React.useState({
    current: "",
    new: "",
    confirm: ""
  })
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)

  const handleQrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setQrFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => setQrPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  React.useEffect(() => {
    fetchMethods()
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/merchant/profile")
      if (res.ok) {
        const data = await res.json()
        setName(data.name || "")
        setEmail(data.email || "")
        setWalletAddress(data.walletAddress || "TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7")
        setWalletNetwork((data.walletNetwork as WalletNetwork) || "TRC20")
        if (data.walletQrUrl) {
          setQrPreview(data.walletQrUrl)
        }
      }
    } catch (err) {
      console.error("Failed to fetch profile", err)
    }
  }

  const fetchMethods = async () => {
    try {
      const res = await fetch("/api/merchant/withdrawal-methods")
      if (res.ok) {
        const data = await res.json()
        setMethods(data)
      }
    } catch (err) {
      console.error("Failed to fetch methods", err)
    }
  }

  const handleSaveMethod = async () => {
    if (!methodForm.number.trim()) { toast.error("Number is required"); return }

    try {
      const url = editingMethod
        ? `/api/merchant/withdrawal-methods/${editingMethod.id}`
        : "/api/merchant/withdrawal-methods"

      const res = await fetch(url, {
        method: editingMethod ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(methodForm)
      })

      if (res.ok) {
        toast.success(editingMethod ? "Method updated" : "Method added")
        setIsMethodDialogOpen(false)
        setEditingMethod(null)
        setMethodForm({ type: "BKASH", number: "", label: "", isDefault: false })
        fetchMethods()
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to save method")
      }
    } catch (err) {
      toast.error("Network error")
    }
  }

  const handleDeleteMethod = async (id: string) => {
    if (!confirm("Are you sure you want to delete this withdrawal method?")) return

    try {
      const res = await fetch(`/api/merchant/withdrawal-methods/${id}`, {
        method: "DELETE"
      })
      if (res.ok) {
        toast.success("Method deleted")
        fetchMethods()
      }
    } catch (err) {
      toast.error("Failed to delete method")
    }
  }

  const handleChangePassword = async () => {
    if (passwordForm.new !== passwordForm.confirm) {
      toast.error("Passwords do not match")
      return
    }
    if (passwordForm.new.length < 6) {
      toast.error("New password must be at least 6 characters")
      return
    }

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.current,
          newPassword: passwordForm.new
        })
      })

      if (res.ok) {
        toast.success("Password changed successfully")
        setPasswordForm({ current: "", new: "", confirm: "" })
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to change password")
      }
    } catch (err) {
      toast.error("Network error")
    }
  }

  const handleSaveWallet = async () => {
    try {
      const res = await fetch("/api/merchant/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          walletNetwork,
          walletQrUrl: qrPreview // For now, sending the base64 preview or a URL if uploaded
        })
      })

      if (res.ok) {
        toast.success("Wallet settings saved")
        setWalletSaved(true)
        setTimeout(() => setWalletSaved(false), 3000)
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to save wallet")
      }
    } catch (err) {
      toast.error("Network error")
    }
  }

  const handleSaveProfile = async () => {
    try {
      const res = await fetch("/api/merchant/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      })

      if (res.ok) {
        toast.success("Business profile updated")
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to update profile")
      }
    } catch (err) {
      toast.error("Network error")
    }
  }

  return (
    <div className="container mx-auto py-8 space-y-10 animate-in fade-in duration-700">
      <PageHeader
        title="Profile & Settings"
        description="Manage your business identity, withdrawal methods, and security preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Account & Security */}
        <div className="lg:col-span-1 space-y-8">

          {/* Business Profile Summary */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-32 bg-gradient-to-br from-primary/10 via-violet-500/5 to-transparent relative">
              <div className="absolute -bottom-10 left-6">
                <Avatar className="size-24 border-4 border-background shadow-xl">
                  <AvatarFallback className="bg-primary/10 text-primary text-3xl font-black">
                    {name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
            <CardContent className="pt-14 pb-6 px-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-black tracking-tight text-foreground">{name}</h2>
                <p className="text-sm font-medium text-muted-foreground">{email}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-none px-2 py-0.5 text-[10px] font-black uppercase">ACTIVE</Badge>
                <Badge variant="outline" className="bg-primary/5 text-primary border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">VERIFIED</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Security & Password */}
          <Card className="border-border/60 shadow-none">
            <CardHeader className="pb-3 px-6 pt-6">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Shield className="size-4 text-primary" /> Security & Access
              </CardTitle>
              <CardDescription className="text-xs">Update your account credentials</CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6 space-y-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">Current Password</Label>
                  <div className="relative">
                    <Input
                      type={showCurrent ? "text" : "password"}
                      className="bg-muted/30 border-border/60 pr-10"
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowCurrent(!showCurrent)}
                    >
                      {showCurrent ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">New Password</Label>
                  <div className="relative">
                    <Input
                      type={showNew ? "text" : "password"}
                      className="bg-muted/30 border-border/60 pr-10"
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, new: e.target.value }))}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowNew(!showNew)}
                    >
                      {showNew ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">Confirm New Password</Label>
                  <Input
                    type="password"
                    className="bg-muted/30 border-border/60"
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm: e.target.value }))}
                  />
                </div>
              </div>
              <Button onClick={handleChangePassword} className="w-full font-black shadow-lg shadow-primary/15 tracking-tight">
                Update Password
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Financial & Details */}
        <div className="lg:col-span-2 space-y-8">

          {/* MFS Withdrawal Methods (bKash/Nagad) */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 bg-gradient-to-r from-pink-500 via-orange-500 to-transparent" />
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="space-y-1">
                <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                  <Smartphone className="size-5 text-pink-500" /> Mobile Withdrawal
                </CardTitle>
                <CardDescription className="text-xs">Manage your bKash and Nagad numbers</CardDescription>
              </div>
              <Button
                onClick={() => {
                  setEditingMethod(null)
                  setMethodForm({ type: "BKASH", number: "", label: "", isDefault: false })
                  setIsMethodDialogOpen(true)
                }}
                size="sm"
                className="font-black bg-pink-500 hover:bg-pink-600 shadow-lg shadow-pink-500/20"
              >
                <Plus className="mr-2 size-4" /> Add New
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {methods.length === 0 ? (
                <div className="p-10 rounded-2xl border border-dashed border-border/60 bg-muted/5 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="size-12 rounded-full bg-muted flex items-center justify-center opacity-40">
                    <Smartphone className="size-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No Mobile Methods</p>
                    <p className="text-[10px] text-muted-foreground/60 max-w-[200px]">Add your bKash or Nagad numbers for instant local withdrawals.</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {methods.map((method) => (
                    <div key={method.id} className="group relative p-4 rounded-2xl border border-border/60 bg-background hover:border-pink-500/30 hover:bg-muted/5 transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`size-10 rounded-xl flex items-center justify-center border ${method.type === "BKASH" ? "bg-pink-50 text-pink-600 border-pink-100" : "bg-orange-50 text-orange-600 border-orange-100"
                            }`}>
                            <h4 className="font-black text-[10px]">{method.type === "BKASH" ? "BK" : "NG"}</h4>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-foreground">{method.number}</p>
                              {method.isDefault && <Badge className="bg-emerald-500 text-white border-none py-0 px-1 text-[8px] h-3.5 uppercase">DEFAULT</Badge>}
                            </div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60 mt-0.5">{method.label || "No label"}</p>
                          </div>
                        </div>
                        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-primary"
                            onClick={() => {
                              setEditingMethod(method)
                              setMethodForm({
                                type: method.type as "BKASH" | "NAGAD",
                                number: method.number,
                                label: method.label || "",
                                isDefault: method.isDefault
                              })
                              setIsMethodDialogOpen(true)
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteMethod(method.id)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* USDT Wallet Section (Premium Overhaul) */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-transparent" />
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
                  <Wallet className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-tight">Financial Blueprint</CardTitle>
                  <CardDescription className="text-xs">Your primary USDT settlement address</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Network Ecosystem</Label>
                    <Select value={walletNetwork} onValueChange={(v) => setWalletNetwork(v as WalletNetwork)}>
                      <SelectTrigger className="bg-muted/30 h-11 border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {NETWORK_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <div className="size-2 rounded-full" style={{ backgroundColor: opt.color }} />
                              <span className="font-bold text-sm tracking-tight">{opt.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Settlement Address</Label>
                    <div className="flex gap-2">
                      <Input
                        value={walletAddress}
                        onChange={e => setWalletAddress(e.target.value)}
                        className="bg-muted/30 h-11 border-border/60 font-mono text-xs font-black"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-11 w-11 shrink-0 border-border/60"
                        onClick={() => {
                          navigator.clipboard.writeText(walletAddress)
                          toast.success("Copied to clipboard")
                        }}
                      >
                        <Copy className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase opacity-60 flex items-center gap-1.5">
                    <QrCode className="size-3 text-emerald-600" /> Verify QR Identity
                  </Label>
                  <div className="flex items-stretch gap-4">
                    <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-2xl p-4 bg-muted/5 hover:border-emerald-500/40 hover:bg-emerald-500/[0.02] transition-all cursor-pointer group min-h-[140px]">
                      {qrPreview ? (
                        <img src={qrPreview} alt="QR" className="h-full w-full object-contain max-h-[100px]" />
                      ) : (
                        <div className="text-center space-y-2">
                          <Upload className="size-6 text-muted-foreground mx-auto group-hover:text-emerald-500 transition-colors" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Upload QR</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={handleQrChange} />
                    </label>
                    <div className="w-[140px] bg-muted/20 rounded-2xl p-3 border border-border/40 space-y-2">
                      <p className="text-[8px] font-black uppercase opacity-40 leading-none">Security Tips</p>
                      {[
                        "TRC20 is instant",
                        "Check gas fees",
                        "Admin verified"
                      ].map(tip => (
                        <div key={tip} className="flex items-center gap-1.5 leading-none">
                          <CheckCircle2 className="size-2 text-emerald-500 shrink-0" />
                          <span className="text-[8px] font-bold text-muted-foreground truncate">{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-2 border-t border-border/60">
                <Button onClick={handleSaveWallet} className="font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 px-8">
                  {walletSaved ? "Identity Saved" : "Save Final Wallet"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Account Details Form */}
          <Card className="border-border/60 shadow-none">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest">General Business Identity</CardTitle>
              <CardDescription className="text-xs">Update your public profile details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">Legal Business Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} className="bg-muted/10" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">Primary Support Email</Label>
                  <Input value={email} onChange={e => setEmail(e.target.value)} className="bg-muted/10 transition-opacity opacity-60" disabled />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60">Registered Phone</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="bg-muted/10" />
                </div>
              </div>
              <div className="flex justify-end pt-4 border-t border-border/40">
                <Button onClick={handleSaveProfile} variant="secondary" className="font-bold tracking-tight px-6">
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Add/Edit Method Dialog */}
      <Dialog open={isMethodDialogOpen} onOpenChange={setIsMethodDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tight">
              {editingMethod ? "Modify Withdrawal Method" : "Add Local Method"}
            </DialogTitle>
            <DialogDescription className="text-xs font-medium">
              Configure your bKash or Nagad number for instant settlements.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase opacity-60">Financial Provider</Label>
              <div className="flex gap-4">
                {[
                  { id: "BKASH", label: "bKash", color: "bg-pink-500", active: methodForm.type === "BKASH" },
                  { id: "NAGAD", label: "Nagad", color: "bg-orange-500", active: methodForm.type === "NAGAD" }
                ].map(provider => (
                  <Button
                    key={provider.id}
                    variant="outline"
                    className={`flex-1 h-16 flex-col gap-1 transition-all ${provider.active ? `border-${provider.id === "BKASH" ? "pink-500" : "orange-500"} bg-muted` : "opacity-60"
                      }`}
                    onClick={() => setMethodForm(prev => ({ ...prev, type: provider.id as any }))}
                  >
                    <div className={`size-3 rounded-full ${provider.color}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{provider.label}</span>
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase opacity-60">Financial Number</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="017XXXXXXXX"
                  className="pl-10 h-11 font-black tracking-widest"
                  value={methodForm.number}
                  onChange={e => setMethodForm(prev => ({ ...prev, number: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase opacity-60">Personal Label (Optional)</Label>
              <Input
                placeholder="e.g. My Personal Wallet"
                value={methodForm.label}
                onChange={e => setMethodForm(prev => ({ ...prev, label: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/60">
              <input
                type="checkbox"
                id="isDefault"
                className="size-4 rounded border-gray-300 text-primary focus:ring-primary"
                checked={methodForm.isDefault}
                onChange={e => setMethodForm(prev => ({ ...prev, isDefault: e.target.checked }))}
              />
              <label htmlFor="isDefault" className="text-xs font-bold text-foreground cursor-pointer">Set as default withdrawal method</label>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveMethod} className="w-full font-black tracking-tight h-11 bg-primary shadow-xl shadow-primary/20">
              {editingMethod ? "Confirm Changes" : "Save Local Method"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
