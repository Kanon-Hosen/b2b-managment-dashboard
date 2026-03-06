"use client"

import * as React from "react"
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
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  Key,
  QrCode,
  Wallet,
  Upload,
  Coins,
  Shield,
  Bell,
  Copy,
  CheckCircle2,
  TrendingUp,
  ArrowDownRight,
  ArrowUpRight,
  Globe,
  Lock,
  RefreshCw,
  Eye,
  EyeOff,
  AlertCircle,
  Smartphone,
  Monitor,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  Clock,
  MapPin,
  Chrome,
  Activity,
} from "lucide-react"

// ─── static data ─────────────────────────────────────────────────────────────

const CRYPTO_OPTIONS = [
  { value: "USDT_TRC20", label: "USDT (TRC20)", icon: "₮", color: "#26A17B" },
  { value: "USDT_ERC20", label: "USDT (ERC20)", icon: "₮", color: "#627EEA" },
  { value: "BTC", label: "Bitcoin (BTC)", icon: "₿", color: "#F7931A" },
  { value: "ETH", label: "Ethereum (ETH)", icon: "Ξ", color: "#627EEA" },
  { value: "USDC", label: "USD Coin (USDC)", icon: "$", color: "#2775CA" },
  { value: "BNB", label: "BNB Chain (BNB)", icon: "B", color: "#F3BA2F" },
]

const STAT_CARDS = [
  {
    label: "Total Received",
    value: "$124,850.00",
    change: "+12.5%",
    up: true,
    icon: TrendingUp,
    gradient: "from-emerald-500/20 to-emerald-500/5",
    iconColor: "text-emerald-500",
  },
  {
    label: "Pending Withdrawals",
    value: "$8,240.00",
    change: "3 pending",
    up: false,
    icon: ArrowUpRight,
    gradient: "from-amber-500/20 to-amber-500/5",
    iconColor: "text-amber-500",
  },
  {
    label: "Total Settlements",
    value: "$116,610.00",
    change: "+2.3%",
    up: true,
    icon: ArrowDownRight,
    gradient: "from-violet-500/20 to-violet-500/5",
    iconColor: "text-violet-500",
  },
]

const ACTIVE_SESSIONS = [
  {
    device: "Chrome on macOS",
    icon: Chrome,
    location: "Paris, France",
    time: "Now · Current session",
    current: true,
  },
  {
    device: "Mobile App — Android",
    icon: Smartphone,
    location: "Amsterdam, Netherlands",
    time: "2 hours ago",
    current: false,
  },
  {
    device: "Safari on Windows",
    icon: Monitor,
    location: "London, UK",
    time: "Yesterday, 18:42",
    current: false,
  },
]

const ACTIVITY_LOG = [
  { event: "Password changed", time: "Today, 09:14", icon: Key, color: "text-violet-500 bg-violet-500/10" },
  { event: "New session from mobile", time: "Today, 08:02", icon: Smartphone, color: "text-blue-500 bg-blue-500/10" },
  { event: "2FA enabled", time: "Yesterday", icon: ShieldCheck, color: "text-emerald-500 bg-emerald-500/10" },
  { event: "Failed login attempt", time: "2 days ago", icon: ShieldAlert, color: "text-red-500 bg-red-500/10" },
]

// ─── component ───────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const [qrFileName, setQrFileName] = React.useState<string | null>(null)
  const [qrPreview, setQrPreview] = React.useState<string | null>(null)
  const [currency, setCurrency] = React.useState<string>("USDT_TRC20")
  const [walletAddress, setWalletAddress] = React.useState(
    "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD38"
  )
  const [copied, setCopied] = React.useState(false)
  const [showAddress, setShowAddress] = React.useState(false)
  const [twoFAEnabled, setTwoFAEnabled] = React.useState(false)

  const [notifs, setNotifs] = React.useState({
    newOrder: true,
    payment: true,
    withdrawal: true,
    suspicious: true,
    digest: false,
    lowBalance: true,
  })

  // password fields
  const [pwFields, setPwFields] = React.useState({
    current: "",
    next: "",
    confirm: "",
  })
  const [showPw, setShowPw] = React.useState({
    current: false,
    next: false,
    confirm: false,
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setQrFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => setQrPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Wallet address copied!")
  }

  const selectedCrypto = CRYPTO_OPTIONS.find((c) => c.value === currency)

  // simple strength meter
  const pw = pwFields.next
  const strength =
    pw.length === 0 ? 0
      : pw.length < 6 ? 1
        : pw.length < 10 ? 2
          : /[A-Z]/.test(pw) && /[0-9!@#$%]/.test(pw) ? 4
            : 3
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength]
  const strengthColor = ["", "bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"][strength]

  return (
    <div className="space-y-8">
      {/* ── Page header ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
              <Wallet className="size-4 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Wallet Settings</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage wallet addresses, payment gateway, and notification preferences
          </p>
        </div>
        <Badge
          variant="outline"
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Gateway Active
        </Badge>
      </div>

      {/* ── Stat cards ──────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-3">
        {STAT_CARDS.map((stat) => (
          <div
            key={stat.label}
            className={`relative overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br ${stat.gradient} p-5`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className={`text-xs mt-1 font-medium ${stat.up ? "text-emerald-500" : "text-amber-500"}`}>
                  {stat.change}
                </p>
              </div>
              <div className={`flex items-center justify-center rounded-lg bg-background/50 p-2.5 ${stat.iconColor}`}>
                <stat.icon className="size-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ────────────────────────────────────────────── */}
      <Tabs defaultValue="payment" className="w-full">
        {/* Tab list — pill/underline hybrid */}
        <TabsList className="mb-6 h-auto p-0 bg-transparent border-b border-border/60 w-full justify-start rounded-none gap-0">
          {[
            { value: "payment", icon: Wallet, label: "Payment" },
            { value: "general", icon: Shield, label: "Security" },
            { value: "notifications", icon: Bell, label: "Notifications" },
          ].map(({ value, icon: Icon, label }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="relative flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-none border-0 bg-transparent text-muted-foreground
                data-[state=active]:text-foreground data-[state=active]:shadow-none
                data-[state=active]:after:absolute data-[state=active]:after:bottom-[-1px]
                data-[state=active]:after:left-0 data-[state=active]:after:right-0
                data-[state=active]:after:h-[2px] data-[state=active]:after:bg-primary
                data-[state=active]:after:rounded-full
                hover:text-foreground/80 transition-colors"
            >
              <Icon className="size-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ── PAYMENT TAB ───────────────────────────────────── */}
        <TabsContent value="payment" className="space-y-6 mt-0">
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-primary via-violet-500 to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                  <Wallet className="size-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Crypto Wallet Configuration</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Primary wallet to receive merchant payments
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Currency selector — full width */}
              <div className="space-y-2">
                <Label htmlFor="currency" className="flex items-center gap-1.5 text-sm font-medium">
                  <Coins className="size-3.5 text-muted-foreground" />
                  Network / Currency
                </Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="currency" className="bg-background h-10">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CRYPTO_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <span className="flex items-center gap-2">
                          <span
                            className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: opt.color }}
                          >
                            {opt.icon}
                          </span>
                          {opt.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Wallet address */}
              <div className="space-y-2">
                <Label htmlFor="adminWallet" className="flex items-center gap-1.5 text-sm font-medium">
                  <Globe className="size-3.5 text-muted-foreground" />
                  Wallet Address
                  {selectedCrypto && (
                    <Badge variant="secondary" className="ml-1 text-[10px] py-0 h-4">
                      {selectedCrypto.label}
                    </Badge>
                  )}
                </Label>
                <div className="relative">
                  <Input
                    id="adminWallet"
                    value={
                      showAddress
                        ? walletAddress
                        : walletAddress.slice(0, 6) + "•••••••••••••••••••••" + walletAddress.slice(-6)
                    }
                    onChange={(e) => setWalletAddress(e.target.value)}
                    className="bg-background font-mono text-sm pr-20 h-10"
                  />
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button
                      type="button" variant="ghost" size="icon" className="h-8 w-8"
                      onClick={() => setShowAddress(!showAddress)}
                    >
                      {showAddress
                        ? <EyeOff className="size-3.5 text-muted-foreground" />
                        : <Eye className="size-3.5 text-muted-foreground" />}
                    </Button>
                    <Button
                      type="button" variant="ghost" size="icon" className="h-8 w-8"
                      onClick={handleCopy}
                    >
                      {copied
                        ? <CheckCircle2 className="size-3.5 text-emerald-500" />
                        : <Copy className="size-3.5 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <AlertCircle className="size-3" />
                  This address receives all merchant payment settlements
                </p>
              </div>

              <Separator />

              {/* QR Code Upload */}
              <div className="space-y-3">
                <Label className="flex items-center gap-1.5 text-sm font-medium">
                  <QrCode className="size-3.5 text-muted-foreground" />
                  Payment QR Code
                </Label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <label
                    htmlFor="qrCode"
                    className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl p-6 bg-muted/20 hover:bg-muted/40 hover:border-primary/40 transition-all cursor-pointer group"
                  >
                    {qrPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={qrPreview} alt="QR Preview" className="h-28 w-28 object-contain rounded-lg" />
                    ) : (
                      <>
                        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-muted mb-3 group-hover:bg-primary/10 transition-colors">
                          <Upload className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <p className="text-sm font-medium">{qrFileName ?? "Upload QR Code"}</p>
                        <p className="text-xs text-muted-foreground mt-1">PNG or JPG · Max 2 MB</p>
                      </>
                    )}
                    <Input id="qrCode" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>

                  <div className="flex-1 rounded-xl bg-muted/30 border border-border/40 p-4 space-y-3">
                    <p className="text-xs font-semibold text-foreground/80 uppercase tracking-wider">QR Guidelines</p>
                    {[
                      "Use a high-resolution image (≥ 300 × 300 px)",
                      "The QR must link to your wallet address",
                      "Displayed to merchants on payment screens",
                      "Re-upload if you change your wallet address",
                    ].map((tip) => (
                      <div key={tip} className="flex items-start gap-2">
                        <CheckCircle2 className="size-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm">
                  <RefreshCw className="size-3.5 mr-1.5" />
                  Reset
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    if (!currency) { toast.error("Please select a currency"); return }
                    toast.success("Payment settings saved successfully")
                  }}
                >
                  Save Payment Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── SECURITY TAB ──────────────────────────────────── */}
        <TabsContent value="general" className="space-y-6 mt-0">

          {/* Change Password */}
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-violet-500 via-primary to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10">
                  <Key className="size-4 text-violet-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Change Password</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Update your administrator account credentials
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Current password */}
              <div className="space-y-2">
                <Label htmlFor="currentPassword" className="text-sm font-medium">Current Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                  <Input
                    id="currentPassword"
                    type={showPw.current ? "text" : "password"}
                    placeholder="••••••••"
                    value={pwFields.current}
                    onChange={(e) => setPwFields((p) => ({ ...p, current: e.target.value }))}
                    className="bg-background pl-9 pr-10 h-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPw((p) => ({ ...p, current: !p.current }))}
                  >
                    {showPw.current ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
              </div>

              {/* New + Confirm */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                    <Input
                      id="newPassword"
                      type={showPw.next ? "text" : "password"}
                      placeholder="••••••••"
                      value={pwFields.next}
                      onChange={(e) => setPwFields((p) => ({ ...p, next: e.target.value }))}
                      className="bg-background pl-9 pr-10 h-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPw((p) => ({ ...p, next: !p.next }))}
                    >
                      {showPw.next ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type={showPw.confirm ? "text" : "password"}
                      placeholder="••••••••"
                      value={pwFields.confirm}
                      onChange={(e) => setPwFields((p) => ({ ...p, confirm: e.target.value }))}
                      className="bg-background pl-9 pr-10 h-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))}
                    >
                      {showPw.confirm ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Strength meter */}
              {pw.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Password strength</p>
                    <p className={`text-xs font-semibold ${["", "text-red-500", "text-amber-500", "text-blue-500", "text-emerald-500"][strength]}`}>
                      {strengthLabel}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColor : "bg-muted"
                          }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Requirements */}
              <div className="rounded-lg bg-muted/40 border border-border/40 p-3 space-y-1.5">
                <p className="text-xs font-medium text-foreground/70">Password Requirements</p>
                {[
                  { text: "At least 8 characters", met: pw.length >= 8 },
                  { text: "One uppercase letter", met: /[A-Z]/.test(pw) },
                  { text: "One number or special character", met: /[0-9!@#$%^&*]/.test(pw) },
                ].map(({ text, met }) => (
                  <p key={text} className="text-xs text-muted-foreground flex items-center gap-1.5">
                    {met && pw.length > 0
                      ? <CheckCircle2 className="size-3 text-emerald-500" />
                      : <span className="inline-block w-3 h-3 rounded-full border border-muted-foreground/40" />}
                    {text}
                  </p>
                ))}
              </div>

              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => toast.success("Password updated successfully")}
                >
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Two-Factor Authentication */}
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-transparent" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10">
                    <Smartphone className="size-4 text-emerald-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Two-Factor Authentication</CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Add an extra layer of security to your account
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={twoFAEnabled}
                  onCheckedChange={(v) => {
                    setTwoFAEnabled(v)
                    toast.success(v ? "2FA enabled" : "2FA disabled")
                  }}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`rounded-xl border p-4 transition-all ${twoFAEnabled
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-border/40 bg-muted/20"
                }`}>
                <div className="flex items-start gap-3">
                  {twoFAEnabled
                    ? <ShieldCheck className="size-5 text-emerald-500 shrink-0 mt-0.5" />
                    : <ShieldAlert className="size-5 text-amber-500  shrink-0 mt-0.5" />}
                  <div>
                    <p className={`text-sm font-medium ${twoFAEnabled ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                      {twoFAEnabled ? "2FA is currently active" : "2FA is not enabled"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {twoFAEnabled
                        ? "Your account is protected with a time-based one-time password (TOTP)."
                        : "Enable 2FA to protect your admin account with an authenticator app."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Sessions */}
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-transparent" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10">
                    <Monitor className="size-4 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Active Sessions</CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Devices currently signed in to your account
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-500 border-red-500/30 hover:bg-red-500/10 hover:text-red-500"
                  onClick={() => toast.success("All other sessions revoked")}
                >
                  <LogOut className="size-3.5 mr-1.5" />
                  Revoke All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {ACTIVE_SESSIONS.map((s, i) => (
                <React.Fragment key={s.device}>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-muted">
                        <s.icon className="size-4 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{s.device}</p>
                          {s.current && (
                            <Badge variant="outline" className="text-[10px] h-4 px-1.5 bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                              This device
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <MapPin className="size-3 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">{s.location}</p>
                          <span className="text-muted-foreground/40">·</span>
                          <Clock className="size-3 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">{s.time}</p>
                        </div>
                      </div>
                    </div>
                    {!s.current && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-red-500 hover:text-red-500 hover:bg-red-500/10"
                        onClick={() => toast.success(`Session revoked`)}
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                  {i < ACTIVE_SESSIONS.length - 1 && <Separator />}
                </React.Fragment>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-orange-500 via-rose-500 to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-500/10">
                  <Activity className="size-4 text-orange-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Recent Security Activity</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Last 4 security-related events on your account
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {ACTIVITY_LOG.map((item) => (
                <div key={item.event} className="flex items-center gap-3">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${item.color}`}>
                    <item.icon className="size-3.5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.event}</p>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── NOTIFICATIONS TAB ─────────────────────────────── */}
        <TabsContent value="notifications" className="space-y-6 mt-0">
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500/10">
                  <Bell className="size-4 text-amber-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Notification Preferences</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Control which events trigger alerts for your account
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                {
                  key: "newOrder" as const,
                  label: "New Order Alerts",
                  desc: "Get notified when a new order is created",
                  badge: "Real-time",
                  badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                },
                {
                  key: "payment" as const,
                  label: "Payment Confirmations",
                  desc: "Get notified when a payment is confirmed on-chain",
                  badge: "Blockchain",
                  badgeColor: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
                },
                {
                  key: "withdrawal" as const,
                  label: "Withdrawal Requests",
                  desc: "Get notified when a merchant requests a withdrawal",
                  badge: "Action required",
                  badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                },
                {
                  key: "suspicious" as const,
                  label: "Suspicious Activity",
                  desc: "Get notified about flagged or unusual transactions",
                  badge: "Security",
                  badgeColor: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
                },
                {
                  key: "lowBalance" as const,
                  label: "Low Balance Alerts",
                  desc: "Notify when merchant balances drop below threshold",
                  badge: "Finance",
                  badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
                },
                {
                  key: "digest" as const,
                  label: "Daily Email Digest",
                  desc: "Receive a daily summary of all platform activity",
                  badge: "Daily",
                  badgeColor: "bg-muted text-muted-foreground border-border/60",
                },
              ].map((item, idx, arr) => (
                <React.Fragment key={item.key}>
                  <div className="flex items-center justify-between py-3.5">
                    <div className="flex-1 pr-4 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium cursor-pointer">{item.label}</Label>
                        <Badge variant="outline" className={`text-[10px] py-0 h-4 px-1.5 ${item.badgeColor}`}>
                          {item.badge}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={notifs[item.key]}
                      onCheckedChange={(v) => setNotifs((prev) => ({ ...prev, [item.key]: v }))}
                    />
                  </div>
                  {idx < arr.length - 1 && <Separator />}
                </React.Fragment>
              ))}

              <div className="flex justify-end pt-4">
                <Button size="sm" onClick={() => toast.success("Notification preferences saved")}>
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
