import { describe, it, expect } from 'vitest'
import { calculateCommission, generateReferralCode } from '@/lib/referral'

describe('Referral Logic', () => {
    describe('calculateCommission', () => {
        it('should calculate 10% commission correctly', () => {
            expect(calculateCommission(100, 10)).toBe(10)
        })

        it('should calculate 5.5% commission correctly', () => {
            expect(calculateCommission(200, 5.5)).toBe(11)
        })

        it('should return 0 if amount is 0', () => {
            expect(calculateCommission(0, 10)).toBe(0)
        })

        it('should return 0 if rate is 0', () => {
            expect(calculateCommission(100, 0)).toBe(0)
        })

        it('should return 0 if rate is negative', () => {
            expect(calculateCommission(100, -5)).toBe(0)
        })
    })

    describe('generateReferralCode', () => {
        it('should start with REF-', () => {
            const code = generateReferralCode()
            expect(code.startsWith('REF-')).toBe(true)
        })

        it('should be 10 characters long total', () => {
            const code = generateReferralCode()
            expect(code.length).toBe(10) // 'REF-' (4) + 6 chars
        })

        it('should be uppercase', () => {
            const code = generateReferralCode()
            const codeContent = code.split('-')[1]
            expect(codeContent).toBe(codeContent.toUpperCase())
        })
    })
})
