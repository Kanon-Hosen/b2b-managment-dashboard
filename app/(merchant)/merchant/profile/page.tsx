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
  Copy, Wallet, QrCode, CheckCircle2, AlertCircle, Upload,
  Plus, Pencil, Trash2, Lock, Shield, Smartphone, ArrowRight,
  Eye, EyeOff, Ticket, UserCheck, ShieldCheck, ExternalLink, Loader2
} from "lucide-react"
import { toast } from "sonner"
import type { WalletNetwork, KycStatus } from "@/lib/types"
import Link from "next/link"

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

  // Account state
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [referralCode, setReferralCode] = React.useState("")
  const [referralEarnings, setReferralEarnings] = React.useState(0)
  const [copiedReferral, setCopiedReferral] = React.useState(false)

  // KYC state (View only here)
  const [kycStatus, setKycStatus] = React.useState<KycStatus>("NOT_SUBMITTED")
  const [kycNotes, setKycNotes] = React.useState<string | null>(null)

  // Wallet state
  const [walletAddress, setWalletAddress] = React.useState("")
  const [walletNetwork, setWalletNetwork] = React.useState<WalletNetwork>("TRC20")
  const [walletQrUrl, setWalletQrUrl] = React.useState("")
  const [qrFileName, setQrFileName] = React.useState<string | null>(null)
  const [qrPreview, setQrPreview] = React.useState<string | null>(null)
  
  // Actions state
  const [isSavingIdentity, setIsSavingIdentity] = React.useState(false)
  const [isSavingWallet, setIsSavingWallet] = React.useState(false)
  const [isChangingPassword, setIsChangingPassword] = React.useState(false)

  // Withdrawal Methods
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

  // PIN state
  const [hasPIN, setHasPIN] = React.useState(false)
  const [pinForm, setPinForm] = React.useState({
    currentPin: "",
    newPin: "",
    confirmPin: "",
    resetCode: ""
  })
  const [isChangingPin, setIsChangingPin] = React.useState(false)
  const [showPin, setShowPin] = React.useState(false)

  // Forgot PIN state
  const [isForgotPassword, setIsForgotPassword] = React.useState(false)
  const [isSendingReset, setIsSendingReset] = React.useState(false)

  React.useEffect(() => {
    const init = async () => {
      await fetchProfile()
      await fetchMethods()
      await fetchPinStatus()
      setLoading(false)
    }
    init()
  }, [])

  const fetchPinStatus = async () => {
    try {
      const res = await fetch("/api/merchant/withdrawal-pin")
      if (res.ok) {
        const data = await res.json()
        setHasPIN(data.hasPIN)
      }
    } catch (err) {
      console.error("Failed to fetch PIN status", err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setQrFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => {
        const base64 = ev.target?.result as string
        setQrPreview(base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/merchant/profile")
      if (res.ok) {
        const data = await res.json()
        setName(data.name || "")
        setEmail(data.email || "")
        setPhone(data.phone || "")
        setReferralCode(data.referralCode || "")
        setReferralEarnings(data.referralEarnings || 0)
        setKycStatus(data.kycStatus || "NOT_SUBMITTED")
        setKycNotes(data.kycNotes || null)
        setWalletAddress(data.walletAddress || "")
        setWalletNetwork((data.walletNetwork as WalletNetwork) || "TRC20")
        if (data.walletQrUrl) setQrPreview(data.walletQrUrl)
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
        setMethods(data.methods || data)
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
    setIsChangingPassword(true)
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
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleSavePin = async () => {
    if (pinForm.newPin !== pinForm.confirmPin) {
      toast.error("PINs do not match")
      return
    }
    if (pinForm.newPin.length !== 4) {
      toast.error("PIN must be exactly 4 digits")
      return
    }
    setIsChangingPin(true)
    try {
      const res = await fetch("/api/merchant/withdrawal-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPin: pinForm.currentPin,
          pin: pinForm.newPin
        })
      })

      if (res.ok) {
        toast.success(hasPIN ? "PIN changed successfully" : "PIN set successfully")
        setPinForm({ currentPin: "", newPin: "", confirmPin: "", resetCode: "" })
        setHasPIN(true)
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to set PIN")
      }
    } catch (err) {
      toast.error("Network error")
    } finally {
      setIsChangingPin(false)
    }
  }

  const handleForgotPin = async () => {
    setIsSendingReset(true)
    try {
      const res = await fetch("/api/merchant/withdrawal-pin/forgot", { method: "POST" })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message || "Verification code sent to your email")
        setIsForgotPassword(true)
        setPinForm({ currentPin: "", newPin: "", confirmPin: "", resetCode: "" })
      } else {
        toast.error(data.error || "Failed to send reset code")
      }
    } catch(err) {
      toast.error("Network error")
    } finally {
      setIsSendingReset(false)
    }
  }

  const handleResetPin = async () => {
    if (pinForm.newPin !== pinForm.confirmPin) {
      toast.error("PINs do not match")
      return
    }
    if (pinForm.newPin.length !== 4) {
      toast.error("PIN must be exactly 4 digits")
      return
    }
    if (pinForm.resetCode.length !== 6) {
      toast.error("Verification code must be 6 digits")
      return
    }
    
    setIsChangingPin(true)
    try {
      const res = await fetch("/api/merchant/withdrawal-pin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: pinForm.resetCode, newPin: pinForm.newPin })
      })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message || "PIN reset successfully")
        setIsForgotPassword(false)
        setPinForm({ currentPin: "", newPin: "", confirmPin: "", resetCode: "" })
        setHasPIN(true)
      } else {
        toast.error(data.error || "Failed to reset PIN")
      }
    } catch (err) {
      toast.error("Network error")
    } finally {
      setIsChangingPin(false)
    }
  }

  const handleSaveWallet = async () => {
    setIsSavingWallet(true)
    try {
      const res = await fetch("/api/merchant/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          walletNetwork,
          walletQrUrl: qrPreview 
        })
      })

      if (res.ok) {
        toast.success("Wallet settings saved")
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to save wallet")
      }
    } catch (err) {
      toast.error("Network error")
    } finally {
      setIsSavingWallet(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!name.trim()) { toast.error("Business name is required"); return }
    setIsSavingIdentity(true)
    try {
      const res = await fetch("/api/merchant/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone })
      })

      if (res.ok) {
        toast.success("Business profile updated")
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to update profile")
      }
    } catch (err) {
      toast.error("Network error")
    } finally {
      setIsSavingIdentity(false)
    }
  }

  const getKycStatusInfo = () => {
    switch (kycStatus) {
      case "APPROVED":
        return {
          label: "Verified",
          color: "bg-emerald-500",
          icon: <CheckCircle2 className="size-4" />,
          desc: "Your account is fully verified."
        }
      case "PENDING":
        return {
          label: "Pending",
          color: "bg-amber-500",
          icon: <Loader2 className="size-4 animate-spin" />,
          desc: "Documents are under review."
        }
      case "REJECTED":
        return {
          label: "Rejected",
          color: "bg-rose-500",
          icon: <AlertCircle className="size-4" />,
          desc: "Verification was rejected."
        }
      default:
        return {
          label: "Not Verified",
          color: "bg-slate-400",
          icon: <Shield className="size-4" />,
          desc: "Verification required for full access."
        }
    }
  }

  const statusInfo = getKycStatusInfo()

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
    <div className="container mx-auto py-8 space-y-8 animate-in fade-in duration-700 pb-20 max-w-7xl">
      <PageHeader
        title="Account Settings"
        description="Manage your business profile, identity verification, and payment methods."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Profile Quick Summary */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-primary/5 border-b border-border/40" />
            <CardContent className="pt-0 pb-6 px-6 relative">
              <div className="absolute -top-10 left-6">
                <Avatar className="size-20 border-4 border-background shadow-md">
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-black">
                    {name ? name.slice(0, 2).toUpperCase() : "M"}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="pt-12 space-y-1">
                <h2 className="text-xl font-black tracking-tight">{name || "Merchant"}</h2>
                <p className="text-xs text-muted-foreground font-medium">{email}</p>
              </div>
              
              <div className="mt-6 pt-6 border-t border-border/40 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Account Status</span>
                  <Badge variant="outline" className={`${statusInfo.color} bg-opacity-10 text-opacity-100 border-none px-2 py-0.5 text-[10px] font-bold flex items-center gap-1.5`} style={{ color: 'white', backgroundColor: statusInfo.color.replace('bg-', '') }}>
                    {statusInfo.icon} {statusInfo.label.toUpperCase()}
                  </Badge>
                </div>
                <Link href="/merchant/kyc">
                  <Button variant="outline" className="w-full h-9 text-xs font-bold group mt-2">
                    {kycStatus === "APPROVED" ? "View Verification" : "Manage Verification"}
                    <ArrowRight className="ml-2 size-3 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Referral Card */}
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 bg-muted/20">
              <CardTitle className="text-sm font-black flex items-center gap-2">
                <Ticket className="size-4 text-primary" /> Referral Program
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">My Referral Code</Label>
                <div className="flex gap-2">
                  <Input value={referralCode || "N/A"} readOnly className="bg-muted/40 font-mono tracking-widest h-10 text-sm" />
                  <Button
                    variant="outline"
                    className="h-10 px-3"
                    onClick={() => {
                      if (referralCode) {
                        navigator.clipboard.writeText(referralCode)
                        setCopiedReferral(true)
                        toast.success("Code copied!")
                        setTimeout(() => setCopiedReferral(false), 2000)
                      }
                    }}
                    disabled={!referralCode}
                  >
                    {copiedReferral ? <CheckCircle2 className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
                  </Button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Earnings</span>
                <span className="font-black text-primary">${referralEarnings.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Password Change Quick Form */}
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 bg-muted/20">
              <CardTitle className="text-sm font-black flex items-center gap-2">
                <Lock className="size-4 text-primary" /> Security
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase">New Password</Label>
                  <div className="relative">
                    <Input
                      type={showNew ? "text" : "password"}
                      className="bg-muted/10 pr-10 h-10 text-sm"
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, new: e.target.value }))}
                    />
                    <button className="absolute right-0 top-0 h-full px-3 text-muted-foreground" onClick={() => setShowNew(!showNew)}>
                      {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase">Current Password</Label>
                  <Input
                    type="password"
                    className="bg-muted/10 h-10 text-sm"
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                  />
                </div>
              </div>
              <Button onClick={handleChangePassword} className="w-full font-bold text-xs h-10" disabled={isChangingPassword}>
                {isChangingPassword ? <Loader2 className="animate-spin size-4" /> : "Update Password"}
              </Button>

              <div className="pt-6 mt-6 border-t border-border/40 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-tight text-foreground/80">
                    {isForgotPassword ? "Reset PIN" : "Withdrawal PIN"}
                  </h4>
                  {hasPIN && !isForgotPassword && (
                    <Button 
                      variant="link" 
                      className="h-auto p-0 text-[10px] text-primary" 
                      onClick={handleForgotPin}
                      disabled={isSendingReset}
                    >
                      {isSendingReset ? "Sending code..." : "Forgot PIN?"}
                    </Button>
                  )}
                  {isForgotPassword && (
                    <Button 
                      variant="link" 
                      className="h-auto p-0 text-[10px] text-muted-foreground" 
                      onClick={() => setIsForgotPassword(false)}
                    >
                      Cancel Reset
                    </Button>
                  )}
                </div>
                
                <p className="text-[10px] text-muted-foreground leading-relaxed font-semibold">
                  {isForgotPassword 
                    ? "Enter the 6-digit verification code sent to your email, along with your new PIN."
                    : (hasPIN ? "A 4-digit PIN is required to authorize all withdrawal requests. You must provide your current PIN to change it." : "A 4-digit PIN is required to authorize all withdrawal requests. Please set up a PIN to enable withdrawals.")
                  }
                </p>

                <div className="space-y-3">
                  {isForgotPassword ? (
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-muted-foreground uppercase">Verification Code</Label>
                      <Input
                        maxLength={6}
                        className="bg-muted/10 h-10 text-sm tracking-widest text-center font-bold"
                        value={pinForm.resetCode}
                        onChange={(e) => setPinForm(prev => ({ ...prev, resetCode: e.target.value.replace(/\D/g, '') }))}
                        placeholder="••••••"
                      />
                    </div>
                  ) : (
                    hasPIN && (
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Current PIN</Label>
                        <Input
                          type={showPin ? "text" : "password"}
                          maxLength={4}
                          className="bg-muted/10 h-10 text-sm tracking-widest text-center font-bold"
                          value={pinForm.currentPin}
                          onChange={(e) => setPinForm(prev => ({ ...prev, currentPin: e.target.value.replace(/\D/g, '') }))}
                        />
                      </div>
                    )
                  )}
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-muted-foreground uppercase">New PIN</Label>
                      <div className="relative">
                        <Input
                          type={showPin ? "text" : "password"}
                          maxLength={4}
                          className="bg-muted/10 h-10 text-sm tracking-[0.2em] text-center font-bold pr-10"
                          value={pinForm.newPin}
                          onChange={(e) => setPinForm(prev => ({ ...prev, newPin: e.target.value.replace(/\D/g, '') }))}
                        />
                        <button className="absolute right-0 top-0 h-full px-3 text-muted-foreground" onClick={() => setShowPin(!showPin)}>
                          {showPin ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-muted-foreground uppercase">Confirm PIN</Label>
                      <Input
                        type={showPin ? "text" : "password"}
                        maxLength={4}
                        className="bg-muted/10 h-10 text-sm tracking-[0.2em] text-center font-bold"
                        value={pinForm.confirmPin}
                        onChange={(e) => setPinForm(prev => ({ ...prev, confirmPin: e.target.value.replace(/\D/g, '') }))}
                      />
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={isForgotPassword ? handleResetPin : handleSavePin} 
                  variant="secondary" 
                  className="w-full font-bold text-xs h-10" 
                  disabled={isChangingPin}
                >
                  {isChangingPin ? <Loader2 className="animate-spin size-4" /> : (isForgotPassword ? "Reset PIN" : (hasPIN ? "Change PIN" : "Set PIN"))}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-8">

          {/* Business Details */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="border-b border-border/40 px-6 py-4 flex flex-row items-center justify-between bg-muted/10">
              <div>
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Smartphone className="size-4 text-primary" /> Business Details
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Your official business contact information.</CardDescription>
              </div>
              <Button onClick={handleSaveProfile} disabled={isSavingIdentity} className="h-9 px-6 font-bold text-xs">
                {isSavingIdentity ? "Saving..." : "Save Changes"}
              </Button>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Business Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} className="h-11 font-medium" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Phone Number</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="h-11 font-medium" placeholder="+8801..." />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Contact Email</Label>
                  <Input value={email} disabled className="h-11 bg-muted/30 cursor-not-allowed italic font-medium" />
                  <p className="text-[9px] text-muted-foreground">Registered email cannot be changed manually.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Verification Center (Relocated KYC Link) */}
          <Card className="border-border/60 shadow-sm overflow-hidden border-l-4 border-l-primary/50">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="p-6 space-y-2 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck className="size-5 text-primary" />
                    <h3 className="text-base font-black tracking-tight">Verification Center</h3>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-lg font-medium leading-relaxed">
                    Identity verification is required for high-volume transactions and enhanced platform security. 
                    {kycStatus === "NOT_SUBMITTED" && " Submit your NID or Passport to get verified today."}
                    {kycStatus === "REJECTED" && " Your previous submission was rejected. Please review and resubmit."}
                  </p>
                  {kycStatus === "REJECTED" && kycNotes && (
                    <div className="mt-2 p-2 px-3 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2">
                      <AlertCircle className="size-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-rose-600 font-bold italic">{kycNotes}</p>
                    </div>
                  )}
                </div>
                <div className="bg-muted/20 p-6 flex items-center justify-center border-t md:border-t-0 md:border-l border-border/40">
                  <Link href="/merchant/kyc">
                    <Button className="font-bold px-8 h-12 shadow-sm rounded-full">
                      {kycStatus === "NOT_SUBMITTED" ? "Start Verification" : 
                       kycStatus === "REJECTED" ? "Resubmit Documents" : "View Status"}
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settlement Settings (Tabs style but simplified) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Crypto Wallet */}
            <Card className="border-border/60 shadow-sm flex flex-col">
              <CardHeader className="pb-3 bg-muted/10 border-b border-border/40">
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Wallet className="size-4 text-primary" /> Crypto Settlement
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex-1 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Network</Label>
                  <Select value={walletNetwork} onValueChange={(v) => setWalletNetwork(v as WalletNetwork)}>
                    <SelectTrigger className="h-10 text-sm font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {NETWORK_OPTIONS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <div className="size-2 rounded-full" style={{ backgroundColor: opt.color }} />
                            {opt.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Address</Label>
                  <Input value={walletAddress} onChange={e => setWalletAddress(e.target.value)} className="font-mono text-xs h-10" placeholder="TLa2..." />
                </div>
                
                <div className="space-y-2 pt-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                    <QrCode className="size-3 text-primary" /> Wallet QR Code
                  </Label>
                  <div className="flex flex-col gap-3">
                    <label htmlFor="walletQr" className="flex flex-col items-center justify-center border-2 border-dashed border-border/40 rounded-xl p-4 bg-muted/20 hover:bg-muted/40 hover:border-primary/40 transition-all cursor-pointer group min-h-[120px]">
                      {qrPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={qrPreview} alt="QR Preview" className="h-24 w-24 object-contain rounded-lg" />
                      ) : (
                        <>
                          <Upload className="size-5 text-muted-foreground group-hover:text-primary mb-2 transition-colors" />
                          <p className="text-[10px] font-bold uppercase tracking-wider">{qrFileName ?? "Upload QR"}</p>
                        </>
                      )}
                      <Input id="walletQr" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                  </div>
                </div>

                <Button onClick={handleSaveWallet} variant="secondary" className="w-full font-bold text-xs h-10 mt-2" disabled={isSavingWallet}>
                  {isSavingWallet ? "Saving..." : "Save Wallet"}
                </Button>
              </CardContent>
            </Card>

            {/* Local Methods Summary */}
            <Card className="border-border/60 shadow-sm flex flex-col">
              <CardHeader className="pb-3 bg-muted/10 border-b border-border/40 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Smartphone className="size-4 text-primary" /> Local Methods
                </CardTitle>
                <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold" onClick={() => setIsMethodDialogOpen(true)}>
                  <Plus className="size-3 mr-1" /> Add
                </Button>
              </CardHeader>
              <CardContent className="p-6 flex-1">
                {methods.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <Smartphone className="size-8 mb-2" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">No methods added</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {methods.slice(0, 3).map(m => (
                      <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/20 border border-border/40">
                        <div className="flex items-center gap-2">
                          <div className={`size-6 rounded flex items-center justify-center text-[8px] font-black text-white ${m.type === 'BKASH' ? 'bg-pink-500' : 'bg-orange-500'}`}>
                            {m.type.slice(0, 2)}
                          </div>
                          <span className="text-xs font-bold">{m.number}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {m.isDefault && <Badge className="text-[7px] h-3.5 px-1 bg-primary/20 text-primary border-none font-black uppercase">Default</Badge>}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-6 text-muted-foreground hover:text-primary"
                            onClick={() => {
                              setEditingMethod(m)
                              setMethodForm({
                                type: m.type as "BKASH" | "NAGAD",
                                number: m.number,
                                label: m.label || "",
                                isDefault: m.isDefault
                              })
                              setIsMethodDialogOpen(true)
                            }}
                          >
                            <Pencil className="size-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-6 text-muted-foreground hover:text-rose-500"
                            onClick={() => handleDeleteMethod(m.id)}
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {methods.length > 3 && (
                      <p className="text-[10px] text-center text-muted-foreground font-bold italic">+ {methods.length - 3} more methods</p>
                    )}
                  </div>
                )}
                <Button 
                  variant="outline" 
                  className="w-full mt-4 h-10 text-xs font-bold" 
                  onClick={() => {
                    setEditingMethod(null)
                    setMethodForm({ type: "BKASH", number: "", label: "", isDefault: false })
                    setIsMethodDialogOpen(true)
                  }}
                >
                  Manage Methods
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Local Method Dialog */}
      <Dialog open={isMethodDialogOpen} onOpenChange={setIsMethodDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">{editingMethod ? "Edit Method" : "Add New Method"}</DialogTitle>
            <DialogDescription>Add or update your local withdrawal numbers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Method Type</Label>
              <div className="grid grid-cols-2 gap-3">
                {["BKASH", "NAGAD"].map(type => (
                  <Button
                    key={type}
                    variant="outline"
                    className={`h-12 font-black transition-all ${methodForm.type === type ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20" : ""}`}
                    onClick={() => setMethodForm(prev => ({ ...prev, type: type as any }))}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Phone Number</Label>
              <Input
                value={methodForm.number}
                onChange={e => setMethodForm(prev => ({ ...prev, number: e.target.value }))}
                placeholder="017..."
                className="h-11 font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Label (Optional)</Label>
              <Input
                value={methodForm.label}
                onChange={e => setMethodForm(prev => ({ ...prev, label: e.target.value }))}
                placeholder="Personal, Work, etc."
                className="h-11 font-medium"
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={methodForm.isDefault}
                onChange={e => setMethodForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                className="size-4 rounded border-border ring-offset-background focus:ring-primary"
              />
              <Label htmlFor="isDefault" className="text-xs font-bold cursor-pointer">Set as default method</Label>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsMethodDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveMethod} className="font-bold">Save Method</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
