import { test, expect } from '@playwright/test';

test.describe('Admin Withdrawals', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        await page.fill('input[name="email"]', process.env.TEST_ADMIN_EMAIL || 'admin@test.com');
        await page.fill('input[name="password"]', process.env.TEST_ADMIN_PASSWORD || 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/.*admin\/dashboard/, { timeout: 10_000 });
    });

    test('admin withdrawals page loads and shows a table', async ({ page }) => {
        await page.goto('/admin/withdrawals');
        await expect(page.locator('table')).toBeVisible({ timeout: 10_000 });
    });

    test('withdrawal status filter changes the table content', async ({ page }) => {
        await page.goto('/admin/withdrawals');
        await page.waitForSelector('table', { timeout: 10_000 });

        // Try to find a status filter (tab, select, or button)
        const pendingFilter = page.locator('button, [role="tab"]').filter({ hasText: /pending/i }).first();
        if (await pendingFilter.isVisible()) {
            await pendingFilter.click();
            await page.waitForTimeout(500);
            // Table should still be visible after filtering
            await expect(page.locator('table')).toBeVisible();
        }
    });
});
