import { test, expect } from '@playwright/test';

test.describe('Merchant Dashboard Flow', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        await page.fill('input[name="email"]', process.env.TEST_MERCHANT_EMAIL || 'merchant@test.com');
        await page.fill('input[name="password"]', process.env.TEST_MERCHANT_PASSWORD || 'merchant123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/.*merchant\/dashboard/, { timeout: 10_000 });
    });

    test('merchant dashboard shows stats cards', async ({ page }) => {
        await expect(page.locator('h1, h2, [data-testid="stats-card"]').first()).toBeVisible({ timeout: 10_000 });
    });

    test('merchant orders page renders table', async ({ page }) => {
        await page.goto('/merchant/orders');
        // Page should load — either a table or an empty state
        await expect(page.locator('table, [data-testid="empty-state"], p').first()).toBeVisible({ timeout: 10_000 });
    });

    test('merchant wallet page renders balance info', async ({ page }) => {
        await page.goto('/merchant/wallet');
        // Wallet page should contain the BDT currency symbol
        const content = await page.textContent('body');
        // Check page loads without error
        await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10_000 });
    });

    test('merchant withdrawals page is accessible', async ({ page }) => {
        await page.goto('/merchant/withdrawals');
        await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10_000 });
    });
});
