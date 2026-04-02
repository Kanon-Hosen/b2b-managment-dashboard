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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  Eye, EyeOff, Ticket, ShieldCheck, Loader2
} from "lucide-react"
import { toast } from "sonner"
import type { WalletNetwork, KycStatus } from "@/lib/types"
import Link from "next/link"
import NextImage from "next/image"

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
  const [referrals, setReferrals] = React.useState<any[]>([])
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
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement("canvas")
          const MAX_WIDTH = 800
          const MAX_HEIGHT = 800
          let width = img.width
          let height = img.height

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width
              width = MAX_WIDTH
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height
              height = MAX_HEIGHT
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          ctx?.drawImage(img, 0, 0, width, height)
          
          // Quality 0.7 for standard balance
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7)
          setQrPreview(dataUrl)
        }
        img.src = ev.target?.result as string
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
        setReferrals(data.referrals || [])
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
        <div className="h-[500px] bg-muted/20 rounded-xl w-full" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 pb-20 max-w-5xl space-y-8 animate-in fade-in duration-700">
      <PageHeader
        title="Account Settings"
        description="Manage your business profile, identity verification, and payment methods."
      />

      <Tabs defaultValue="general" className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto p-1.5 bg-muted/40 rounded-xl">
          <TabsTrigger value="general" className="py-2.5 text-xs font-bold rounded-lg transition-all data-[state=active]:bg-background data-[state=active]:shadow-sm">General</TabsTrigger>
          <TabsTrigger value="security" className="py-2.5 text-xs font-bold rounded-lg transition-all data-[state=active]:bg-background data-[state=active]:shadow-sm">Security</TabsTrigger>
          <TabsTrigger value="payouts" className="py-2.5 text-xs font-bold rounded-lg transition-all data-[state=active]:bg-background data-[state=active]:shadow-sm">Payout Methods</TabsTrigger>
          <TabsTrigger value="referrals" className="py-2.5 text-xs font-bold rounded-lg transition-all data-[state=active]:bg-background data-[state=active]:shadow-sm">Referrals</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 outline-none animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 gap-6">
            <Card className="border-none shadow-md overflow-hidden bg-gradient-to-br from-background to-muted/20">
              <div className="h-32 bg-gradient-to-r from-primary/30 via-primary/10 to-transparent border-b border-border/40" />
              <CardContent className="pt-0 pb-6 px-6 relative md:px-10">
                <div className="absolute -top-12 left-6 md:left-10">
                  <Avatar className="size-24 border-4 border-background shadow-lg">
                    <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-black">
                      {name ? name.slice(0, 2).toUpperCase() : "M"}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="pt-16 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight">{name || "Merchant User"}</h2>
                    <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                      {email} • {phone || "No phone added"}
                    </p>
                  </div>
                  <Badge variant="outline" className={`${statusInfo.color} bg-opacity-10 text-opacity-100 border-none px-3 py-1 text-xs font-black flex items-center gap-1.5 w-fit`} style={{ color: 'white', backgroundColor: statusInfo.color.replace('bg-', '') }}>
                    {statusInfo.icon} {statusInfo.label.toUpperCase()}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-border/60 shadow-sm border-t-4 border-t-primary/60 transition-all hover:shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-black flex items-center gap-2">
                    <Smartphone className="size-4 text-primary" /> Business Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Business Name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} className="h-11 font-medium bg-muted/20 focus:bg-background transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Phone Number</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} className="h-11 font-medium bg-muted/20 focus:bg-background transition-colors" placeholder="+8801..." />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Contact Email</Label>
                    <Input value={email} disabled className="h-11 bg-muted/30 cursor-not-allowed italic font-medium opacity-70" />
                  </div>
                  <Button onClick={handleSaveProfile} disabled={isSavingIdentity} className="w-full h-11 font-bold text-xs mt-2 hover:scale-[1.01] transition-transform">
                    {isSavingIdentity ? "Saving Updates..." : "Save Business Details"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm bg-gradient-to-b from-card to-muted/10 transition-all hover:shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-black flex items-center gap-2">
                    <ShieldCheck className="size-4 text-primary" /> Verification Center
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    Identity verification is required for high-volume transactions and enhanced platform security. Stay protected and unlock priority payouts.
                  </p>
                  
                  {kycStatus === "REJECTED" && kycNotes && (
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-3">
                      <AlertCircle className="size-4 text-rose-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-rose-700 font-bold leading-relaxed">{kycNotes}</p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-border/40">
                    <Link href="/merchant/kyc">
                      <Button variant={kycStatus === "APPROVED" ? "outline" : "default"} className="w-full h-12 font-black shadow-sm group hover:scale-[1.01] transition-all">
                        {kycStatus === "NOT_SUBMITTED" ? "Start Verification" : 
                         kycStatus === "REJECTED" ? "Resubmit Documents" : "View KYC Status"}
                        <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="outline-none animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/60 shadow-sm transition-all hover:shadow-md">
              <CardHeader className="pb-4 bg-muted/10 border-b border-border/40">
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Lock className="size-4 text-primary" /> Password Management
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Current Password</Label>
                    <Input
                      type="password"
                      className="bg-muted/20 h-11 text-sm focus:bg-background transition-colors"
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-border/40">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">New Password</Label>
                    <div className="relative">
                      <Input
                        type={showNew ? "text" : "password"}
                        className="bg-muted/20 pr-10 h-11 text-sm focus:bg-background transition-colors"
                        value={passwordForm.new}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, new: e.target.value }))}
                      />
                      <button className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground transition-colors" onClick={() => setShowNew(!showNew)}>
                        {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Confirm New Password</Label>
                    <Input
                      type={showNew ? "text" : "password"}
                      className="bg-muted/20 h-11 text-sm focus:bg-background transition-colors"
                      value={passwordForm.confirm}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm: e.target.value }))}
                    />
                  </div>
                </div>
                <Button onClick={handleChangePassword} className="w-full font-bold text-xs h-11 hover:scale-[1.01] transition-transform" disabled={isChangingPassword}>
                  {isChangingPassword ? <Loader2 className="animate-spin size-4" /> : "Update Password"}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm bg-gradient-to-br from-card to-primary/5 transition-all hover:shadow-md flex flex-col">
              <CardHeader className="pb-4 bg-muted/10 border-b border-border/40">
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Shield className="size-4 text-primary" /> Withdrawal PIN & Authorization
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-tight text-foreground/80">
                        {isForgotPassword ? "Reset PIN Setup" : "Authorization PIN"}
                      </h4>
                      <p className="text-[10px] text-muted-foreground mt-1 font-semibold max-w-[200px]">
                        {isForgotPassword 
                          ? "Enter the 6-digit verification code sent to your email."
                          : (hasPIN ? "Provide your current PIN to authorize changes." : "You must set a PIN to withdraw.")
                        }
                      </p>
                    </div>
                    {hasPIN && !isForgotPassword && (
                      <Button variant="outline" size="sm" className="h-8 text-[10px] font-black" onClick={handleForgotPin} disabled={isSendingReset}>
                        {isSendingReset ? "Sending..." : "Forgot PIN?"}
                      </Button>
                    )}
                    {isForgotPassword && (
                      <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black text-muted-foreground hover:text-foreground" onClick={() => setIsForgotPassword(false)}>
                        Cancel Reset
                      </Button>
                    )}
                  </div>

                  <div className="space-y-4 pt-2 border-t border-border/40">
                    {isForgotPassword ? (
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-muted-foreground uppercase text-primary">Email Verification Code</Label>
                        <Input
                          maxLength={6}
                          className="bg-background border-primary/30 h-12 text-lg tracking-[0.5em] text-center font-black !mt-1 focus:ring-primary/40 focus:border-primary"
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
                            className="bg-muted/20 h-11 text-sm tracking-[0.3em] text-center font-black focus:bg-background transition-colors"
                            value={pinForm.currentPin}
                            onChange={(e) => setPinForm(prev => ({ ...prev, currentPin: e.target.value.replace(/\D/g, '') }))}
                          />
                        </div>
                      )
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">{isForgotPassword || !hasPIN ? "New PIN" : "Replacement PIN"}</Label>
                        <div className="relative">
                          <Input
                            type={showPin ? "text" : "password"}
                            maxLength={4}
                            className="bg-muted/20 h-11 text-sm tracking-[0.3em] text-center font-black pr-10 focus:bg-background transition-colors border-primary/30"
                            value={pinForm.newPin}
                            onChange={(e) => setPinForm(prev => ({ ...prev, newPin: e.target.value.replace(/\D/g, '') }))}
                            placeholder="••••"
                          />
                          <button className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-primary transition-colors" onClick={() => setShowPin(!showPin)}>
                            {showPin ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Confirm PIN</Label>
                        <Input
                          type={showPin ? "text" : "password"}
                          maxLength={4}
                          className="bg-muted/20 h-11 text-sm tracking-[0.3em] text-center font-black focus:bg-background transition-colors border-primary/30"
                          value={pinForm.confirmPin}
                          onChange={(e) => setPinForm(prev => ({ ...prev, confirmPin: e.target.value.replace(/\D/g, '') }))}
                          placeholder="••••"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={isForgotPassword ? handleResetPin : handleSavePin} 
                  variant="default" 
                  className={`w-full font-black text-xs h-11 hover:scale-[1.01] transition-all shadow-md mt-4 ${isForgotPassword || !hasPIN ? "bg-primary hover:bg-primary/90" : ""}`}
                  disabled={isChangingPin}
                >
                  {isChangingPin ? <Loader2 className="animate-spin size-4" /> : (isForgotPassword ? "Apply PIN Reset" : (hasPIN ? "Update Active PIN" : "Activate Withdrawal PIN"))}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="outline-none animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/60 shadow-sm transition-all hover:shadow-md flex flex-col">
              <CardHeader className="pb-4 bg-muted/10 border-b border-border/40">
                <CardTitle className="text-sm font-black flex items-center gap-2">
                  <Wallet className="size-4 text-primary" /> Global Crypto Settlement
                </CardTitle>
                <CardDescription className="text-[11px] font-medium pt-1">Configure your receiving blockchain wallet for automated direct deposit crypto withdrawals.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Blockchain Network</Label>
                    <Select value={walletNetwork} onValueChange={(v) => setWalletNetwork(v as WalletNetwork)}>
                      <SelectTrigger className="h-11 text-sm font-bold bg-muted/20 focus:bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {NETWORK_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <div className="size-2 rounded-full shadow-sm" style={{ backgroundColor: opt.color }} />
                              {opt.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Receiving Address</Label>
                    <Input value={walletAddress} onChange={e => setWalletAddress(e.target.value)} className="font-mono text-xs h-11 bg-muted/20 focus:bg-background tracking-tight" placeholder="0x..." />
                  </div>
                  
                  <div className="space-y-2 pt-2">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                      <QrCode className="size-3 text-primary" /> Optional Routing QR
                    </Label>
                    <label htmlFor="walletQr" className="flex flex-col items-center justify-center border-2 border-dashed border-border/40 rounded-xl p-4 bg-muted/10 hover:bg-muted/30 hover:border-primary/50 transition-all cursor-pointer group h-[140px]">
                      {qrPreview ? (
                        <div className="relative h-28 w-28">
                          <NextImage 
                            src={qrPreview} 
                            alt="QR Preview" 
                            fill 
                            className="object-contain rounded-lg shadow-sm"
                            unoptimized={qrPreview.startsWith('data:')}
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center space-y-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <Upload className="size-6 text-primary mb-1" />
                          <p className="text-[10px] font-bold uppercase tracking-widest leading-tight text-center">{qrFileName ?? "Upload Address QR Code"}</p>
                          <p className="text-[9px] text-muted-foreground">Tap to browse</p>
                        </div>
                      )}
                      <Input id="walletQr" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                  </div>
                </div>

                <Button onClick={handleSaveWallet} variant="secondary" className="w-full font-bold text-xs h-11 mt-6 hover:scale-[1.01] transition-transform" disabled={isSavingWallet}>
                  {isSavingWallet ? "Confirming to Blockchain..." : "Save Crypto Configuration"}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm transition-all hover:shadow-md flex flex-col">
              <CardHeader className="pb-4 bg-muted/10 border-b border-border/40 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-black flex items-center gap-2">
                    <Smartphone className="size-4 text-primary" /> Local Wire Destinations
                  </CardTitle>
                  <CardDescription className="text-[11px] font-medium pt-1">bKash and Nagad payment methods.</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="h-8 px-3 text-[10px] font-black hover:bg-primary/10 hover:text-primary transition-colors" onClick={() => setIsMethodDialogOpen(true)}>
                  <Plus className="size-3 mr-1" /> Add Method
                </Button>
              </CardHeader>
              <CardContent className="p-0 flex flex-col">
                <div className="overflow-y-auto max-h-[360px] p-6 space-y-3">
                  {methods.filter(m => m.type !== 'USDT').length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-10">
                      <Smartphone className="size-10 mb-3" />
                      <p className="text-xs font-black uppercase tracking-widest">No local accounts mapped</p>
                    </div>
                  ) : (
                    methods.filter(m => m.type !== 'USDT').map(m => (
                      <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/10 border border-border/40 hover:bg-muted/30 transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className={`size-8 rounded-lg flex items-center justify-center text-[9px] font-black text-white shadow-sm transition-transform group-hover:scale-105 ${m.type === 'BKASH' ? 'bg-[#E3106D]' : 'bg-[#EF4A23]'}`}>
                            {m.type.slice(0, 2)}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-black tracking-wide">{m.number}</span>
                            {m.label && <span className="text-[10px] text-muted-foreground font-semibold">{m.label}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {m.isDefault && <Badge className="text-[8px] h-4 px-1.5 bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-wider">Default</Badge>}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-7 text-muted-foreground hover:text-primary hover:bg-background shadow-sm"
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
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-7 text-muted-foreground hover:text-rose-500 hover:bg-rose-50 shadow-sm"
                            onClick={() => handleDeleteMethod(m.id)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="referrals" className="outline-none animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-6">
          <Card className="border-border/60 shadow-sm overflow-hidden bg-gradient-to-br from-background to-primary/5 transition-all hover:shadow-md">
            <CardHeader className="pb-4 bg-muted/10 border-b border-border/40">
              <CardTitle className="text-sm font-black flex items-center gap-2">
                <Ticket className="size-4 text-primary" /> Affiliate & Referral Program
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 md:p-10 space-y-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-4 max-w-sm">
                <div>
                  <h3 className="text-lg font-black tracking-tight mb-1">Invite & Earn Revenue</h3>
                  <p className="text-xs font-semibold text-muted-foreground leading-relaxed">Share your unique code with other businesses and earn a flat commission for every successful transaction they process using our platform.</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">My Affiliate Code</Label>
                  <div className="flex gap-2">
                    <Input value={referralCode || "Loading..."} readOnly className="bg-background border-primary/20 font-mono tracking-widest h-12 text-sm text-foreground font-black flex-1" />
                    <Button
                      variant="default"
                      className="h-12 px-6 shadow-sm hover:scale-[1.02] transition-transform active:scale-95"
                      onClick={() => {
                        if (referralCode) {
                          navigator.clipboard.writeText(referralCode)
                          setCopiedReferral(true)
                          toast.success("Affiliate Code Copied!")
                          setTimeout(() => setCopiedReferral(false), 2000)
                        }
                      }}
                      disabled={!referralCode}
                    >
                      {copiedReferral ? <CheckCircle2 className="size-5 text-emerald-300" /> : <Copy className="size-5" />}
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="p-6 md:px-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 shadow-lg border-2 border-primary-foreground/10 text-primary-foreground flex flex-col items-center justify-center text-center flex-1 md:max-w-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
                <span className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Accumulated</span>
                <span className="text-4xl md:text-5xl font-black drop-shadow-sm tracking-tighter">৳{referralEarnings.toFixed(2)}</span>
                <Badge variant="secondary" className="mt-4 bg-white/20 hover:bg-white/30 text-white border-none font-bold text-[10px]">
                  LIFETIME REVENUE
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm transition-all hover:shadow-md flex flex-col">
            <CardHeader className="pb-4 bg-muted/10 border-b border-border/40">
              <CardTitle className="text-sm font-black flex items-center gap-2">
                <Smartphone className="size-4 text-primary" /> My Referred Downline
              </CardTitle>
              <CardDescription className="text-[11px] font-medium pt-1">Track merchants who have registered using your affiliate code.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                {referrals.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center opacity-40">
                    <Ticket className="size-10 mb-3" />
                    <p className="text-xs font-black uppercase tracking-widest">No referrals yet</p>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1 tracking-wider">Share your code to start building your network</p>
                  </div>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 text-xs uppercase font-black text-muted-foreground">
                      <tr>
                        <th className="px-6 py-4 rounded-tl-lg">Merchant</th>
                        <th className="px-6 py-4">Verification Status</th>
                        <th className="px-6 py-4">Commission Yield</th>
                        <th className="px-6 py-4 text-right rounded-tr-lg">Joined At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40 font-medium">
                      {referrals.map((user: any) => (
                        <tr key={user.id} className="hover:bg-muted/10 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8">
                                <AvatarFallback className="text-[10px] font-black bg-primary/10 text-primary">
                                  {user.name ? user.name.slice(0, 2).toUpperCase() : "M"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="text-xs font-black text-foreground/90">{user.name || "Unknown Merchant"}</span>
                                <span className="text-[10px] text-muted-foreground font-semibold">{user.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={user.kycStatus === "APPROVED" ? "outline" : "secondary"} className={`text-[9px] font-black uppercase tracking-wider ${user.kycStatus === "APPROVED" ? "border-emerald-500 text-emerald-600 bg-emerald-50" : ""}`}>
                              {user.kycStatus === "NOT_SUBMITTED" ? "Unverified" : user.kycStatus}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-xs font-black text-primary">
                            ৳{(user.generatedCommission || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-xs text-muted-foreground font-semibold">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
      </Tabs>

      {/* Local Method Dialog remains outside Tabs tree naturally */}
      <Dialog open={isMethodDialogOpen} onOpenChange={setIsMethodDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">{editingMethod ? "Edit Method Configuration" : "Add Payment Method"}</DialogTitle>
            <DialogDescription>Map your local bKash or Nagad numbers for receiving fund transfers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Financial Provider</Label>
              <div className="grid grid-cols-2 gap-3">
                {["BKASH", "NAGAD"].map(type => (
                  <Button
                    key={type}
                    variant="outline"
                    className={`h-12 font-black transition-all shadow-sm ${methodForm.type === type ? "border-primary bg-primary text-primary-foreground ring-1 ring-primary/40 -translate-y-0.5" : "hover:bg-muted"}`}
                    onClick={() => setMethodForm(prev => ({ ...prev, type: type as any }))}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Active Phone Number</Label>
              <Input
                value={methodForm.number}
                onChange={e => setMethodForm(prev => ({ ...prev, number: e.target.value }))}
                placeholder="Ex. 01712345678"
                className="h-11 font-bold text-base"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight">Alias/Label (Optional)</Label>
              <Input
                value={methodForm.label}
                onChange={e => setMethodForm(prev => ({ ...prev, label: e.target.value }))}
                placeholder="Personal, Work, Priority..."
                className="h-11 font-medium bg-muted/10 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pt-2 bg-muted/20 p-3 rounded-lg border border-border/40">
              <input
                type="checkbox"
                id="isDefault"
                checked={methodForm.isDefault}
                onChange={e => setMethodForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                className="size-4 rounded border-border ring-offset-background focus:ring-primary text-primary"
              />
              <Label htmlFor="isDefault" className="text-xs font-bold cursor-pointer">Set as your default preferred method</Label>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0 mt-2">
            <Button variant="ghost" onClick={() => setIsMethodDialogOpen(false)} className="font-bold">Discard</Button>
            <Button onClick={handleSaveMethod} className="font-black px-6 shadow-md hover:scale-[1.02] transition-transform">Configure Method</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
