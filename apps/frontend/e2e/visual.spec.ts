import { test, expect } from '@playwright/test';

test.describe('Visual Regression Tests', () => {
  test('homepage layout', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveScreenshot('homepage.png', { fullPage: true });
  });

  test('login page layout', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveScreenshot('login-page.png');
  });

  test('register page layout', async ({ page }) => {
    await page.goto('/register');
    await expect(page).toHaveScreenshot('register-page.png');
  });

  test('product cards display correctly', async ({ page }) => {
    await page.goto('/');
    const productCard = page.locator('[role="button"]:has-text("Add to Cart")').first();
    await expect(productCard).toHaveScreenshot('product-card.png');
  });
});

