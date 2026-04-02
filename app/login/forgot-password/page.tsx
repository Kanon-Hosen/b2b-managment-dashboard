"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Lock, Mail, ArrowRight, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import Logo from "@/public/logo.png"

const emailSchema = z.object({
    email: z.string().email({ message: "Invalid email address" }),
})

const resetSchema = z.object({
    token: z.string().min(6, { message: "OTP must be 6 digits" }).max(6),
    newPassword: z
        .string()
        .min(8, { message: "Password must be at least 8 characters" })
        .regex(/[0-9]/, { message: "Password must contain at least one number" }),
    confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
})

type EmailValues = z.infer<typeof emailSchema>
type ResetValues = z.infer<typeof resetSchema>

export default function ForgotPasswordPage() {
    const router = useRouter()
    const [step, setStep] = React.useState<"email" | "reset">("email")
    const [loading, setLoading] = React.useState(false)
    const [userEmail, setUserEmail] = React.useState("")

    const emailForm = useForm<EmailValues>({
        resolver: zodResolver(emailSchema),
        defaultValues: {
            email: "",
        },
    })

    const resetForm = useForm<ResetValues>({
        resolver: zodResolver(resetSchema),
        defaultValues: {
            token: "",
            newPassword: "",
            confirmPassword: "",
        },
    })

    async function onSendOtp(data: EmailValues) {
        setLoading(true)
        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to send reset email");
            }

            toast.success(result.message || "Reset code sent to your email");
            setUserEmail(data.email)
            setStep("reset")
        } catch (error: any) {
            toast.error(error.message || "Failed to send reset email");
        } finally {
            setLoading(false)
        }
    }

    async function onResetPassword(data: ResetValues) {
        setLoading(true)
        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: userEmail,
                    token: data.token,
                    newPassword: data.newPassword,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to reset password");
            }

            toast.success(result.message || "Password reset successfully");
            router.push("/login")
        } catch (error: any) {
            toast.error(error.message || "Failed to reset password");
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
            <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
                <div className="mb-8 flex flex-col items-center gap-3 transition-all duration-500 hover:scale-105 active:scale-95 group text-center">
                    <img
                        src="/pclogo.jpg?v=2"
                        alt="Logo"
                        className="h-32 w-auto object-contain transition-all duration-300 drop-shadow-[0_12px_24px_rgba(var(--primary),0.2)] group-hover:brightness-110"
                    />
                </div>

                <Card className="border-border/50 shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-xl font-semibold">
                            Reset Password
                        </CardTitle>
                        <CardDescription>
                            {step === "email"
                                ? "Enter your email to receive a reset code"
                                : `Enter the 6-digit code sent to ${userEmail}`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {step === "email" ? (
                            <Form {...emailForm} key="email-form">
                                <form onSubmit={emailForm.handleSubmit(onSendOtp)} className="space-y-4 pt-2">
                                    <FormField
                                        control={emailForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                                        <Input
                                                            placeholder="name@example.com"
                                                            className="pl-9 h-11"
                                                            autoFocus
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" className="w-full h-11 mt-2 text-base font-medium" disabled={loading}>
                                        {loading ? "Sending..." : (
                                            <>
                                                Send Reset Code <ArrowRight className="ml-2 size-4" />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </Form>
                        ) : (
                            <Form {...resetForm} key="reset-form">
                                <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="space-y-4 pt-2">
                                    <FormField
                                        control={resetForm.control}
                                        name="token"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col items-center justify-center">
                                                <FormLabel className="w-full text-left">Verification Code</FormLabel>
                                                <FormControl>
                                                    <InputOTP maxLength={6} {...field}>
                                                        <InputOTPGroup>
                                                            <InputOTPSlot index={0} />
                                                            <InputOTPSlot index={1} />
                                                            <InputOTPSlot index={2} />
                                                            <InputOTPSlot index={3} />
                                                            <InputOTPSlot index={4} />
                                                            <InputOTPSlot index={5} />
                                                        </InputOTPGroup>
                                                    </InputOTP>
                                                </FormControl>
                                                <FormMessage className="w-full text-left" />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={resetForm.control}
                                        name="newPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>New Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                                        <Input
                                                            type="password"
                                                            placeholder="Create a new password"
                                                            className="pl-9 h-11"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={resetForm.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                                        <Input
                                                            type="password"
                                                            placeholder="Confirm your new password"
                                                            className="pl-9 h-11"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Button type="submit" className="w-full h-11 mt-4 text-base font-medium" disabled={loading}>
                                        {loading ? "Resetting Password..." : "Reset Password"}
                                    </Button>
                                </form>
                            </Form>
                        )}

                        <div className="mt-6 text-center text-sm">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    router.push("/login");
                                }}
                                className="font-medium text-primary hover:underline underline-offset-4 transition-all flex items-center justify-center gap-2 relative z-10"
                            >
                                <ArrowLeft className="size-4" /> Back to sign in
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
