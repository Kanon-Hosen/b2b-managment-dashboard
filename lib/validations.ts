import { z } from "zod";

// Shared validation schemas for backend authentication routes
export const registerApiSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email format"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[0-9]/, "Password must contain at least one number"),
    referralCode: z.string().min(1, "Referral code is required"),
});

export const loginApiSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(1, "Password is required"),
});

export const forgotPasswordApiSchema = z.object({
    email: z.string().email("Invalid email format"),
});

export const resetPasswordApiSchema = z.object({
    email: z.string().email("Invalid email format"),
    token: z.string().min(6, "Invalid reset code"),
    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[0-9]/, "Password must contain at least one number"),
});

// Merchant Profile Validation
export const updateProfileApiSchema = z.object({
    name: z.string().min(2, "Business name must be at least 2 characters").optional(),
    phone: z.string().regex(/^\+?[0-9\s-]{10,15}$/, "Invalid phone format").optional(),
    walletAddress: z.string().min(10, "Invalid wallet address").optional(),
    walletNetwork: z.enum(["TRC20", "ERC20", "BTC", "ETH", "BNB", "USDC"]).optional(),
    walletQrUrl: z.string().url("Invalid QR URL format").optional().or(z.string().startsWith("data:image/")),
});

// KYC Validation
export const kycApiSchema = z.object({
    kycFullName: z.string().min(2, "Full name must be at least 2 characters"),
    kycType: z.enum(["NID", "PASSPORT", "DRIVING_LICENSE"]),
    kycDocumentNumber: z.string().min(5, "Document number is too short"),
    kycFrontImage: z.string().min(1, "Front image is required"),
    kycBackImage: z.string().optional().nullable(),
    kycSelfieImage: z.string().min(1, "Selfie image is required"),
});

// Withdrawal PIN Validation
export const withdrawalPinApiSchema = z.object({
    currentPin: z.string().length(4).regex(/^\d+$/).optional(),
    pin: z.string().length(4).regex(/^\d+$/, "PIN must be 4 digits"),
});

export const resetPinApiSchema = z.object({
    code: z.string().length(6).regex(/^\d+$/, "Verification code must be 6 digits"),
    newPin: z.string().length(4).regex(/^\d+$/, "New PIN must be 4 digits"),
});

// Admin Order Validation
export const orderApiSchema = z.object({
    productName: z.string().min(2, "Product name is required"),
    quantity: z.number().int().positive("Quantity must be a positive integer"),
    unitPrice: z.number().positive("Unit price must be positive"),
    profitPercentage: z.number().min(0, "Profit percentage cannot be negative"),
    targetType: z.enum(["all", "specific"]),
    merchantIds: z.array(z.string()).optional(),
});

// Merchant Withdrawal Validation
export const withdrawalApiSchema = z.object({
    amount: z.number().positive("Amount must be positive"),
    methodId: z.string().min(1, "Withdrawal method is required"),
    pin: z.string().length(4).regex(/^\d+$/, "Invalid PIN format"),
});
