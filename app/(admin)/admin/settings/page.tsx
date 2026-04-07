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
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import NextImage from "next/image"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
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
  Phone,
  MessageCircle,
  Share2,
  Settings,
  Bitcoin,
  ArrowDownToLine,
  ArrowUpFromLine,
  Save,
  Ticket,
  UserPlus,
  UserMinus,
  Search,
  UserCheck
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

// ─── component ───────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const [qrFileName, setQrFileName] = React.useState<string | null>(null)
  const [qrPreview, setQrPreview] = React.useState<string | null>(null)
  const [currency, setCurrency] = React.useState<string>("USDT_TRC20")
  const [walletAddress, setWalletAddress] = React.useState("")
  const [bkashNumber, setBkashNumber] = React.useState("")
  const [bkashType, setBkashType] = React.useState("SEND_MONEY")
  const [nagadNumber, setNagadNumber] = React.useState("")
  const [nagadType, setNagadType] = React.useState("SEND_MONEY")
  const [usdtRate, setUsdtRate] = React.useState<string>("110")
  const [isBkashEnabled, setIsBkashEnabled] = React.useState(true)
  const [isNagadEnabled, setIsNagadEnabled] = React.useState(true)
  const [isUsdtEnabled, setIsUsdtEnabled] = React.useState(true)
  const [isBkashWithdrawalEnabled, setIsBkashWithdrawalEnabled] = React.useState(true)
  const [isNagadWithdrawalEnabled, setIsNagadWithdrawalEnabled] = React.useState(true)
  const [isUsdtWithdrawalEnabled, setIsUsdtWithdrawalEnabled] = React.useState(true)
  const [referralCommissionRate, setReferralCommissionRate] = React.useState<string>("0")
  const [platformName, setPlatformName] = React.useState("Merchant Platform")
  const [platformDescription, setPlatformDescription] = React.useState("")
  const [platformKeywords, setPlatformKeywords] = React.useState("")
  const [minWithdrawalAmount, setMinWithdrawalAmount] = React.useState("10")
  const [registrationBonus, setRegistrationBonus] = React.useState("0")
  const [telegramUrl, setTelegramUrl] = React.useState("")
  const [whatsappUrl, setWhatsappUrl] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [showAddress, setShowAddress] = React.useState(false)
  const [twoFAEnabled, setTwoFAEnabled] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [admins, setAdmins] = React.useState<any[]>([])
  const [staffSearch, setStaffSearch] = React.useState("")
  const [searchResult, setSearchResult] = React.useState<any | null>(null)
  const [isSearchingStaff, setIsSearchingStaff] = React.useState(false)

  const fetchAdmins = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/staff")
      if (res.ok) {
        setAdmins(await res.json())
      }
    } catch (error) {
      console.error("Failed to load staff:", error)
    }
  }, [])

  React.useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/admin/settings")
        if (res.ok) {
          const data = await res.json()
          if (data.adminWalletCurrency) setCurrency(data.adminWalletCurrency)
          if (data.adminWalletAddress) setWalletAddress(data.adminWalletAddress)
          if (data.bkashNumber) setBkashNumber(data.bkashNumber)
          if (data.bkashType) setBkashType(data.bkashType)
          if (data.nagadNumber) setNagadNumber(data.nagadNumber)
          if (data.nagadType) setNagadType(data.nagadType)
          if (data.isBkashEnabled !== undefined) setIsBkashEnabled(data.isBkashEnabled)
          if (data.isNagadEnabled !== undefined) setIsNagadEnabled(data.isNagadEnabled)
          if (data.isUsdtEnabled !== undefined) setIsUsdtEnabled(data.isUsdtEnabled)
          if (data.isBkashWithdrawalEnabled !== undefined) setIsBkashWithdrawalEnabled(data.isBkashWithdrawalEnabled)
          if (data.isNagadWithdrawalEnabled !== undefined) setIsNagadWithdrawalEnabled(data.isNagadWithdrawalEnabled)
          if (data.isUsdtWithdrawalEnabled !== undefined) setIsUsdtWithdrawalEnabled(data.isUsdtWithdrawalEnabled)
          if (data.usdtToBdtRate) setUsdtRate(data.usdtToBdtRate.toString())
          if (data.referralCommissionRate !== undefined) setReferralCommissionRate(data.referralCommissionRate.toString())
          if (data.platformName) setPlatformName(data.platformName)
          if (data.platformDescription) setPlatformDescription(data.platformDescription)
          if (data.platformKeywords) setPlatformKeywords(data.platformKeywords)
          if (data.minWithdrawalAmount) setMinWithdrawalAmount(data.minWithdrawalAmount.toString())
          if (data.registrationBonus !== undefined) setRegistrationBonus(data.registrationBonus.toString())
          if (data.telegramUrl) setTelegramUrl(data.telegramUrl)
          if (data.whatsappUrl) setWhatsappUrl(data.whatsappUrl)
          if (data.adminQrCodeUrl) setQrPreview(data.adminQrCodeUrl)
        }
      } catch (error) {
        console.error("Failed to load settings:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSettings()
    fetchAdmins()
  }, [fetchAdmins])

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

          // Compress the image aggressively to bypass NextJS body limits
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7)
          setQrPreview(dataUrl)
        }
        img.src = ev.target?.result as string
      }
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

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="size-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading Platform Settings...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* ── Page header ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
              <Settings className="size-4 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Platform Settings</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage global platform configurations, payment gateways, and security controls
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

      {/* ── Tabs ────────────────────────────────────────────── */}
      <Tabs defaultValue="general" className="w-full">
        {/* Tab list — scrollable on mobile */}
        {/* Tab list — scrollable on mobile */}
        <div className="w-full overflow-x-auto custom-scrollbar mb-6 pb-0.5 touch-pan-x">
          <TabsList className="inline-flex w-max h-auto p-0 bg-transparent border-b border-border/60 justify-start rounded-none gap-0 flex-nowrap">
          {[
            { value: "general", icon: Settings, label: "General" },
            { value: "payment", icon: Wallet, label: "Payment" },
            { value: "staff", icon: ShieldCheck, label: "Staff Management" },
            { value: "security", icon: Shield, label: "Security" },
          ].map(({ value, icon: Icon, label }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="relative flex items-center gap-2 px-6 py-3 text-sm font-black rounded-none border-0 bg-transparent text-muted-foreground shrink-0
                data-[state=active]:text-foreground data-[state=active]:shadow-none
                data-[state=active]:after:absolute data-[state=active]:after:bottom-[-1px]
                data-[state=active]:after:left-0 data-[state=active]:after:right-0
                data-[state=active]:after:h-[2.5px] data-[state=active]:after:bg-primary
                data-[state=active]:after:rounded-full
                hover:text-foreground/80 transition-all"
            >
              <Icon className="size-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

        {/* ── PAYMENT TAB ───────────────────────────────────── */}
        <TabsContent value="payment" className="space-y-6 mt-0">

          {/* Section 1: INCOMING PAYMENTS */}
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/10 p-4 mt-6 mb-4">
            <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-2">
              <ArrowDownToLine className="size-4" /> Merchant Deposits (Incoming)
            </h3>
            <p className="text-xs text-muted-foreground">Configure the wallets and mobile accounts where you receive order payments from merchants.</p>
          </div>

          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-transparent" />
            <CardHeader className="bg-muted/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex flex-1 items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10">
                    <Bitcoin className="size-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Crypto Wallet Configuration</CardTitle>
                    <CardDescription className="text-xs mt-0.5">Primary wallet to receive stablecoin payments</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2 bg-background p-1.5 px-3 rounded-md border border-border/40 shadow-sm">
                  <Switch id="usdt-enable" checked={isUsdtEnabled} onCheckedChange={setIsUsdtEnabled} />
                  <Label htmlFor="usdt-enable" className="text-xs font-semibold cursor-pointer">Accept USDT</Label>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-4 sm:grid-cols-2">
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
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: opt.color }}>
                              {opt.icon}
                            </span>
                            {opt.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="usdtRate" className="flex items-center gap-1.5 text-sm font-medium">
                    <TrendingUp className="size-3.5 text-muted-foreground" />
                    Exchange Rate (1 USDT = ? BDT)
                  </Label>
                  <div className="relative">
                    <Input id="usdtRate" type="number" step="0.01" min="1" value={usdtRate} onChange={(e) => setUsdtRate(e.target.value)} className="bg-background h-10 pl-8" />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">৳</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminWallet" className="flex items-center gap-1.5 text-sm font-medium">
                  <Globe className="size-3.5 text-muted-foreground" />
                  Wallet Address
                </Label>
                <div className="relative">
                  <Input id="adminWallet" value={walletAddress} onChange={(e) => setWalletAddress(e.target.value)} type={showAddress ? "text" : "password"} className="bg-background font-mono text-sm pr-20 h-10" />
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowAddress(!showAddress)}>
                      {showAddress ? <EyeOff className="size-3.5 text-muted-foreground" /> : <Eye className="size-3.5 text-muted-foreground" />}
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                      {copied ? <CheckCircle2 className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <Label className="flex items-center gap-1.5 text-sm font-medium">
                  <QrCode className="size-3.5 text-muted-foreground" />
                  Payment QR Code
                </Label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <label htmlFor="qrCode" className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl p-6 bg-muted/20 hover:bg-muted/40 hover:border-primary/40 transition-all cursor-pointer group">
                    {qrPreview ? (
                      <div className="relative h-28 w-28">
                        <NextImage
                          src={qrPreview}
                          alt="QR Preview"
                          fill
                          className="object-contain rounded-lg"
                          unoptimized={qrPreview.startsWith('data:')}
                        />
                      </div>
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
                    {["Use a high-resolution image (\u2265 300 \u00d7 300 px)", "The QR must link to your wallet address", "Displayed to merchants on payment screens", "Re-upload if you change your wallet address"].map((tip) => (
                      <div key={tip} className="flex items-start gap-2">
                        <CheckCircle2 className="size-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-blue-400 to-transparent" />
            <CardHeader className="bg-muted/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10">
                  <Smartphone className="size-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-base">MFS Deposit Accounts</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-4 rounded-xl border border-border/40 bg-card p-4 shadow-sm relative">
                  <div className="flex items-center gap-3 border-b border-border/40 pb-3">
                    <div className="flex flex-1 items-center gap-2">
                      <span className="flex items-center justify-center size-8 rounded-md bg-pink-500/10 text-pink-600 border border-pink-500/20">
                        <Phone className="size-4" />
                      </span>
                      <Label className="font-semibold text-sm">bKash Pay-In</Label>
                    </div>
                    <div className="flex items-center space-x-2 bg-muted/50 p-1 px-2 rounded-md border border-border/40">
                      <Switch id="bkash-enable" checked={isBkashEnabled} onCheckedChange={setIsBkashEnabled} />
                      <Label htmlFor="bkash-enable" className="text-xs font-semibold cursor-pointer">Accept</Label>
                    </div>
                  </div>
                  <div className="space-y-2 pt-1">
                    <Label htmlFor="bkashNumber" className="text-xs text-muted-foreground">Admin Receiving Number</Label>
                    <div className="flex gap-2">
                      <Input id="bkashNumber" value={bkashNumber} onChange={(e) => setBkashNumber(e.target.value)} placeholder="017XXXXXXXX" className="bg-background h-10 flex-1 font-mono text-sm" />
                      <Select value={bkashType} onValueChange={setBkashType}>
                        <SelectTrigger className="w-[125px] h-10 bg-background text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SEND_MONEY">Send Money</SelectItem>
                          <SelectItem value="CASH_OUT">Cash Out</SelectItem>
                          <SelectItem value="PAYMENT">Payment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 rounded-xl border border-border/40 bg-card p-4 shadow-sm relative">
                  <div className="flex items-center gap-3 border-b border-border/40 pb-3">
                    <div className="flex flex-1 items-center gap-2">
                      <span className="flex items-center justify-center size-8 rounded-md bg-orange-500/10 text-orange-600 border border-orange-500/20">
                        <Phone className="size-4" />
                      </span>
                      <Label className="font-semibold text-sm">Nagad Pay-In</Label>
                    </div>
                    <div className="flex items-center space-x-2 bg-muted/50 p-1 px-2 rounded-md border border-border/40">
                      <Switch id="nagad-enable" checked={isNagadEnabled} onCheckedChange={setIsNagadEnabled} />
                      <Label htmlFor="nagad-enable" className="text-xs font-semibold cursor-pointer">Accept</Label>
                    </div>
                  </div>
                  <div className="space-y-2 pt-1">
                    <Label htmlFor="nagadNumber" className="text-xs text-muted-foreground">Admin Receiving Number</Label>
                    <div className="flex gap-2">
                      <Input id="nagadNumber" value={nagadNumber} onChange={(e) => setNagadNumber(e.target.value)} placeholder="017XXXXXXXX" className="bg-background h-10 flex-1 font-mono text-sm" />
                      <Select value={nagadType} onValueChange={setNagadType}>
                        <SelectTrigger className="w-[125px] h-10 bg-background text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SEND_MONEY">Send Money</SelectItem>
                          <SelectItem value="CASH_OUT">Cash Out</SelectItem>
                          <SelectItem value="PAYMENT">Payment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: OUTGOING WITHDRAWALS */}
          <div className="rounded-xl border border-rose-500/20 bg-rose-50/50 dark:bg-rose-950/10 p-4 mb-2 mt-10">
            <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-400 mb-1 flex items-center gap-2">
              <ArrowUpFromLine className="size-4" /> Merchant Withdrawals (Outgoing)
            </h3>
            <p className="text-xs text-muted-foreground">Select which payment methods merchants are currently allowed to use to withdraw their earnings.</p>
          </div>

          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 w-full bg-gradient-to-r from-rose-500 via-rose-400 to-transparent" />
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-3">
                <div className="flex md:flex-row flex-col space-y-3 md:space-y-0 rounded-xl border border-border/40 bg-card p-4 shadow-sm relative transition-colors items-center justify-between">
                  <Label className="flex items-center gap-2.5 font-semibold text-sm">
                    <span className="flex items-center justify-center size-8 rounded-lg bg-emerald-500/10 text-emerald-600">
                      <Bitcoin className="size-4" />
                    </span>
                    USDT Payouts
                  </Label>
                  <Switch id="usdt-withdraw-enable" checked={isUsdtWithdrawalEnabled} onCheckedChange={setIsUsdtWithdrawalEnabled} />
                </div>
                <div className="flex md:flex-row flex-col space-y-3 md:space-y-0 rounded-xl border border-border/40 bg-card p-4 shadow-sm relative transition-colors items-center justify-between">
                  <Label className="flex items-center gap-2.5 font-semibold text-sm">
                    <span className="flex items-center justify-center size-8 rounded-lg bg-pink-500/10 text-pink-600">
                      <Phone className="size-4" />
                    </span>
                    bKash Payouts
                  </Label>
                  <Switch id="bkash-withdraw-enable" checked={isBkashWithdrawalEnabled} onCheckedChange={setIsBkashWithdrawalEnabled} />
                </div>
                <div className="flex md:flex-row flex-col space-y-3 md:space-y-0 rounded-xl border border-border/40 bg-card p-4 shadow-sm relative transition-colors items-center justify-between">
                  <Label className="flex items-center gap-2.5 font-semibold text-sm">
                    <span className="flex items-center justify-center size-8 rounded-lg bg-orange-500/10 text-orange-600">
                      <Phone className="size-4" />
                    </span>
                    Nagad Payouts
                  </Label>
                  <Switch id="nagad-withdraw-enable" checked={isNagadWithdrawalEnabled} onCheckedChange={setIsNagadWithdrawalEnabled} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* UNIFIED SAVE ACTION BAR */}
          <div className="sticky bottom-4 z-10 flex flex-col sm:flex-row items-center justify-between mt-8 p-4 rounded-2xl bg-background/95 backdrop-blur-xl border border-border/60 shadow-lg shadow-black/5 gap-4">
            <div className="w-full sm:w-auto text-center sm:text-left">
              <p className="text-sm font-semibold">Ready to deploy changes?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Unsaved toggles will naturally revert if you navigate away.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button variant="outline" size="sm" type="button" className="flex-1 sm:flex-none" onClick={() => window.location.reload()}>
                <RefreshCw className="size-3.5 mr-1.5" />
                Discard
              </Button>
              <Button
                size="sm"
                className="flex-1 sm:flex-none shadow-md"
                disabled={isSaving}
                onClick={async () => {
                  if (!currency) { toast.error("Please select a crypto network"); return }
                  if (!usdtRate || isNaN(Number(usdtRate))) { toast.error("Please enter a valid USDT rate"); return }

                  setIsSaving(true);
                  try {
                    const res = await fetch("/api/admin/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        platformName,
                        platformDescription,
                        platformKeywords,
                        minWithdrawalAmount: parseFloat(minWithdrawalAmount),
                        registrationBonus: parseFloat(registrationBonus) || 0,
                        adminWalletCurrency: currency,
                        adminWalletAddress: walletAddress,
                        bkashNumber,
                        bkashType,
                        nagadNumber,
                        nagadType,
                        isBkashEnabled,
                        isNagadEnabled,
                        isUsdtEnabled,
                        isBkashWithdrawalEnabled,
                        isNagadWithdrawalEnabled,
                        isUsdtWithdrawalEnabled,
                        usdtToBdtRate: parseFloat(usdtRate),
                        adminQrCodeUrl: qrPreview || undefined,
                      })
                    });
                    if (res.ok) {
                      const updated = await res.json();
                      if (updated.isBkashEnabled !== undefined) setIsBkashEnabled(updated.isBkashEnabled);
                      if (updated.isNagadEnabled !== undefined) setIsNagadEnabled(updated.isNagadEnabled);
                      if (updated.isUsdtEnabled !== undefined) setIsUsdtEnabled(updated.isUsdtEnabled);
                      if (updated.isBkashWithdrawalEnabled !== undefined) setIsBkashWithdrawalEnabled(updated.isBkashWithdrawalEnabled);
                      if (updated.isNagadWithdrawalEnabled !== undefined) setIsNagadWithdrawalEnabled(updated.isNagadWithdrawalEnabled);
                      if (updated.isUsdtWithdrawalEnabled !== undefined) setIsUsdtWithdrawalEnabled(updated.isUsdtWithdrawalEnabled);
                      toast.success("All Financial Settings successfully deployed!");
                    } else {
                      toast.error("Failed to save settings");
                    }
                  } catch (error) {
                    toast.error("An error occurred");
                  } finally {
                    setIsSaving(false);
                  }
                }}
              >
                <Save className="size-3.5 mr-1.5" />
                {isSaving ? "Deploying..." : "Save Financial Settings"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* ── GENERAL TAB ──────────────────────────────────── */}
        <TabsContent value="general" className="space-y-6 mt-0">

          {/* Platform Configuration */}
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-violet-500 via-primary to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10">
                  <Globe className="size-4 text-violet-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Platform Configuration</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Define global brand identity and aggregate boundaries
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="platformName" className="flex items-center gap-1.5 text-sm font-medium">
                    <Settings className="size-3.5 text-muted-foreground" />
                    Platform Name
                  </Label>
                  <Input
                    id="platformName"
                    value={platformName}
                    onChange={(e) => setPlatformName(e.target.value)}
                    placeholder="Merchant Platform"
                    className="bg-background h-10"
                  />
                  <p className="text-[11px] text-muted-foreground">Changes the navigation logo throughout the platform</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="platformDescription" className="flex items-center gap-1.5 text-sm font-medium">
                    <Globe className="size-3.5 text-muted-foreground" />
                    Site Description
                  </Label>
                  <Input
                    id="platformDescription"
                    value={platformDescription}
                    onChange={(e) => setPlatformDescription(e.target.value)}
                    placeholder="Enter site description for SEO and WhatsApp sharing"
                    className="bg-background h-10"
                  />
                  <p className="text-[11px] text-muted-foreground">Appears in Google search and social media previews</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="platformKeywords" className="flex items-center gap-1.5 text-sm font-medium">
                    <Key className="size-3.5 text-muted-foreground" />
                    SEO Keywords
                  </Label>
                  <Input
                    id="platformKeywords"
                    value={platformKeywords}
                    onChange={(e) => setPlatformKeywords(e.target.value)}
                    placeholder="e.g. merchant, b2b, management"
                    className="bg-background h-10"
                  />
                  <p className="text-[11px] text-muted-foreground">Comma-separated search terms</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minWithdrawalAmount" className="flex items-center gap-1.5 text-sm font-medium">
                    <Coins className="size-3.5 text-muted-foreground" />
                    Minimum Withdrawal Amount
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-muted-foreground font-medium text-sm">৳</span>
                    </div>
                    <Input
                      id="minWithdrawalAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={minWithdrawalAmount}
                      onChange={(e) => setMinWithdrawalAmount(e.target.value)}
                      placeholder="10.00"
                      className="pl-8 bg-background h-10"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">Lowest allowed request for merchant cashout</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationBonus" className="flex items-center gap-1.5 text-sm font-medium">
                    <Ticket className="size-3.5 text-muted-foreground" />
                    Registration Bonus (BDT)
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-muted-foreground font-medium text-sm">৳</span>
                    </div>
                    <Input
                      id="registrationBonus"
                      type="number"
                      step="0.01"
                      min="0"
                      value={registrationBonus}
                      onChange={(e) => setRegistrationBonus(e.target.value)}
                      placeholder="0.00"
                      className="pl-8 bg-background h-10"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">Bonus credited to merchant wallet after KYC approval. Set 0 to disable.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referralCommissionRate" className="flex items-center gap-1.5 text-sm font-medium">
                    <TrendingUp className="size-3.5 text-muted-foreground" />
                    Referral Commission Rate (%)
                  </Label>
                  <div className="relative">
                    <Input
                      id="referralCommissionRate"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={referralCommissionRate}
                      onChange={(e) => setReferralCommissionRate(e.target.value)}
                      placeholder="0.00"
                      className="pr-8 bg-background h-10"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-muted-foreground font-medium text-sm">%</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Commission percentage for referred merchant earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60 overflow-hidden">
            <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-primary to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10">
                  <Share2 className="size-4 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Merchant Support Channels</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Configure the Telegram and WhatsApp links to present to merchants
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="telegramUrl" className="flex items-center gap-1.5 text-sm font-medium">
                    <MessageCircle className="size-3.5 text-muted-foreground" />
                    Telegram Link
                  </Label>
                  <Input
                    id="telegramUrl"
                    value={telegramUrl}
                    onChange={(e) => setTelegramUrl(e.target.value)}
                    placeholder="https://t.me/your_channel"
                    className="bg-background h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappUrl" className="flex items-center gap-1.5 text-sm font-medium">
                    <MessageCircle className="size-3.5 text-muted-foreground" />
                    WhatsApp Link
                  </Label>
                  <Input
                    id="whatsappUrl"
                    value={whatsappUrl}
                    onChange={(e) => setWhatsappUrl(e.target.value)}
                    placeholder="https://wa.me/1234567890"
                    className="bg-background h-10"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border/40 p-3 space-y-1.5">
                <p className="text-xs font-medium text-foreground/70">Widget Behavior</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  Leaving a link blank removes it from the Merchant Dashboard.
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  Links trigger a pop-up alert the very first time a merchant logs in.
                </p>
              </div>

            </CardContent>
          </Card>

          {/* UNIFIED SAVE ACTION BAR */}
          <div className="sticky bottom-4 z-10 flex flex-col sm:flex-row items-center justify-between mt-8 p-4 rounded-2xl bg-background/95 backdrop-blur-xl border border-border/60 shadow-lg shadow-black/5 gap-4">
            <div className="w-full sm:w-auto text-center sm:text-left">
              <p className="text-sm font-semibold">Ready to deploy changes?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Unsaved toggles will naturally revert if you navigate away.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button variant="outline" size="sm" type="button" className="flex-1 sm:flex-none" onClick={() => window.location.reload()}>
                <RefreshCw className="size-3.5 mr-1.5" />
                Discard
              </Button>
              <Button
                size="sm"
                className="flex-1 sm:flex-none shadow-md"
                disabled={isSaving}
                onClick={async () => {
                  if (!platformName || !minWithdrawalAmount || isNaN(Number(minWithdrawalAmount))) {
                    toast.error("Please provide valid platform settings");
                    return;
                  }

                  setIsSaving(true);
                  try {
                    const res = await fetch("/api/admin/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        platformName,
                        platformDescription,
                        platformKeywords,
                        minWithdrawalAmount: parseFloat(minWithdrawalAmount),
                        registrationBonus: parseFloat(registrationBonus) || 0,
                        adminWalletCurrency: currency,
                        adminWalletAddress: walletAddress,
                        bkashNumber,
                        bkashType,
                        nagadNumber,
                        nagadType,
                        isBkashEnabled,
                        isNagadEnabled,
                        isUsdtEnabled,
                        isBkashWithdrawalEnabled,
                        isNagadWithdrawalEnabled,
                        isUsdtWithdrawalEnabled,
                        usdtToBdtRate: parseFloat(usdtRate),
                        referralCommissionRate: parseFloat(referralCommissionRate),
                        telegramUrl,
                        whatsappUrl,
                        adminQrCodeUrl: qrPreview || undefined,
                      })
                    });

                    if (res.ok) {
                      toast.success("All General Settings successfully deployed!");
                    } else {
                      toast.error("Failed to save settings");
                    }
                  } catch (error) {
                    toast.error("An error occurred");
                  } finally {
                    setIsSaving(false);
                  }
                }}
              >
                <Save className="size-3.5 mr-1.5" />
                {isSaving ? "Deploying..." : "Save General Settings"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* ── STAFF MANAGEMENT TAB ───────────────────────── */}
        <TabsContent value="staff" className="space-y-6 mt-0">
          {/* Section 1: Promote Admin */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-transparent" />
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/10">
                  <UserPlus className="size-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <CardTitle className="text-base">Grant Administrator Access</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Search for an existing merchant by email to promote them to admin status.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by exact email address..."
                    className="pl-9 h-11 bg-muted/20"
                    value={staffSearch}
                    onChange={(e) => setStaffSearch(e.target.value)}
                  />
                </div>
                <Button
                  className="h-11 px-6 font-bold"
                  disabled={isSearchingStaff || !staffSearch}
                  onClick={async () => {
                    setIsSearchingStaff(true);
                    setSearchResult(null);
                    try {
                      const res = await fetch(`/api/admin/staff?email=${encodeURIComponent(staffSearch)}`);
                      if (res.ok) {
                        const users = await res.json();
                        if (users.length > 0) {
                          setSearchResult(users[0]);
                        } else {
                          toast.error("No user found with this email");
                        }
                      }
                    } catch {
                      toast.error("Search failed");
                    } finally {
                      setIsSearchingStaff(false);
                    }
                  }}
                >
                  {isSearchingStaff ? <RefreshCw className="size-4 animate-spin mr-2" /> : <Search className="size-4 mr-2" />}
                  Search
                </Button>
              </div>

              {searchResult && (
                <div className="rounded-2xl border border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/10 p-5 mt-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="size-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                        <UserCheck className="size-6 text-indigo-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-base text-indigo-950 dark:text-indigo-200 truncate">{searchResult.name}</p>
                        <p className="text-xs text-indigo-700/70 font-medium truncate italic">{searchResult.email}</p>
                        <Badge variant="outline" className="mt-1.5 uppercase text-[9px] font-black tracking-widest bg-indigo-100 border-indigo-200 text-indigo-800">
                          Role: {searchResult.role}
                        </Badge>
                      </div>
                    </div>

                    {searchResult.role === 'MERCHANT' ? (
                      <Button
                        className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black italic uppercase text-xs gap-2 shadow-lg shadow-indigo-200"
                        onClick={async () => {
                          try {
                            const res = await fetch("/api/admin/staff", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ userId: searchResult.id, role: "ADMIN" })
                            });
                            if (res.ok) {
                              toast.success("User promoted to Administrator!");
                              setSearchResult(null);
                              setStaffSearch("");
                              fetchAdmins();
                            } else {
                              toast.error("Promotion failed");
                            }
                          } catch { toast.error("Error occurred"); }
                        }}
                      >
                        <ShieldCheck className="size-4" />
                        Promote to Admin
                      </Button>
                    ) : (
                      <p className="text-xs font-black text-indigo-600 italic bg-indigo-500/5 px-3 py-2 rounded-lg border border-indigo-500/10">Already an Admin</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 2: Current Admins */}
          <Card className="border-border/60 overflow-hidden shadow-sm">
            <div className="h-0.5 w-full bg-gradient-to-r from-indigo-500 to-transparent" />
            <CardHeader className="pb-0 pt-6">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10">
                  <ShieldCheck className="size-4 text-emerald-600" />
                </div>
                <CardTitle className="text-base font-bold">Active Administrators</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto mt-4 px-4 pb-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/40 bg-muted/5">
                      <th className="py-4 px-4 text-xs font-black uppercase text-muted-foreground tracking-widest">Admin Details</th>
                      <th className="py-4 px-4 text-xs font-black uppercase text-muted-foreground tracking-widest">Status</th>
                      <th className="py-4 px-4 text-xs font-black uppercase text-muted-foreground tracking-widest text-right">Protection</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {admins.map((admin) => (
                      <tr key={admin.id} className="group hover:bg-muted/10 transition-colors">
                        <td className="py-5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="size-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-black text-primary text-xs shrink-0">
                              {admin.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-foreground truncate">{admin.name}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{admin.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-5 px-4">
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-black uppercase tracking-tighter gap-1">
                            <div className="size-1.5 rounded-full bg-emerald-500" />
                            {admin.status || "ACTIVE"}
                          </Badge>
                        </td>
                        <td className="py-5 px-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9 px-3 rounded-lg text-rose-600 text-rose-700 hover:bg-rose-50 font-bold transition-all gap-1.5"
                            onClick={async () => {
                              if (confirm(`Are you sure you want to demote ${admin.name} to Merchant status?`)) {
                                try {
                                  const res = await fetch("/api/admin/staff", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ userId: admin.id, role: "MERCHANT" })
                                  });
                                  if (res.ok) {
                                    toast.success("Demoted successfully");
                                    fetchAdmins();
                                  } else {
                                    const data = await res.json();
                                    toast.error(data.error || "Demotion failed");
                                  }
                                } catch { toast.error("Error occurred"); }
                              }
                            }}
                          >
                            <UserMinus className="size-3.5" />
                            Remove Admin
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── SECURITY TAB ──────────────────────────────────── */}
        <TabsContent value="security" className="space-y-6 mt-0">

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
                    placeholder="Enter your current password"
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
                      placeholder="Enter new password"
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
                      placeholder="Re-enter new password"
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

            </CardContent>
          </Card>

          {/* UNIFIED SAVE ACTION BAR */}
          <div className="sticky bottom-4 z-10 flex flex-col sm:flex-row items-center justify-between mt-8 p-4 rounded-2xl bg-background/95 backdrop-blur-xl border border-border/60 shadow-lg shadow-black/5 gap-4">
            <div className="w-full sm:w-auto text-center sm:text-left">
              <p className="text-sm font-semibold">Change Administrator Password</p>
              <p className="text-xs text-muted-foreground mt-0.5">You may be required to log back in after updating your credentials.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button variant="outline" size="sm" type="button" className="flex-1 sm:flex-none" onClick={() => {
                setPwFields({ current: "", next: "", confirm: "" });
              }}>
                <RefreshCw className="size-3.5 mr-1.5" />
                Cancel
              </Button>
              <Button
                size="sm"
                className="flex-1 sm:flex-none shadow-md"
                disabled={isSaving || !pwFields.current || pw.length < 8 || pwFields.next !== pwFields.confirm || !/[A-Z]/.test(pw) || !/[0-9!@#$%^&*]/.test(pw)}
                onClick={async () => {
                  if (!pwFields.current) { toast.error("Please enter your current password"); return; }
                  if (pwFields.next !== pwFields.confirm) { toast.error("New passwords do not match"); return; }
                  if (pw.length < 8) { toast.error("New password must be at least 8 characters"); return; }

                  setIsSaving(true);
                  try {
                    const res = await fetch("/api/auth/change-password", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        currentPassword: pwFields.current,
                        newPassword: pwFields.next,
                      }),
                    });
                    const data = await res.json();
                    if (res.ok) {
                      toast.success("Password updated successfully");
                      setPwFields({ current: "", next: "", confirm: "" });
                    } else {
                      toast.error(data.error || "Failed to update password");
                    }
                  } catch {
                    toast.error("Network error. Please try again.");
                  } finally {
                    setIsSaving(false);
                  }
                }}
              >
                <Lock className="size-3.5 mr-1.5" />
                {isSaving ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
