import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
    test('should show error for invalid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.fill('input[name="email"]', 'wrong@example.com');
        await page.fill('input[name="password"]', 'wrongpassword');
        await page.click('button[type="submit"]');

        // Check for error message - specific selector depends on implementation
        await expect(page.locator('text=Invalid credentials')).toBeVisible();
    });

    test('should login as merchant successfully', async ({ page }) => {
        // This requires a test user in DB
        await page.goto('/login');
        await page.fill('input[name="email"]', 'merchant@test.com');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        await expect(page).toHaveURL(/.*merchant\/dashboard/);
    });
});
