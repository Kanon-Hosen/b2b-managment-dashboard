"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Eye, EyeOff, Lock, Mail, User, ArrowRight, Ticket, AlertCircle, Gift } from "lucide-react"
import { toast } from "sonner"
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
import Image from "next/image"

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
})

const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }),
  referralCode: z.string().min(1, { message: "Referral code is required" }),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = React.useState<"login" | "register">("login")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)
  const [registrationBonus, setRegistrationBonus] = React.useState<number>(0)

  React.useEffect(() => {
    fetch("/api/public/settings")
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.registrationBonus > 0) setRegistrationBonus(d.registrationBonus) })
      .catch(() => { })
  }, [])

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      referralCode: "",
    },
  })

  async function onLogin(data: LoginValues) {
    setLoading(true)
    setErrorMsg(null)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to sign in");
      }

      toast.success(result.message || "Signed in successfully");

      if (result.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/merchant/dashboard");
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Failed to sign in")
    } finally {
      setLoading(false)
    }
  }

  async function onRegister(data: RegisterValues) {
    setLoading(true)
    setErrorMsg(null)
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to create account");
      }

      toast.success("Account created successfully. Please wait for admin approval before signing in.", {
        duration: 8000
      });
      setMode("login");
    } catch (error: any) {
      setErrorMsg(error.message || "Failed to create account")
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setMode(mode === "login" ? "register" : "login")
    setErrorMsg(null)
    loginForm.reset()
    registerForm.reset()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
        {/* Logo */}
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="relative size-28 sm:size-40 mb-2 flex items-center justify-center transition-all duration-500 hover:scale-110 active:scale-95 group">
            <img
              src="/pclogo.jpg?v=2"
              alt="Logo"
              className="h-32 w-auto object-contain brightness-[1.1] drop-shadow-[0_12px_24px_rgba(var(--primary),0.25)] transition-all duration-300 group-hover:brightness-125"
            />
          </div>
        </div>

        <Card className="border-border/50 shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm">
          <CardHeader className="text-center pb-2 px-6 pt-8">
            <CardTitle className="text-xl sm:text-2xl font-black tracking-tight uppercase italic text-primary">
              {mode === "login" ? "Welcome Back" : "Identity Creation"}
            </CardTitle>
            <CardDescription className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest">
              {mode === "login"
                ? "Enter credentials for terminal access"
                : "Join the global merchant network"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {errorMsg && (
              <div className="mb-4 rounded-md bg-destructive/15 p-3 border border-destructive/30">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
                  </div>
                  <div className="ml-3 flex-1 md:flex md:justify-between">
                    <p className="text-sm text-destructive font-medium">
                      {errorMsg}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {mode === "login" && (
              <div className="mb-4 rounded-md bg-blue-50 dark:bg-blue-900/40 p-3 border border-blue-200 dark:border-blue-800">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Ticket className="h-5 w-5 text-blue-400" aria-hidden="true" />
                  </div>
                  <div className="ml-3 flex-1 md:flex md:justify-between">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      New accounts require <strong>admin approval</strong> before you can sign in.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {mode === "login" ? (
              <Form {...loginForm} key="admin-login-form">
                <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4 pt-2">
                  <FormField
                    control={loginForm.control}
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
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Password</FormLabel>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              router.push("/login/forgot-password");
                            }}
                            className="text-xs text-primary hover:underline underline-offset-4 relative z-10"
                          >
                            Forgot Password?
                          </button>
                        </div>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Enter your password"
                              className="pl-9 pr-10 h-11"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                              <span className="sr-only">Toggle password</span>
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full h-11 mt-2 text-base font-medium" disabled={loading}>
                    {loading ? "Signing in..." : (
                      <>
                        Sign In <ArrowRight className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            ) : (
              <Form {...registerForm} key="merchant-register-form">
                <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4 pt-2">
                  <FormField
                    control={registerForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="reg-name"
                              placeholder="John Smith"
                              className="pl-9 h-11"
                              autoComplete="name"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="reg-email"
                              placeholder="merchant@store.com"
                              className="pl-9 h-11"
                              autoComplete="email"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Create a password"
                              className="pl-9 pr-10 h-11"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                              <span className="sr-only">Toggle password</span>
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="referralCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Referral Code</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Ticket className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              placeholder="Enter your referral code"
                              className="pl-9 h-11"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full h-11 mt-2 text-base font-medium" disabled={loading}>
                    {loading ? "Creating account..." : (
                      <>
                        Create Merchant Account <ArrowRight className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            )}

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}
              </span>{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="font-medium text-primary hover:underline underline-offset-4 transition-all"
              >
                {mode === "login" ? "Register now" : "Go to sign in"}
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          {"Secured with enterprise-grade encryption"}
        </p>
      </div>
    </div>
  )
}
