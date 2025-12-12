import { test, expect } from '@playwright/test';

test.describe('Shopping Flow', () => {
  let userEmail: string;

  test.beforeAll(async () => {
    userEmail = `shopper${Date.now()}@example.com`;
  });

  test.beforeEach(async ({ page }) => {
    // Register and login
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Shopper User');
    await page.getByLabel(/email/i).fill(userEmail);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /^register$/i }).click();
    await page.waitForURL('/');
  });

  test('should display products on home page', async ({ page }) => {
    await expect(page.getByText(/featured products/i)).toBeVisible();
    
    // Should have at least one product card
    const productCards = page.locator('[role="button"]:has-text("Add to Cart")');
    await expect(productCards.first()).toBeVisible();
  });

  test('should add product to cart', async ({ page }) => {
    // Click first "Add to Cart" button
    const addToCartButton = page.getByRole('button', { name: /add to cart/i }).first();
    await addToCartButton.click();

    // Should show success message
    await expect(page.getByText(/product added to cart successfully/i)).toBeVisible();

    // Cart badge should show count
    const cartBadge = page.getByTitle('Cart');
    await expect(cartBadge).toBeVisible();
  });

  test('should navigate to cart and display items', async ({ page }) => {
    // Add product to cart first
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000); // Wait for mutation

    // Go to cart
    await page.getByTitle('Cart').click();
    await expect(page).toHaveURL('/cart');

    // Should display cart items
    await expect(page.getByText(/shopping cart/i)).toBeVisible();
    await expect(page.getByText(/order summary/i)).toBeVisible();
  });

  test('should complete checkout process', async ({ page }) => {
    // Add product to cart
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);

    // Go to cart
    await page.getByTitle('Cart').click();
    await page.waitForURL('/cart');

    // Proceed to checkout
    await page.getByRole('button', { name: /proceed to checkout/i }).click();

    // Should redirect to orders page
    await expect(page).toHaveURL('/orders');
    await expect(page.getByText(/my orders/i)).toBeVisible();
  });

  test('should update cart item quantity', async ({ page }) => {
    // Add product to cart
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);

    // Go to cart
    await page.getByTitle('Cart').click();
    await page.waitForURL('/cart');

    // Increase quantity
    const plusButton = page.locator('button').filter({ hasText: '+' }).first();
    await plusButton.click();
    await page.waitForTimeout(500);

    // Check if quantity increased (should be 2)
    const quantityText = page.locator('text=/^2$/');
    await expect(quantityText).toBeVisible();
  });

  test('should remove item from cart', async ({ page }) => {
    // Add product to cart
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);

    // Go to cart
    await page.getByTitle('Cart').click();
    await page.waitForURL('/cart');

    // Remove item
    const deleteButton = page.locator('button[color="error"]').first();
    await deleteButton.click();
    await page.waitForTimeout(1000);

    // Should show empty cart message
    await expect(page.getByText(/your cart is empty/i)).toBeVisible();
  });
});

