"use client"

import * as React from "react"
import { 
  ShieldCheck, 
  FileText, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Clock,
  User,
  ArrowRight,
  ExternalLink,
  Info,
  ChevronRight,
  Maximize2,
  X
} from "lucide-react"
import NextImage from "next/image"
import { toast } from "sonner"
import { 
  getMerchantsAction 
} from "@/lib/actions/merchant"
import type { Merchant, KycStatus } from "@/lib/types"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatCurrency } from "@/components/shared/data-table-toolbar"

export default function KycApprovalsPage() {
  const [merchants, setMerchants] = React.useState<Merchant[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [selectedMerchant, setSelectedMerchant] = React.useState<Merchant | null>(null)
  const [isReviewOpen, setIsReviewOpen] = React.useState(false)
  const [kycNotes, setKycNotes] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [previewImage, setPreviewImage] = React.useState<string | null>(null)

  const fetchPendingKyc = React.useCallback(async () => {
    setLoading(true)
    try {
      // Reusing getMerchantsAction with kycStatus: PENDING filter
      const result = await getMerchantsAction({
        page: 1,
        limit: 100, // Fetch many for this focused view
        statusFilter: "all",
        search: search
      })

      if (result.merchants) {
        // Filter for PENDING or REJECTED to show ongoing/problematic ones? 
        // User specifically asked for "approved jate admin korte pare", so PENDING is key.
        const pending = (result.merchants as unknown as Merchant[]).filter(m => m.kycStatus === "PENDING")
        setMerchants(pending)
      }
    } catch (error) {
      console.error("Failed to fetch pending KYC:", error)
      toast.error("Failed to sync verification queue")
    } finally {
      setLoading(false)
    }
  }, [search])

  React.useEffect(() => {
    fetchPendingKyc()
  }, [fetchPendingKyc])

  const handleKycAction = async (status: KycStatus) => {
    if (!selectedMerchant) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/merchants/${selectedMerchant.id}/kyc`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes: kycNotes }),
      })

      if (response.ok) {
        toast.success(`Identity Certification ${status === "APPROVED" ? "Granted" : "Denied"}`)
        setIsReviewOpen(false)
        fetchPendingKyc()
      } else {
        const data = await response.json()
        toast.error(data.error || "Failed to update certification status")
      }
    } catch (error) {
      toast.error("Network synchronization error")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Premium Header */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/20 backdrop-blur-md border border-white/10">
                <ShieldCheck className="size-6 text-primary-foreground" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight italic uppercase italic">KYC Audit Center</h1>
            </div>
            <p className="text-slate-400 font-medium max-w-md">
              Review and authenticate merchant identity documents to maintain platform integrity.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl p-4 rounded-3xl border border-white/10">
            <div className="text-center px-4 border-r border-white/10">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pending</p>
              <p className="text-2xl font-black text-primary">{merchants.length}</p>
            </div>
            <div className="text-center px-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Queue Status</p>
              <p className="text-2xl font-black text-emerald-400">ACTIVE</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Filter */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                <Search className="size-4 text-primary" /> SEARCH QUEUE
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <Input 
                  placeholder="Merchant name or email..." 
                  className="pl-10 h-12 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white transition-all font-medium"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Separator />
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-3">
                <Info className="size-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs font-bold text-amber-700 italic leading-relaxed">
                  Tip: Documents should match the legal name and show clear, high-resolution details.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Audit Queue */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200">
              <Clock className="size-12 text-slate-200 animate-pulse mb-4" />
              <p className="text-slate-400 font-bold uppercase tracking-tighter">Synchronizing Audit Logs...</p>
            </div>
          ) : merchants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200 text-center px-6">
              <div className="size-20 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
                <CheckCircle2 className="size-10 text-emerald-500/30" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight italic">QUEUE CLEARED</h2>
              <p className="text-slate-500 font-medium max-w-sm mt-2">
                All merchant certifications are up to date. Excellent work, Auditor.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {merchants.map((merchant) => (
                <Card 
                  key={merchant.id} 
                  className="group border-none shadow-lg shadow-slate-200/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 rounded-[2rem] overflow-hidden"
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row md:items-center">
                      <div className="p-8 flex-1 space-y-4">
                        <div className="flex items-center justify-between">
                          <Badge className="bg-amber-500 font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-widest border-none">
                            PENDING AUDIT
                          </Badge>
                          <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter">
                            SUBMITTED: {merchant.kycSubmittedAt ? new Date(merchant.kycSubmittedAt).toLocaleDateString() : 'RECENTLY'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="size-14 rounded-2xl bg-slate-100 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                            <User className="size-7 text-slate-300 group-hover:text-primary transition-colors" />
                          </div>
                          <div>
                            <h3 className="text-xl font-black tracking-tighter text-slate-900 uppercase italic">
                              {merchant.kycFullName || merchant.name}
                            </h3>
                            <p className="text-sm text-slate-400 font-bold">{merchant.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pt-2">
                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase text-slate-500">
                             {merchant.kycType?.replace('_', ' ')} CERTIFICATE
                          </div>
                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase text-slate-500">
                             ID: {merchant.kycDocumentNumber}
                          </div>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-6 flex flex-col justify-center gap-3 border-l border-slate-100 md:w-48">
                        <Button 
                          onClick={() => {
                            setSelectedMerchant(merchant)
                            setKycNotes(merchant.kycNotes || "")
                            setIsReviewOpen(true)
                          }}
                          className="w-full rounded-2xl font-black h-12 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all gap-2 italic uppercase"
                        >
                          AUDIT <ArrowRight className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Dashboard Modal */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-[900px] p-0 overflow-hidden border-none rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.2)]">
          <div className="h-[90vh] flex flex-col">
            <DialogHeader className="p-8 bg-slate-900 text-white flex flex-row items-center justify-between text-left sm:text-left space-y-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  <DialogTitle className="text-2xl font-black tracking-tight italic uppercase">Identity Verification</DialogTitle>
                </div>
                <DialogDescription className="text-slate-400 text-sm font-bold">
                  Auditing credentials for: <span className="text-white">{selectedMerchant?.name}</span>
                </DialogDescription>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsReviewOpen(false)}
                className="rounded-full text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="size-5" />
              </Button>
            </DialogHeader>

            <div className="flex-1 min-h-0 overflow-y-auto">
              <div className="p-8 space-y-10">
                {/* Data Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Full Legal Name", value: selectedMerchant?.kycFullName },
                    { label: "Document Type", value: selectedMerchant?.kycType?.replace('_', ' ') },
                    { label: "Identification ID", value: selectedMerchant?.kycDocumentNumber }
                  ].map((item, idx) => (
                    <div key={idx} className={`p-4 rounded-3xl bg-slate-50 border border-slate-100 space-y-1 ${(item as any).className || ""}`}>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                      <p className="font-black text-slate-900 border-b-2 border-primary/20 inline-block">{item.value || 'N/A'}</p>
                    </div>
                  ))}
                </div>

                {/* Image Gallery */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <FileText className="size-4 text-primary" /> Visual Evidence
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Front Document */}
                    <div className="space-y-2 group">
                      <div className="flex items-center justify-between px-1">
                         <span className="text-[10px] font-black text-slate-500 uppercase">Document Primary (Front)</span>
                         <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycFrontImage || null)} />
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycFrontImage || null)}>
                        {selectedMerchant?.kycFrontImage ? (
                          <NextImage 
                            src={selectedMerchant.kycFrontImage} 
                            alt="Front" 
                            fill 
                            unoptimized={true}
                            className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Primary record missing</div>
                        )}
                        <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                      </div>
                    </div>

                    {/* Back Document (optional) */}
                    {(selectedMerchant?.kycType === "NID" || selectedMerchant?.kycType === "DRIVING_LICENSE") && (
                      <div className="space-y-2 group">
                        <div className="flex items-center justify-between px-1">
                           <span className="text-[10px] font-black text-slate-500 uppercase">Document Secondary (Back)</span>
                           <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycBackImage || null)} />
                        </div>
                        <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycBackImage || null)}>
                          {selectedMerchant?.kycBackImage ? (
                            <NextImage 
                              src={selectedMerchant.kycBackImage} 
                              alt="Back" 
                              fill 
                              unoptimized={true}
                              className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Secondary record missing</div>
                          )}
                          <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                        </div>
                      </div>
                    )}

                    {/* Selfie */}
                    <div className="space-y-2 group">
                      <div className="flex items-center justify-between px-1">
                         <span className="text-[10px] font-black text-slate-500 uppercase">Biometric Verification (Selfie)</span>
                         <Maximize2 className="size-3 text-slate-300 group-hover:text-primary transition-colors cursor-pointer" onClick={() => setPreviewImage(selectedMerchant?.kycSelfieImage || null)} />
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] bg-slate-100 border-2 border-slate-100 overflow-hidden relative group/img shadow-inner cursor-zoom-in" onClick={() => setPreviewImage(selectedMerchant?.kycSelfieImage || null)}>
                        {selectedMerchant?.kycSelfieImage ? (
                          <NextImage 
                            src={selectedMerchant.kycSelfieImage} 
                            alt="Selfie" 
                            fill 
                            unoptimized={true}
                            className="object-contain group-hover/img:scale-105 transition-transform duration-700" 
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-300 italic text-xs">Biometric record missing</div>
                        )}
                        <div className="absolute inset-0 bg-primary/0 group-hover/img:bg-primary/10 transition-colors duration-300" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Audit Comments */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <Info className="size-4 text-primary" /> Audit Determinations
                  </h3>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase italic">Reviewer Feedback (Secure Transmission)</Label>
                    <Textarea 
                      placeholder="Specify findings or reasons for disapproval..." 
                      className="min-h-[120px] rounded-[2rem] border-slate-200 bg-slate-50 focus:bg-white transition-all font-medium p-6 text-sm"
                      value={kycNotes}
                      onChange={(e) => setKycNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-4">
              <Button 
                variant="outline" 
                size="lg"
                className="flex-1 h-14 rounded-2xl font-black uppercase italic border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 gap-2 border-2"
                onClick={() => handleKycAction("REJECTED")}
                disabled={isSubmitting}
              >
                <XCircle className="size-5" /> Deny Certification
              </Button>
              <Button 
                size="lg"
                className="flex-1 h-14 rounded-2xl font-black uppercase italic bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-200 gap-2"
                onClick={() => handleKycAction("APPROVED")}
                disabled={isSubmitting}
              >
                <CheckCircle2 className="size-5" /> Grant Certification
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Preview Overlay */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-black/95 shadow-none overflow-hidden rounded-[3rem]">
          <DialogTitle className="sr-only">Image Preview</DialogTitle>
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {previewImage && (
              <div className="relative w-full h-[90vh]">
                <NextImage 
                  src={previewImage} 
                  alt="Preview" 
                  fill 
                  unoptimized={true}
                  className="object-contain rounded-2xl shadow-2xl" 
                />
              </div>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setPreviewImage(null)}
              className="absolute top-6 right-6 text-white bg-white/10 hover:bg-white/20 rounded-full"
            >
              <XCircle className="size-8" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
