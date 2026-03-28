import { test, expect } from '@playwright/test';

test.describe('Admin Orders', () => {
    test.beforeEach(async ({ page }) => {
        // Login as admin before each test
        await page.goto('/login');
        await page.fill('input[name="email"]', process.env.TEST_ADMIN_EMAIL || 'admin@test.com');
        await page.fill('input[name="password"]', process.env.TEST_ADMIN_PASSWORD || 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/.*admin\/dashboard/, { timeout: 10_000 });
    });

    test('admin orders page loads and shows a table', async ({ page }) => {
        await page.goto('/admin/orders');
        // Table should be visible
        await expect(page.locator('table')).toBeVisible({ timeout: 10_000 });
    });

    test('search filters orders by product name', async ({ page }) => {
        await page.goto('/admin/orders');
        await page.waitForSelector('table', { timeout: 10_000 });

        const searchInput = page.locator('input[placeholder*="Search"]').first();
        if (await searchInput.isVisible()) {
            await searchInput.fill('nonexistent-product-xyz');
            // Wait for a debounce / reload
            await page.waitForTimeout(600);
            // Either table is empty or no rows match
            const rows = page.locator('tbody tr');
            const count = await rows.count();
            // 0 or 1 rows (1 could be "No results" placeholder row)
            expect(count).toBeLessThanOrEqual(1);
        }
    });

    test('navigating to an order detail page shows order data', async ({ page }) => {
        await page.goto('/admin/orders');
        await page.waitForSelector('table', { timeout: 10_000 });

        // Click the first row's view/detail button if it exists
        const firstDetailLink = page.locator('table tbody tr').first().locator('a, button').first();
        if (await firstDetailLink.isVisible()) {
            await firstDetailLink.click();
            // Should navigate away from the list
            await page.waitForURL(/.*\/admin\/orders\/.+/, { timeout: 5_000 });
            await expect(page.locator('h1, h2')).toBeVisible();
        }
    });
});
