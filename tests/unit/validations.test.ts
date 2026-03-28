import { describe, it, expect } from 'vitest'
import {
    registerApiSchema,
    loginApiSchema,
    forgotPasswordApiSchema,
    resetPasswordApiSchema,
} from '@/lib/validations'

describe('Validations', () => {
    // ── registerApiSchema ─────────────────────────────────────────────────────

    describe('registerApiSchema', () => {
        const valid = {
            name: 'Test Merchant',
            email: 'test@example.com',
            password: 'securePass1',
            referralCode: 'REF-ABC123',
        }

        it('accepts valid registration data', () => {
            expect(registerApiSchema.safeParse(valid).success).toBe(true)
        })

        it('rejects missing referral code', () => {
            const result = registerApiSchema.safeParse({ ...valid, referralCode: '' })
            expect(result.success).toBe(false)
        })

        it('rejects invalid email', () => {
            const result = registerApiSchema.safeParse({ ...valid, email: 'not-an-email' })
            expect(result.success).toBe(false)
        })

        it('rejects password shorter than 8 characters', () => {
            const result = registerApiSchema.safeParse({ ...valid, password: 'short1' })
            expect(result.success).toBe(false)
        })

        it('rejects password without a number', () => {
            const result = registerApiSchema.safeParse({ ...valid, password: 'NoNumbersHere' })
            expect(result.success).toBe(false)
        })

        it('rejects name shorter than 2 characters', () => {
            const result = registerApiSchema.safeParse({ ...valid, name: 'A' })
            expect(result.success).toBe(false)
        })

        it('returns correct error message for missing referral code', () => {
            const result = registerApiSchema.safeParse({ ...valid, referralCode: '' })
            if (!result.success) {
                expect(result.error.errors[0].message).toBe('Referral code is required')
            }
        })
    })

    // ── loginApiSchema ────────────────────────────────────────────────────────

    describe('loginApiSchema', () => {
        const valid = { email: 'user@example.com', password: 'anypassword' }

        it('accepts valid login data', () => {
            expect(loginApiSchema.safeParse(valid).success).toBe(true)
        })

        it('rejects invalid email format', () => {
            const result = loginApiSchema.safeParse({ ...valid, email: 'bad-email' })
            expect(result.success).toBe(false)
        })

        it('rejects empty password', () => {
            const result = loginApiSchema.safeParse({ ...valid, password: '' })
            expect(result.success).toBe(false)
        })

        it('rejects missing email field', () => {
            const result = loginApiSchema.safeParse({ password: 'password123' })
            expect(result.success).toBe(false)
        })
    })

    // ── forgotPasswordApiSchema ───────────────────────────────────────────────

    describe('forgotPasswordApiSchema', () => {
        it('accepts a valid email', () => {
            expect(forgotPasswordApiSchema.safeParse({ email: 'user@test.com' }).success).toBe(true)
        })

        it('rejects an invalid email', () => {
            expect(forgotPasswordApiSchema.safeParse({ email: 'not-valid' }).success).toBe(false)
        })

        it('rejects missing email', () => {
            expect(forgotPasswordApiSchema.safeParse({}).success).toBe(false)
        })
    })

    // ── resetPasswordApiSchema ────────────────────────────────────────────────

    describe('resetPasswordApiSchema', () => {
        const valid = {
            email: 'user@test.com',
            token: '123456',
            newPassword: 'NewPass123',
        }

        it('accepts valid reset data', () => {
            expect(resetPasswordApiSchema.safeParse(valid).success).toBe(true)
        })

        it('rejects token shorter than 6 characters', () => {
            const result = resetPasswordApiSchema.safeParse({ ...valid, token: '12345' })
            expect(result.success).toBe(false)
        })

        it('rejects weak new password (no number)', () => {
            const result = resetPasswordApiSchema.safeParse({ ...valid, newPassword: 'NoNumbers!' })
            expect(result.success).toBe(false)
        })

        it('rejects new password shorter than 8 chars', () => {
            const result = resetPasswordApiSchema.safeParse({ ...valid, newPassword: 'Sh0rt' })
            expect(result.success).toBe(false)
        })
    })
})
