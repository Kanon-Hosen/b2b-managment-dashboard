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
  Phone,
  MessageCircle,
  Share2,
  Settings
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
  const [platformName, setPlatformName] = React.useState("Merchant Platform")
  const [minWithdrawalAmount, setMinWithdrawalAmount] = React.useState("10")
  const [telegramUrl, setTelegramUrl] = React.useState("")
  const [whatsappUrl, setWhatsappUrl] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [showAddress, setShowAddress] = React.useState(false)
  const [twoFAEnabled, setTwoFAEnabled] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)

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
          if (data.usdtToBdtRate) setUsdtRate(data.usdtToBdtRate.toString())
          if (data.platformName) setPlatformName(data.platformName)
          if (data.minWithdrawalAmount) setMinWithdrawalAmount(data.minWithdrawalAmount.toString())
          if (data.telegramUrl) setTelegramUrl(data.telegramUrl)
          if (data.whatsappUrl) setWhatsappUrl(data.whatsappUrl)
        }
      } catch (error) {
        console.error("Failed to load settings:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSettings()
  }, [])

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
        {/* Tab list — pill/underline hybrid */}
        <TabsList className="mb-6 h-auto p-0 bg-transparent border-b border-border/60 w-full justify-start rounded-none gap-0">
          {[
            { value: "general", icon: Settings, label: "General" },
            { value: "payment", icon: Wallet, label: "Payment" },
            { value: "security", icon: Shield, label: "Security" },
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
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    type={showAddress ? "text" : "password"}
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

              {/* Mobile Mobile Banking Numbers */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bkashNumber" className="flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="size-3.5 text-muted-foreground" />
                    bKash Number
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="bkashNumber"
                      value={bkashNumber}
                      onChange={(e) => setBkashNumber(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="bg-background h-10 flex-1"
                    />
                    <Select value={bkashType} onValueChange={setBkashType}>
                      <SelectTrigger className="w-[140px] h-10 bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SEND_MONEY">Send Money</SelectItem>
                        <SelectItem value="CASH_OUT">Cash Out</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nagadNumber" className="flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="size-3.5 text-muted-foreground" />
                    Nagad Number
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="nagadNumber"
                      value={nagadNumber}
                      onChange={(e) => setNagadNumber(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="bg-background h-10 flex-1"
                    />
                    <Select value={nagadType} onValueChange={setNagadType}>
                      <SelectTrigger className="w-[140px] h-10 bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SEND_MONEY">Send Money</SelectItem>
                        <SelectItem value="CASH_OUT">Cash Out</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* USDT/BDT Rate */}
              <div className="space-y-2">
                <Label htmlFor="usdtRate" className="flex items-center gap-1.5 text-sm font-medium">
                  <TrendingUp className="size-3.5 text-muted-foreground" />
                  Daily USDT to BDT Rate
                </Label>
                <div className="relative">
                  <Input
                    id="usdtRate"
                    type="number"
                    step="0.01"
                    min="1"
                    value={usdtRate}
                    onChange={(e) => setUsdtRate(e.target.value)}
                    className="bg-background h-10 pl-8"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">৳</span>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <AlertCircle className="size-3" />
                  This rate will be used for all crypto payments today.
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
                <Button variant="outline" size="sm" type="button" onClick={() => window.location.reload()}>
                  <RefreshCw className="size-3.5 mr-1.5" />
                  Reset
                </Button>
                <Button
                  size="sm"
                  disabled={isSaving}
                  onClick={async () => {
                    if (!currency) { toast.error("Please select a currency"); return }
                    if (!usdtRate || isNaN(Number(usdtRate))) { toast.error("Please enter a valid rate"); return }

                    setIsSaving(true);
                    try {
                      const res = await fetch("/api/admin/settings", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          platformName,
                          minWithdrawalAmount: parseFloat(minWithdrawalAmount),
                          adminWalletCurrency: currency,
                          adminWalletAddress: walletAddress,
                          bkashNumber,
                          bkashType,
                          nagadNumber,
                          nagadType,
                          usdtToBdtRate: parseFloat(usdtRate),
                          telegramUrl,
                          whatsappUrl
                        })
                      });

                      if (res.ok) {
                        toast.success("Payment settings saved successfully")
                      } else {
                        toast.error("Failed to save settings")
                      }
                    } catch (error) {
                      toast.error("An error occurred")
                    } finally {
                      setIsSaving(false)
                    }
                  }}
                >
                  {isSaving ? "Saving..." : "Save Payment Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>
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
                  <Label htmlFor="minWithdrawalAmount" className="flex items-center gap-1.5 text-sm font-medium">
                    <Coins className="size-3.5 text-muted-foreground" />
                    Minimum Withdrawal Amount
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-muted-foreground font-medium text-sm">$</span>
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

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  disabled={isSaving}
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      const res = await fetch("/api/admin/settings", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ telegramUrl, whatsappUrl })
                      });
                      if (res.ok) toast.success("Support channels updated")
                      else toast.error("Failed to update channels")
                    } catch {
                      toast.error("Network error saving channels")
                    } finally {
                      setIsSaving(false)
                    }
                  }}
                >
                  {isSaving ? "Saving..." : "Save Channels"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-end border-t border-border pt-5 pb-2">
            <Button
              size="sm"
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
                      minWithdrawalAmount: parseFloat(minWithdrawalAmount),
                      adminWalletCurrency: currency,
                      adminWalletAddress: walletAddress,
                      bkashNumber,
                      bkashType,
                      nagadNumber,
                      nagadType,
                      usdtToBdtRate: parseFloat(usdtRate),
                      telegramUrl,
                      whatsappUrl
                    })
                  });

                  if (res.ok) {
                    toast.success("Global Settings saved successfully");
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
              {isSaving ? "Saving..." : "Save Global Settings"}
            </Button>
          </div>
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
        </TabsContent>
      </Tabs>
    </div >
  )
}
