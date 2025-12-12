import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login and register buttons when not authenticated', async ({ page }) => {
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /register/i })).toBeVisible();
  });

  test('should register a new user successfully', async ({ page }) => {
    await page.getByRole('button', { name: /register/i }).click();
    await expect(page).toHaveURL('/register');

    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;

    await page.getByLabel(/full name/i).fill('Test User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    
    await page.getByRole('button', { name: /^register$/i }).click();

    // Should redirect to home page after successful registration
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Test User')).toBeVisible();
  });

  test('should login with valid credentials', async ({ page }) => {
    // First register a user
    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;

    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Test User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /^register$/i }).click();

    // Wait for redirect
    await page.waitForURL('/');

    // Logout
    await page.getByTitle('Logout').click();

    // Now login
    await page.getByRole('button', { name: /login/i }).click();
    await expect(page).toHaveURL('/login');

    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /^login$/i }).click();

    // Should redirect to home page
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Test User')).toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /^login$/i }).click();

    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    // Register and login first
    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;

    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Test User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /^register$/i }).click();
    await page.waitForURL('/');

    // Logout
    await page.getByTitle('Logout').click();

    // Should show login/register buttons again
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /register/i })).toBeVisible();
  });
});

