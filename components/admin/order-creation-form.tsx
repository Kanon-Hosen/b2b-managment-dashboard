"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { getActiveMerchantsForSelectionAction } from "@/lib/actions/merchant"
import type { Merchant } from "@/lib/types"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import type { Order } from "@/lib/types"

const orderSchema = z.object({
    targetType: z.enum(["all", "specific"]),
    merchantIds: z.array(z.string()).default([]),
    productName: z.string().min(1, "Product name is required"),
    quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
    unitPrice: z.coerce.number().min(0.01, "Unit price must be greater than 0"),
    profitPercentage: z.coerce.number().min(0, "Profit % must be ≥ 0").max(100, "Profit % must be ≤ 100"),
}).refine((data) => {
    if (data.targetType === "specific" && data.merchantIds.length === 0) {
        return false
    }
    return true
}, {
    message: "Please select at least one merchant",
    path: ["merchantIds"],
})

type OrderFormValues = z.infer<typeof orderSchema>

interface OrderCreationFormProps {
    onSuccess: () => void
    initialData?: Order
}

export function OrderCreationForm({ onSuccess, initialData }: OrderCreationFormProps) {
    const [open, setOpen] = React.useState(false)
    const [merchants, setMerchants] = React.useState<Merchant[]>([])
    const [isLoadingMerchants, setIsLoadingMerchants] = React.useState(false)

    React.useEffect(() => {
        const fetchMerchants = async () => {
            setIsLoadingMerchants(true)
            const result = await getActiveMerchantsForSelectionAction()
            if (result.merchants) {
                // @ts-ignore
                setMerchants(result.merchants)
            }
            setIsLoadingMerchants(false)
        }
        fetchMerchants()
    }, [])

    const form = useForm<OrderFormValues>({
        resolver: zodResolver(orderSchema),
        defaultValues: {
            targetType: "all",
            merchantIds: [],
            productName: initialData?.productName ?? "",
            quantity: initialData?.quantity ?? 1,
            unitPrice: initialData?.unitPrice ?? 0,
            profitPercentage: initialData?.profitPercentage ?? 10,
        },
    })

    const quantity = form.watch("quantity")
    const unitPrice = form.watch("unitPrice")
    const profitPercentage = form.watch("profitPercentage")
    const merchantIds = form.watch("merchantIds")
    const targetType = form.watch("targetType")

    const totalAmount = (quantity || 0) * (unitPrice || 0)
    const expectedProfit = totalAmount * ((profitPercentage || 0) / 100)

    const selectedMerchants = merchants.filter((m) => merchantIds.includes(m.id))

    const toggleMerchant = (id: string) => {
        const current = form.getValues("merchantIds") || []
        if (current.includes(id)) {
            form.setValue("merchantIds", current.filter((m) => m !== id))
        } else {
            form.setValue("merchantIds", [...current, id])
        }
    }

    async function onSubmit(data: OrderFormValues) {
        try {
            const url = initialData ? `/api/admin/orders/${initialData.id}` : "/api/admin/orders";
            const response = await fetch(url, {
                method: initialData ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to save order");
            }

            toast.success(initialData ? "Order updated successfully" : "Order created successfully");
            onSuccess();
        } catch (error: any) {
            toast.error(error.message || (initialData ? "Failed to update order" : "Failed to create order"));
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* ── Order Target Selection ─────────────────────────── */}
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="targetType"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <FormLabel>Assign To</FormLabel>
                                <FormControl>
                                    <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="flex flex-col space-y-1"
                                    >
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="all" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                All Active Merchants
                                            </FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="specific" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                Specific Merchants
                                            </FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {targetType === "specific" && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                            <FormField
                                control={form.control}
                                name="merchantIds"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Select Merchants</FormLabel>
                                        <Popover open={open} onOpenChange={setOpen}>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={open}
                                                        className={cn(
                                                            "w-full justify-between h-10 font-normal",
                                                            merchantIds.length === 0 && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {merchantIds.length > 0
                                                            ? `${merchantIds.length} merchant(s) selected`
                                                            : "Select merchants..."}
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[400px] p-0" align="start">
                                                <Command>
                                                    <CommandInput placeholder="Search merchants..." />
                                                    <CommandList>
                                                        <CommandEmpty>No merchant found.</CommandEmpty>
                                                        <CommandGroup>
                                                            {isLoadingMerchants ? (
                                                                <CommandItem disabled>Loading merchants...</CommandItem>
                                                            ) : merchants.filter((m) => m.status === "ACTIVE").map((merchant) => (
                                                                <CommandItem
                                                                    key={merchant.id}
                                                                    value={`${merchant.name} ${merchant.email}`}
                                                                    onSelect={() => toggleMerchant(merchant.id)}
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            merchantIds.includes(merchant.id) ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    <span className="flex-1">{merchant.name}</span>
                                                                    <span className="text-xs text-muted-foreground ml-2">{merchant.email}</span>
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </CommandList>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Selected Merchants Tags */}
                            {selectedMerchants.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {selectedMerchants.map((merchant) => (
                                        <Badge
                                            key={merchant.id}
                                            variant="secondary"
                                            className="pl-2 pr-1 py-1 flex items-center gap-1 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            {merchant.name}
                                            <button
                                                type="button"
                                                onClick={() => toggleMerchant(merchant.id)}
                                                className="rounded-full hover:bg-primary/20 p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                                <span className="sr-only">Remove {merchant.name}</span>
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <Separator />

                {/* ── Product Details ────────────────────────────────── */}
                <div className="space-y-4">
                    <p className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Product Details</p>
                    <FormField
                        control={form.control}
                        name="productName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Product Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Hardware Wallet X" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <Separator />

                {/* ── Pricing & Quantity ─────────────────────────────── */}
                <div className="space-y-4">
                    <p className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Pricing</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <FormField
                            control={form.control}
                            name="quantity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Quantity</FormLabel>
                                    <FormControl>
                                        <Input type="number" min={1} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="unitPrice"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Unit Price (BDT)</FormLabel>
                                    <FormControl>
                                        <Input type="number" step="0.01" min={0} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {/* Auto-calculated Total */}
                        <div className="space-y-2">
                            <FormLabel>Total Amount</FormLabel>
                            <div className="h-10 px-3 py-2 rounded-md border border-input bg-muted flex items-center font-semibold text-foreground">
                                ৳{totalAmount.toFixed(0)}
                            </div>
                        </div>
                        <FormField
                            control={form.control}
                            name="profitPercentage"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Profit %</FormLabel>
                                    <FormControl>
                                        <Input type="number" step="0.5" min={0} max={100} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    {/* Expected Profit highlight */}
                    <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
                        <span className="text-sm font-medium text-muted-foreground">Expected Profit</span>
                        <span className="text-lg font-bold text-primary">৳{expectedProfit.toFixed(0)}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t">
                    <Button type="button" variant="outline" onClick={() => form.reset()}>
                        Reset
                    </Button>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                            ? (initialData ? "Updating…" : "Creating…")
                            : (initialData ? "Update Order" : "Create Order")}
                    </Button>
                </div>
            </form>
        </Form>
    )
}
