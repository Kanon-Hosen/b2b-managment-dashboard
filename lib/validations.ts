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
