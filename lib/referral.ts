/**
 * Calculates the referral commission based on the order amount and commission rate.
 * @param totalAmount The total amount of the order.
 * @param commissionRate The commission rate (percentage).
 * @returns The calculated commission amount.
 */
export function calculateCommission(totalAmount: number, commissionRate: number): number {
    if (totalAmount <= 0 || commissionRate <= 0) return 0;
    return totalAmount * (commissionRate / 100);
}

/**
 * Generates a unique referral code.
 * @returns A unique 6-character alphanumeric code.
 */
export function generateReferralCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}
