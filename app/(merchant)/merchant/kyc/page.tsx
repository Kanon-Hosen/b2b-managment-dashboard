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
import { Badge } from "@/components/ui/badge"
import {
  Shield, 
  Upload, 
  Camera, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  FileText,
  Loader2,
  X,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  Info,
  User,
  Image as ImageIcon,
  Check,
  ArrowRight,
  Fingerprint,
  Clock
} from "lucide-react"
import { toast } from "sonner"
import type { KycStatus, KycType } from "@/lib/types"
import Link from "next/link"
import NextImage from "next/image"
import { useRouter } from "next/navigation"

const STEPS = [
  { id: 1, title: "Identity", icon: User },
  { id: 2, title: "Documents", icon: FileText },
  { id: 3, title: "Verification", icon: Camera },
  { id: 4, title: "Review", icon: CheckCircle2 }
] 

export default function KycVerificationPage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(true)
  const [currentStep, setCurrentStep] = React.useState(1)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // KYC state
  const [kycStatus, setKycStatus] = React.useState<KycStatus>("NOT_SUBMITTED")
  const [kycFullName, setKycFullName] = React.useState("")
  const [kycType, setKycType] = React.useState<KycType>("NID")
  const [kycDocumentNumber, setKycDocumentNumber] = React.useState("")
  const [kycFrontImage, setKycFrontImage] = React.useState<string | null>(null)
  const [kycBackImage, setKycBackImage] = React.useState<string | null>(null)
  const [kycSelfieImage, setKycSelfieImage] = React.useState<string | null>(null)
  const [kycNotes, setKycNotes] = React.useState<string | null>(null)
  const [kycSubmittedAt, setKycSubmittedAt] = React.useState<string | null>(null)

  React.useEffect(() => {
    fetchKycStatus()
  }, [])

  const fetchKycStatus = async () => {
    try {
      const res = await fetch("/api/merchant/profile")
      if (res.ok) {
        const data = await res.json()
        setKycStatus(data.kycStatus || "NOT_SUBMITTED")
        setKycFullName(data.kycFullName || "")
        setKycType(data.kycType || "NID")
        setKycDocumentNumber(data.kycDocumentNumber || "")
        setKycFrontImage(data.kycFrontImage || null)
        setKycBackImage(data.kycBackImage || null)
        setKycSelfieImage(data.kycSelfieImage || null)
        setKycNotes(data.kycNotes || null)
        setKycSubmittedAt(data.kycSubmittedAt || null)
      }
    } catch (err) {
      console.error("Failed to fetch KYC status", err)
    } finally {
      setLoading(false)
    }
  }

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Quality 0.6 gives a very small file size while keeping text clearly readable
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          resolve(dataUrl);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handleImageUpload = async (file: File, setter: (val: string) => void) => {
    const loadingToast = toast.loading("Processing image...");
    try {
      const compressed = await compressImage(file);
      setter(compressed);
      toast.success("Image ready", { id: loadingToast });
    } catch (err) {
      console.error("Image processing error:", err);
      toast.error("Failed to process image. Try a smaller file.", { id: loadingToast });
    }
  }

  const handleSubmit = async () => {
    const submissionToast = toast.loading("Finalizing identity certification...");
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/merchant/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kycFullName,
          kycType,
          kycDocumentNumber,
          kycFrontImage,
          kycBackImage: (kycType === "NID" || kycType === "DRIVING_LICENSE") ? kycBackImage : null,
          kycSelfieImage
        })
      })

      if (res.ok) {
        toast.success("Identity documents submitted successfully", { id: submissionToast })
        fetchKycStatus()
      } else {
        let errorMessage = "Submission failed"
        try {
          const data = await res.json()
          errorMessage = data.error || errorMessage
        } catch (e) {
          if (res.status === 413) errorMessage = "Images are too large. Please use smaller photos."
        }
        toast.error(errorMessage, { id: submissionToast })
      }
    } catch (err) {
      console.error("KYC Submission Error:", err)
      toast.error("Network error. Try with fewer/smaller images or check your connection.", { id: submissionToast })
    } finally {
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (currentStep === 1) {
      if (!kycFullName.trim()) return toast.error("Full name is required")
      if (!kycDocumentNumber.trim()) return toast.error("Document number is required")
    }
    if (currentStep === 2) {
      if (!kycFrontImage) return toast.error("Front image is required")
      if ((kycType === "NID" || kycType === "DRIVING_LICENSE") && !kycBackImage) return toast.error(`Back image is required for ${kycType}`)
    }
    if (currentStep === 3) {
      if (!kycSelfieImage) return toast.error("Selfie image is required")
    }
    setCurrentStep((prev: number) => Math.min(prev + 1, 4))
  }

  const prevStep = () => setCurrentStep((prev: number) => Math.max(prev - 1, 1))

  if (loading) {
    return (
      <div className="container mx-auto py-10 max-w-4xl space-y-8 animate-pulse text-center">
        <div className="h-10 bg-muted/20 rounded-lg w-1/3 mx-auto" />
        <div className="h-64 bg-muted/10 rounded-2xl w-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="container mx-auto py-10 max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 font-sans">
        
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild className="-ml-2 text-muted-foreground hover:text-foreground hover:bg-white/50 backdrop-blur-sm">
            <Link href="/merchant/profile" className="flex items-center gap-1.5 font-bold">
              <ArrowLeft className="size-4" /> Exit Verification
            </Link>
          </Button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-full border border-primary/10 backdrop-blur-sm">
             <ShieldCheck className="size-4 text-primary" />
             <span className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Authority</span>
          </div>
        </div>

        {kycStatus === "NOT_SUBMITTED" || kycStatus === "REJECTED" ? (
          <>
            {/* Rejection Splash Banner */}
            {kycStatus === "REJECTED" && (
              <Card className="border-none shadow-xl bg-orange-600/90 backdrop-blur-md text-white overflow-hidden rounded-[2rem] mb-10">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="size-16 rounded-full bg-white/20 flex items-center justify-center shrink-0 border-2 border-white/30">
                    <AlertCircle className="size-8" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <h2 className="text-xl font-black italic tracking-tight uppercase">Certification Disapproved</h2>
                    <p className="text-white/80 font-bold text-sm leading-relaxed italic">
                      "{kycNotes || "Documentation provided did not meet our compliance standards."}"
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="bg-white/10 hover:bg-white text-white hover:text-orange-700 border-white/20 font-black"
                    onClick={() => { setKycStatus("NOT_SUBMITTED"); setCurrentStep(1); }}
                  >
                    RESET FORM
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="space-y-3 text-center md:text-left">
              <h1 className="text-4xl font-black tracking-tighter text-slate-900 flex items-center gap-3">
                <Fingerprint className="size-8 text-primary" />
                Certify your Identity
              </h1>
              <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
                Platform security requires a one-time identity verification. Follow the steps below to complete your certification.
              </p>
            </div>

            {/* Progress Stepper */}
            <div className="relative flex justify-between items-center max-w-2xl mx-auto py-6 px-4">
              <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 -translate-y-1/2 -z-10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500 ease-in-out" 
                  style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }} 
                />
              </div>
              {STEPS.map((step) => (
                <div key={step.id} className="flex flex-col items-center gap-2 group">
                  <div 
                    className={`size-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      currentStep === step.id 
                        ? "bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-110" 
                        : currentStep > step.id 
                        ? "bg-emerald-500 border-emerald-500 text-white" 
                        : "bg-white border-slate-200 text-slate-400"
                    }`}
                  >
                    {currentStep > step.id ? <Check className="size-5" /> : <step.icon className="size-5" />}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${currentStep === step.id ? "text-primary" : "text-slate-400"}`}>
                    {step.title}
                  </span>
                </div>
              ))}
            </div>

            {/* Content Cards */}
            <div className="mt-8 relative min-h-[500px]">
              
              {/* Step 1: Basics */}
              {currentStep === 1 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                  <Card className="border-border/40 shadow-xl shadow-slate-200/50 overflow-hidden bg-white/80 backdrop-blur-md">
                    <CardHeader className="bg-slate-50/50 border-b border-border/40 py-6">
                      <CardTitle className="text-lg font-black text-slate-900 italic">Identity Details</CardTitle>
                      <CardDescription className="text-xs font-medium">Verify your legal credentials as per government documents.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-8">
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Select ID Mechanism</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                          {["NID", "PASSPORT", "DRIVING_LICENSE"].map(type => (
                            <button
                              key={type}
                              onClick={() => setKycType(type as KycType)}
                              className={`h-16 sm:h-20 flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-2xl border-2 transition-all group ${
                                kycType === type 
                                  ? "border-primary bg-primary/5 text-primary" 
                                  : "border-slate-100 bg-slate-50/50 text-slate-400 hover:border-slate-200"
                              }`}
                            >
                              <FileText className={`size-5 sm:size-6 transition-transform group-hover:scale-110 ${kycType === type ? "text-primary" : "text-slate-300"}`} />
                              <span className="text-[9px] sm:text-[10px] font-black tracking-widest uppercase">{type.replace('_', ' ')}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                            <User className="size-3" /> Full Legal Name
                          </Label>
                          <Input 
                            placeholder="John Doe" 
                            className="h-12 bg-white font-bold tracking-tight border-slate-200 focus:ring-primary/20" 
                            value={kycFullName}
                            onChange={e => setKycFullName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                            <Shield className="size-3" /> {kycType.replace('_', ' ')} Number
                          </Label>
                          <Input 
                            placeholder="1234567890" 
                            className="h-12 bg-white font-bold tracking-tight border-slate-200 focus:ring-primary/20" 
                            value={kycDocumentNumber}
                            onChange={e => setKycDocumentNumber(e.target.value)}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Step 2: Document Images */}
              {currentStep === 2 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                  <Card className="border-border/40 shadow-xl shadow-slate-200/50 overflow-hidden bg-white/80 backdrop-blur-md">
                    <CardHeader className="bg-slate-50/50 border-b border-border/40 py-6">
                      <CardTitle className="text-lg font-black text-slate-900 italic">Document Documentation</CardTitle>
                      <CardDescription className="text-xs font-medium">Upload clear photos of both sides of your {kycType}.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3 font-medium">
                          <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Document Front</Label>
                          <label className="relative group block aspect-[1.6/1] border-2 border-dashed border-slate-200 rounded-3xl overflow-hidden bg-slate-50 transition-all hover:bg-slate-100/50 hover:border-primary/40 cursor-pointer">
                            {kycFrontImage ? (
                              <NextImage 
                                src={kycFrontImage} 
                                alt="KYC Front" 
                                fill 
                                className="object-cover" 
                                unoptimized={kycFrontImage.startsWith('data:')}
                              />
                            ) : (
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                                <Upload className="size-8 group-hover:translate-y-[-4px] transition-transform" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Upload Front</span>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], setKycFrontImage)} />
                            {kycFrontImage && (
                              <Button variant="ghost" size="icon" className="absolute top-3 right-3 rounded-full bg-black/50 text-white hover:bg-black" onClick={(e) => { e.preventDefault(); setKycFrontImage(null) }}>
                                <X className="size-4" />
                              </Button>
                            )}
                          </label>
                        </div>

                        {kycType === "NID" || kycType === "DRIVING_LICENSE" ? (
                          <div className="space-y-3 font-medium">
                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Document Back</Label>
                            <label className="relative group block aspect-[1.6/1] border-2 border-dashed border-slate-200 rounded-3xl overflow-hidden bg-slate-50 transition-all hover:bg-slate-100/50 hover:border-primary/40 cursor-pointer">
                              {kycBackImage ? (
                                <NextImage 
                                  src={kycBackImage} 
                                  alt="KYC Back" 
                                  fill 
                                  className="object-cover"
                                  unoptimized={kycBackImage.startsWith('data:')}
                                />
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                                  <Upload className="size-8 group-hover:translate-y-[-4px] transition-transform" />
                                  <span className="text-[10px] font-black uppercase tracking-widest">Upload Back</span>
                                </div>
                              )}
                              <input type="file" className="hidden" accept="image/*" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], setKycBackImage)} />
                              {kycBackImage && (
                                <Button variant="ghost" size="icon" className="absolute top-3 right-3 rounded-full bg-black/50 text-white hover:bg-black" onClick={(e) => { e.preventDefault(); setKycBackImage(null) }}>
                                  <X className="size-4" />
                                </Button>
                              )}
                            </label>
                          </div>
                        ) : (
                          <div className="aspect-[1.6/1] flex flex-col items-center justify-center bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-3xl text-slate-300 gap-2 select-none">
                            <Info className="size-8" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Back not required</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Step 3: Selfie */}
              {currentStep === 3 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                  <Card className="border-border/40 shadow-xl shadow-slate-200/50 overflow-hidden bg-white/80 backdrop-blur-md">
                    <CardHeader className="bg-slate-50/50 border-b border-border/40 py-6">
                      <CardTitle className="text-lg font-black text-slate-900 italic">Selfie Verification</CardTitle>
                      <CardDescription className="text-xs font-medium">Capture a clear photo of yourself holding your {kycType}.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 flex flex-col items-center gap-8">
                       <label className="relative group block w-full max-w-sm aspect-square border-2 border-dashed border-slate-200 rounded-full overflow-hidden bg-slate-50 transition-all hover:bg-slate-100/50 hover:border-primary/40 cursor-pointer ring-offset-4 ring-primary/20 hover:ring-4">
                        {kycSelfieImage ? (
                          <NextImage 
                            src={kycSelfieImage} 
                            alt="KYC Selfie" 
                            fill 
                            className="object-cover"
                            unoptimized={kycSelfieImage.startsWith('data:')}
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                            <Camera className="size-12 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-black uppercase tracking-widest">Take Selfie</span>
                          </div>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], setKycSelfieImage)} />
                        {kycSelfieImage && (
                          <Button variant="ghost" size="icon" className="absolute top-6 right-6 rounded-full bg-black/50 text-white hover:bg-black" onClick={(e) => { e.preventDefault(); setKycSelfieImage(null) }}>
                            <X className="size-4" />
                          </Button>
                        )}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full text-xs font-bold text-slate-500 px-4 sm:px-10">
                        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                           <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> Faces forward
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                           <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> ID is readable
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                           <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> Good lighting
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                           <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> No accessories
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Step 4: Final Review */}
              {currentStep === 4 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                  <Card className="border-border/40 shadow-xl shadow-slate-200/50 overflow-hidden bg-primary/5 backdrop-blur-md border-l-4 border-l-primary/50">
                    <CardHeader className="bg-primary/10 border-b border-primary/20 py-6">
                      <CardTitle className="text-lg font-black text-primary italic">Verify Details</CardTitle>
                      <CardDescription className="text-xs font-medium text-primary/70">Please confirm all information is correct before certifying.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-8">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Merchant Entity</span>
                            <p className="font-bold text-slate-900 border-b border-slate-200 pb-1 truncate">{kycFullName}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{kycType.replace('_', ' ')} Serial</span>
                            <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">{kycDocumentNumber}</p>
                          </div>
                        </div>
                        <div className="flex justify-start sm:justify-end gap-3">
                           <div className="relative size-16 sm:size-20 rounded-xl bg-white border border-border/60 overflow-hidden shadow-sm">
                              <NextImage 
                                src={kycFrontImage!} 
                                alt="Front Preview" 
                                fill 
                                className="object-cover"
                                unoptimized={kycFrontImage!.startsWith('data:')} 
                              />
                           </div>
                           <div className="relative size-16 sm:size-20 rounded-full bg-white border border-border/60 overflow-hidden shadow-sm">
                              <NextImage 
                                src={kycSelfieImage!} 
                                alt="Selfie Preview" 
                                fill 
                                className="object-cover"
                                unoptimized={kycSelfieImage!.startsWith('data:')}
                              />
                           </div>
                        </div>
                      </div>

                      <div className="p-6 rounded-2xl bg-white border border-border/40 space-y-4">
                        <div className="flex items-center gap-3 text-slate-900 font-black italic">
                           <ShieldAlert className="size-5 text-primary" />
                           Declaration
                        </div>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                          I hereby certify that all documents submitted are valid, government-issued originals, and I am the legal owner of this identification. I understand that misrepresentation may lead to immediate account termination.
                        </p>
                      </div>

                      <Button 
                        size="lg" 
                        className="w-full h-16 rounded-2xl font-black text-lg gap-3 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 group"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="animate-spin size-6" />
                        ) : (
                          <>
                            CERTIFY IDENTITY 
                            <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-10 px-2 pb-10">
                <Button 
                  variant="ghost" 
                  onClick={prevStep} 
                  disabled={currentStep === 1}
                  className="font-black gap-2 h-12 px-6 rounded-xl border border-transparent hover:border-slate-200 hover:bg-white"
                >
                  <ArrowLeft className="size-4" /> PREVIOUS
                </Button>
                {currentStep < 4 && (
                  <Button 
                    onClick={nextStep}
                    className="font-black gap-2 h-12 px-8 rounded-xl shadow-lg shadow-primary/10 transition-all hover:scale-[1.02] active:scale-95"
                  >
                    CONTINUE <ChevronRight className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Success / Pending / Rejected States (Same but aesthetic updates) */
          <div className="space-y-8 animate-in zoom-in-95 duration-700">
             {kycStatus === "PENDING" && (
                <Card className="border-none shadow-2xl bg-amber-500 text-white overflow-hidden rounded-[2.5rem]">
                   <CardContent className="p-12 text-center space-y-6">
                      <div className="size-24 rounded-full bg-white/20 mx-auto flex items-center justify-center border-4 border-white/30">
                        <Loader2 className="size-12 animate-spin" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-4xl font-black italic tracking-tighter uppercase underline decoration-white/20 underline-offset-8">Processing Certification</h2>
                        <p className="text-white/80 font-bold max-w-sm mx-auto leading-relaxed">
                           Our compliance division is currently scrutinizing your legal records. This protocol usually completes within 24-48 hours.
                        </p>
                      </div>
                      <div className="pt-6">
                        <Button variant="outline" asChild className="bg-white/10 hover:bg-white text-white hover:text-amber-600 border-white/20 font-black h-12 px-10 rounded-full transition-all">
                           <Link href="/merchant/profile">RETURN TO DASHBOARD</Link>
                        </Button>
                      </div>
                   </CardContent>
                </Card>
             )}

             {kycStatus === "APPROVED" && (
                <div className="py-10 flex flex-col items-center justify-center text-center space-y-10">
                   <div className="relative">
                      <div className="absolute inset-0 bg-emerald-500 blur-[100px] opacity-20 animate-pulse" />
                      <div className="size-40 rounded-full bg-emerald-500 border-8 border-white shadow-2xl flex items-center justify-center relative z-10 transition-transform scale-110">
                         <CheckCircle2 className="size-20 text-white" />
                      </div>
                   </div>
                   <div className="space-y-3">
                      <h2 className="text-5xl font-black italic tracking-tighter text-slate-900">IDENTIFIED & CERTIFIED</h2>
                      <p className="text-slate-500 font-bold max-w-lg text-lg">
                         Your identity has been authenticated. Your account is now elevated with verified merchant credentials and full transactional privileges.
                      </p>
                   </div>
                   <div className="flex gap-4 w-full max-w-sm bg-white p-4 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
                      <div className="flex-1 text-center border-r border-slate-100">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
                         <p className="text-emerald-600 font-black">VALIDATED</p>
                      </div>
                      <div className="flex-1 text-center">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Access</span>
                         <p className="text-primary font-black">PREMIUM</p>
                      </div>
                   </div>
                    <Button asChild size="lg" className="h-16 px-16 rounded-2xl bg-slate-900 hover:bg-black font-black text-lg gap-2 shadow-xl active:scale-95 transition-all">
                       <Link href="/merchant/profile">
                          <ArrowLeft className="size-5" /> BACK TO HEADQUARTERS
                       </Link>
                    </Button>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  )
}
