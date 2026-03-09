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
  const [loading, setLoading] = React.useState(true)

  // USDT Wallet state (Legacy/Primary)
  const [walletAddress, setWalletAddress] = React.useState("")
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
        setWalletAddress(data.walletAddress || "")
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
    } finally {
      setLoading(false)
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

  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-10 animate-pulse">
        <div className="h-20 bg-muted/20 rounded-xl w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="h-[400px] bg-muted/20 rounded-xl w-full" />
          <div className="lg:col-span-2 h-[400px] bg-muted/20 rounded-xl w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 space-y-10 animate-in fade-in duration-700 pb-20">
      <PageHeader
        title="Profile & Settings"
        description="Manage your business identity, withdrawal methods, and security preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Account & Security */}
        <div className="lg:col-span-1 space-y-8">

          {/* Business Profile Summary */}
          <Card className="border-border/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="h-28 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent relative border-b border-border/40">
              <div className="absolute -bottom-8 left-6">
                <Avatar className="size-20 border-4 border-background shadow-lg">
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl font-black">
                    {name ? name.slice(0, 2).toUpperCase() : "M"}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
            <CardContent className="pt-12 pb-6 px-6">
              <div className="space-y-0.5">
                <h2 className="text-xl font-black tracking-tight text-foreground">{name || "Merchant"}</h2>
                <p className="text-xs font-medium text-muted-foreground truncate">{email || "No email"}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-none px-2 py-0 text-[10px] font-bold uppercase tracking-widest"><CheckCircle2 className="size-3 mr-1" /> Verified</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Security & Password */}
          <Card className="border-border/60 shadow-none hover:border-primary/20 transition-colors">
            <CardHeader className="pb-3 px-6 pt-6">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Shield className="size-4 text-primary" /> Security Center
              </CardTitle>
              <CardDescription className="text-xs">Update your account credentials</CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6 space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase opacity-80">Current Password</Label>
                  <div className="relative">
                    <Input
                      type={showCurrent ? "text" : "password"}
                      className="bg-muted/10 border-border/60 pr-10 h-10 text-sm"
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                    />
                    <Button
                      variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowCurrent(!showCurrent)}
                    >
                      {showCurrent ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase opacity-80">New Password</Label>
                  <div className="relative">
                    <Input
                      type={showNew ? "text" : "password"}
                      className="bg-muted/10 border-border/60 pr-10 h-10 text-sm"
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, new: e.target.value }))}
                    />
                    <Button
                      variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowNew(!showNew)}
                    >
                      {showNew ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase opacity-80">Confirm Password</Label>
                  <Input
                    type="password"
                    className="bg-muted/10 border-border/60 h-10 text-sm"
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm: e.target.value }))}
                  />
                </div>
              </div>
              <Button onClick={handleChangePassword} variant="outline" className="w-full font-bold text-xs h-10 mt-2 hover:bg-primary hover:text-primary-foreground transition-colors group">
                <Lock className="size-3 mr-2 group-hover:block hidden" /> Update Password
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Financial & Details */}
        <div className="lg:col-span-2 space-y-8">

          {/* Account Details Form */}
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="bg-muted/30 border-b border-border/40 px-6 py-4">
              <CardTitle className="text-sm font-black text-foreground flex items-center gap-2"><Smartphone className="size-4 text-primary" /> General Business Identity</CardTitle>
              <CardDescription className="text-xs mt-1">Update your public profile and contact details to ensure smooth support.</CardDescription>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Legal Business Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} className="bg-background h-11" placeholder="Your Business Name" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Primary Support Email</Label>
                  <Input value={email} onChange={e => setEmail(e.target.value)} className="bg-muted/40 cursor-not-allowed h-11" disabled />
                  <p className="text-[9px] text-muted-foreground mt-1 flex items-center gap-1"><AlertCircle className="size-2.5" /> Cannot be changed manually.</p>
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Registered Phone Number</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="bg-background h-11 max-w-md" placeholder="+8801..." />
                </div>
              </div>
              <div className="flex justify-end pt-6 mt-6 border-t border-border/40">
                <Button onClick={handleSaveProfile} className="font-bold px-8 shadow-md hover:shadow-lg transition-shadow">
                  Save Identity
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* MFS Withdrawal Methods (bKash/Nagad) */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="bg-muted/30 border-b border-border/40 px-6 py-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Wallet className="size-4 text-primary" /> Local Withdrawal Methods
                </CardTitle>
                <CardDescription className="text-xs mt-1">Configure bKash or Nagad numbers for direct fiat settlements.</CardDescription>
              </div>
              <Button
                onClick={() => {
                  setEditingMethod(null)
                  setMethodForm({ type: "BKASH", number: "", label: "", isDefault: false })
                  setIsMethodDialogOpen(true)
                }}
                size="sm"
                variant="outline"
                className="font-bold border-primary text-primary hover:bg-primary hover:text-primary-foreground hidden sm:flex h-9"
              >
                <Plus className="mr-1.5 size-3.5" /> Add New
              </Button>
            </div>

            <CardContent className="p-6">
              {/* Mobile specific add button */}
              <Button
                onClick={() => {
                  setEditingMethod(null)
                  setMethodForm({ type: "BKASH", number: "", label: "", isDefault: false })
                  setIsMethodDialogOpen(true)
                }}
                size="sm"
                variant="outline"
                className="w-full mb-4 sm:hidden font-bold border-primary text-primary"
              >
                <Plus className="mr-1.5 size-3.5" /> Add Method
              </Button>

              {methods.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-border/60 bg-muted/10 flex flex-col items-center justify-center text-center">
                  <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                    <Smartphone className="size-5 text-primary" />
                  </div>
                  <p className="text-sm font-bold text-foreground">No Mobile Methods</p>
                  <p className="text-xs text-muted-foreground max-w-[250px] mt-1">Add your bKash or Nagad numbers to withdraw funds instantly directly to your phone.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {methods.map((method) => (
                    <div key={method.id} className="group relative p-4 rounded-xl border border-border/60 bg-background hover:bg-muted/5 transition-all shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 size-8 rounded-lg flex items-center justify-center font-black text-[9px]
                            ${method.type === "BKASH" ? "bg-muted text-foreground border border-border" : "bg-muted text-foreground border border-border"}
                            `}>
                            {method.type === "BKASH" ? "BK" : "NG"}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-bold tracking-tight text-foreground">{method.number}</p>
                              {method.isDefault && <Badge variant="secondary" className="px-1.5 py-0 text-[8px] h-3.5 font-bold uppercase border-none text-muted-foreground bg-muted">DEFAULT</Badge>}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{method.type}</span>
                              {method.label && (
                                <>
                                  <span className="size-1 rounded-full bg-border" />
                                  <span className="text-[10px] text-muted-foreground truncate max-w-[80px]">{method.label}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex -mr-2 -mt-2">
                          <Button
                            variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                            onClick={() => {
                              setEditingMethod(method)
                              setMethodForm({ type: method.type as "BKASH" | "NAGAD", number: method.number, label: method.label || "", isDefault: method.isDefault })
                              setIsMethodDialogOpen(true)
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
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
            <div className="bg-muted/30 border-b border-border/40 px-6 py-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-black flex items-center gap-2 text-foreground">
                  <QrCode className="size-4 text-primary" /> Crypto Settlement Address
                </CardTitle>
                <CardDescription className="text-xs mt-1">Configure your primary USDT or native coin wallet address.</CardDescription>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

                {/* Network & Input Info */}
                <div className="md:col-span-3 space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Blockchain Network</Label>
                    <Select value={walletNetwork} onValueChange={(v) => setWalletNetwork(v as WalletNetwork)}>
                      <SelectTrigger className="bg-background h-11 border-border/60 font-bold">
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

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Receiving Wallet Address</Label>
                    <div className="flex gap-2">
                      <Input
                        value={walletAddress}
                        onChange={e => setWalletAddress(e.target.value)}
                        className="bg-background h-11 border-border/60 font-mono text-xs font-black tracking-tight"
                        placeholder="e.g. TLa2... or 0x..."
                      />
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 text-emerald-600 rounded-lg p-3 border border-emerald-500/20 text-xs flex items-start gap-2 mt-4">
                    <Shield className="size-4 shrink-0 mt-0.5" />
                    <p>Your withdrawal processing delays may vary depending on the Blockchain Network traffic. USDT via TRC20 usually settles within the hour.</p>
                  </div>
                </div>

                {/* QR Code Segment */}
                <div className="md:col-span-2 space-y-2 flex flex-col">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Verify Address via QR</Label>
                  <label className="flex-1 flex flex-col items-center justify-center border border-dashed border-border/60 rounded-xl bg-muted/30 hover:bg-muted/50 hover:border-primary/40 transition-all cursor-pointer group min-h-[140px] overflow-hidden relative">
                    {qrPreview ? (
                      <>
                        <img src={qrPreview} alt="QR" className="absolute inset-0 w-full h-full object-contain p-2" />
                        <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                          <Upload className="size-5 mb-1" />
                          <span className="text-[10px] font-bold uppercase">Change QR</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center space-y-2 p-4">
                        <div className="size-10 rounded-full bg-background flex items-center justify-center mx-auto shadow-sm">
                          <QrCode className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <p className="text-[10px] font-semibold text-muted-foreground">Upload optional QR identity</p>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleQrChange} />
                  </label>
                </div>

              </div>
              <div className="flex justify-end pt-6 mt-6 border-t border-border/40">
                <Button onClick={handleSaveWallet} variant="secondary" className="font-bold px-8 shadow-sm">
                  {walletSaved ? "Identity Saved" : "Save Crypto Preferences"}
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
            <DialogTitle className="text-xl font-black uppercase tracking-tight text-center mt-2">
              {editingMethod ? "Edit Details" : "New Local Method"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-5 py-2">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground">Available Provider</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "BKASH", label: "bKash" },
                  { id: "NAGAD", label: "Nagad" }
                ].map(provider => (
                  <Button
                    key={provider.id}
                    variant="outline"
                    className={`h-11 justify-start gap-2 transition-all ${methodForm.type === provider.id ? `border-primary bg-primary/5 text-primary` : "text-muted-foreground"}`}
                    onClick={() => setMethodForm(prev => ({ ...prev, type: provider.id as any }))}
                  >
                    <div className={`size-2.5 rounded-sm ${methodForm.type === provider.id ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                    <span className="text-xs font-bold uppercase tracking-widest">{provider.label}</span>
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground">Mobile Number</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="e.g. 017..."
                  className="pl-10 h-11 font-black bg-background"
                  value={methodForm.number}
                  onChange={e => setMethodForm(prev => ({ ...prev, number: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground">Reference Label <span className="text-muted-foreground/50 font-normal lowercase">(optional)</span></Label>
              <Input
                placeholder="e.g. Checking Account"
                value={methodForm.label}
                className="bg-background h-11"
                onChange={e => setMethodForm(prev => ({ ...prev, label: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-3 p-3 mt-1 rounded-xl bg-muted/30 border border-border/40">
              <input
                type="checkbox"
                id="isDefault"
                className="size-4 rounded border-border bg-background cursor-pointer"
                checked={methodForm.isDefault}
                onChange={e => setMethodForm(prev => ({ ...prev, isDefault: e.target.checked }))}
              />
              <label htmlFor="isDefault" className="text-xs font-bold text-foreground cursor-pointer">Set as default withdrawal method</label>
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button onClick={handleSaveMethod} className="w-full font-bold tracking-tight h-11">
              {editingMethod ? "Confirm Output" : "Save Method"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
