import { test, expect } from '@playwright/test';

test.describe('Admin Panel', () => {
  test.beforeEach(async ({ page }) => {
    // Note: This test assumes backend is seeded with admin@shop.com / admin123
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('admin@shop.com');
    await page.getByLabel(/password/i).fill('admin123');
    await page.getByRole('button', { name: /^login$/i }).click();
    await page.waitForURL('/');
  });

  test('should access admin panel with admin role', async ({ page }) => {
    await page.getByTitle('Admin Panel').click();
    await expect(page).toHaveURL('/admin');
    await expect(page.getByText(/admin dashboard/i)).toBeVisible();
  });

  test('should display products tab', async ({ page }) => {
    await page.goto('/admin');
    
    await expect(page.getByRole('tab', { name: /products/i })).toBeVisible();
    await expect(page.getByText(/products management/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /add product/i })).toBeVisible();
  });

  test('should display orders tab', async ({ page }) => {
    await page.goto('/admin');
    
    await page.getByRole('tab', { name: /orders/i }).click();
    await expect(page.getByText(/orders management/i)).toBeVisible();
  });

  test('should create new product', async ({ page }) => {
    await page.goto('/admin');

    await page.getByRole('button', { name: /add product/i }).click();

    // Fill product form
    await page.getByLabel(/^name$/i).fill('Test Product');
    await page.getByLabel(/description/i).fill('Test product description');
    await page.getByLabel(/price/i).fill('49.99');
    await page.getByLabel(/stock/i).fill('15');
    await page.getByLabel(/image url/i).fill('https://example.com/test.jpg');

    // Submit form
    await page.getByRole('button', { name: /^create$/i }).click();

    await page.waitForTimeout(1000);

    // Should show in products list
    await expect(page.getByText('Test Product')).toBeVisible();
  });

  test('should update order status', async ({ page }) => {
    await page.goto('/admin');
    
    // Go to orders tab
    await page.getByRole('tab', { name: /orders/i }).click();

    // Find first order status dropdown
    const statusSelect = page.locator('select').first();
    
    if (await statusSelect.isVisible()) {
      // Change status
      await statusSelect.selectOption('COMPLETED');
      await page.waitForTimeout(1000);

      // Status should be updated (chip should show COMPLETED)
      await expect(page.getByText('COMPLETED').first()).toBeVisible();
    }
  });
});

