"use client"

import * as React from "react"
import { MessageCircle, X, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SupportPopup() {
    const [isOpen, setIsOpen] = React.useState(false)
    const [telegramUrl, setTelegramUrl] = React.useState<string | null>(null)
    const [whatsappUrl, setWhatsappUrl] = React.useState<string | null>(null)

    React.useEffect(() => {
        async function checkSupport() {
            // Only show the popup once per login session
            const hasSeenPopup = sessionStorage.getItem("hasSeenSupportPopup")
            if (hasSeenPopup) return

            try {
                const res = await fetch("/api/admin/settings")
                if (res.ok) {
                    const data = await res.json()
                    if (data.telegramUrl || data.whatsappUrl) {
                        setTelegramUrl(data.telegramUrl)
                        setWhatsappUrl(data.whatsappUrl)

                        // Artificial delay so it doesn't instantly block the screen on paint
                        setTimeout(() => {
                            setIsOpen(true)
                        }, 1500)
                    }
                }
            } catch (error) {
                console.error("Failed to load support settings:", error)
            }
        }

        checkSupport()
    }, [])

    const handleClose = () => {
        setIsOpen(false)
        sessionStorage.setItem("hasSeenSupportPopup", "true")
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-sm overflow-hidden bg-background border border-border/60 shadow-2xl rounded-2xl animate-in zoom-in-95 duration-500">

                {/* Header Decor */}
                <div className="h-32 bg-gradient-to-br from-blue-500/20 via-primary/10 to-transparent flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                    <div className="bg-background/80 p-4 rounded-full shadow-lg backdrop-blur-md border border-border/40 z-10">
                        <MessageCircle className="size-8 text-blue-500" />
                    </div>
                    <button
                        onClick={handleClose}
                        className="absolute top-4 right-4 p-1.5 rounded-full bg-background/50 hover:bg-background/80 text-muted-foreground hover:text-foreground transition-all z-20"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 text-center space-y-2">
                    <h3 className="text-xl font-bold tracking-tight text-foreground">Need Assistance?</h3>
                    <p className="text-sm text-muted-foreground pb-4">
                        Our official merchant support team is available via the channels below. Reach out if you need help with your wallet or live orders.
                    </p>

                    <div className="space-y-3">
                        {telegramUrl && (
                            <a
                                href={telegramUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={handleClose}
                                className="w-full"
                            >
                                <Button variant="outline" className="w-full h-12 gap-2 justify-between px-4 border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-600 transition-all group mb-3">
                                    <div className="flex items-center gap-2">
                                        <svg viewBox="0 0 24 24" className="size-5 fill-[#2AABEE]" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 0C5.37273 0 0 5.37273 0 12C0 18.6273 5.37273 24 12 24C18.6273 24 24 18.6273 24 12C24 5.37273 18.6273 0 12 0ZM17.5636 8.53091L15.6873 17.3455C15.5455 17.9673 15.1745 18.12 14.6509 17.8255L11.7818 15.7091L10.3964 17.04C10.2436 17.1927 10.1127 17.3236 9.80727 17.3236L10.0145 14.3891L15.36 9.55636C15.5891 9.34909 15.3055 9.22909 15.0109 9.42545L8.4 13.5927L5.55273 12.7091C4.93091 12.5127 4.92 12.0873 5.68364 11.7927L16.8218 7.50545C17.3345 7.30909 17.7818 7.62545 17.5636 8.53091Z" />
                                        </svg>
                                        <span className="font-semibold">Official Telegram</span>
                                    </div>
                                    <ExternalLink className="size-4 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                                </Button>
                            </a>
                        )}

                        {whatsappUrl && (
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={handleClose}
                                className="w-full"
                            >
                                <Button variant="outline" className="w-full h-12 gap-2 justify-between px-4 border-emerald-500/30 hover:bg-emerald-500/10 hover:border-emerald-500/50 hover:text-emerald-600 transition-all group">
                                    <div className="flex items-center gap-2">
                                        <svg viewBox="0 0 24 24" className="size-5 fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12.012 0C5.385 0 0 5.385 0 12.012c0 2.125.553 4.195 1.605 6.014L.523 24l6.126-1.605c1.785 1.006 3.824 1.536 5.86 1.536 6.626 0 12.011-5.385 12.011-12.011S18.638 0 12.012 0zm0 21.94c-1.8 0-3.568-.484-5.114-1.4l-.367-.217-3.8.995.996-3.705-.238-.378a9.982 9.982 0 01-1.528-5.32c0-5.525 4.496-10.021 10.02-10.021 5.524 0 10.021 4.496 10.021 10.021 0 5.524-4.497 10.021-10.021 10.021zM17.514 13.5c-.302-.15-1.785-.88-2.062-.98-.276-.101-.478-.151-.679.15s-.78.981-.956 1.182c-.176.2-.352.226-.653.076-.301-.15-1.274-.47-2.428-1.5-1.04-1.01-1.72-2.121-1.92-2.422-.201-.301-.021-.464.13-.614.135-.134.301-.351.452-.527.151-.176.201-.302.302-.503.1-.2.05-.377-.025-.527-.075-.15-.679-1.636-.93-2.238-.242-.587-.488-.507-.678-.517h-.578c-.201 0-.528.075-.805.377-.276.301-1.055 1.03-1.055 2.512s1.08 2.914 1.231 3.115c.15.2 2.124 3.242 5.144 4.544 2.115.912 2.871.986 3.965.836 1.234-.168 3.794-1.55 4.322-3.047.527-1.498.527-2.778.376-3.047-.152-.269-.553-.42-8.55-.57z" />
                                        </svg>
                                        <span className="font-semibold">WhatsApp Chat</span>
                                    </div>
                                    <ExternalLink className="size-4 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                                </Button>
                            </a>
                        )}
                    </div>

                    <div className="pt-2">
                        <button
                            onClick={handleClose}
                            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                        >
                            Skip for now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
