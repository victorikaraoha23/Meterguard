import { test, expect } from "@playwright/test";

test.describe("MeterGuard E2E Tests", () => {
  test("Landing page loads and shows correct messaging", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/MeterGuard/);
    await expect(page.locator("text=Usage Billing. Independently Verified.")).toBeVisible();
    await expect(page.locator("text=Start Free Audit")).toBeVisible();
  });

  test("Navigation links work", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/pricing"]');
    await expect(page).toHaveURL("/pricing");
    await expect(page.locator("text=Simple, transparent pricing")).toBeVisible();

    await page.click('a[href="/faq"]');
    await expect(page).toHaveURL("/faq");
    await expect(page.locator("text=Frequently Asked Questions")).toBeVisible();

    await page.click('a[href="/contact"]');
    await expect(page).toHaveURL("/contact");
    await expect(page.locator("text=Contact Us")).toBeVisible();

    await page.click('a[href="/docs"]');
    await expect(page).toHaveURL("/docs");
    await expect(page.locator("text=Documentation")).toBeVisible();

    await page.click('a[href="/privacy"]');
    await expect(page).toHaveURL("/privacy");
    await expect(page.locator("text=Privacy Policy")).toBeVisible();

    await page.click('a[href="/terms"]');
    await expect(page).toHaveURL("/terms");
    await expect(page.locator("text=Terms of Service")).toBeVisible();
  });

  test("Register page loads and form fields present", async ({ page }) => {
    await page.goto("/auth/register");
    await expect(page.locator("text=Create account")).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="organizationName"]')).toBeVisible();
  });

  test("Login page loads and form fields present", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.locator("text=Sign in")).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test("Pricing page shows all four plans", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.locator("text=Free Audit")).toBeVisible();
    await expect(page.locator("text=Starter")).toBeVisible();
    await expect(page.locator("text=Growth")).toBeVisible();
    await expect(page.locator("text=Scale")).toBeVisible();
    await expect(page.locator("text=$0")).toBeVisible();
    await expect(page.locator("text=$299")).toBeVisible();
    await expect(page.locator("text=$699")).toBeVisible();
    await expect(page.locator("text=$1,499")).toBeVisible();
  });

  test("Dashboard redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/auth/login");
  });

  test("Reconciliation page requires authentication", async ({ page }) => {
    await page.goto("/dashboard/reconciliation");
    await expect(page).toHaveURL("/auth/login");
  });

  test("Meters page requires authentication", async ({ page }) => {
    await page.goto("/dashboard/meters");
    await expect(page).toHaveURL("/auth/login");
  });

  test("Settings page requires authentication", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await expect(page).toHaveURL("/auth/login");
  });

  test("Onboarding page loads", async ({ page }) => {
    await page.goto("/onboarding");
    await expect(page.locator("text=Step 1 of 10")).toBeVisible();
    await expect(page.locator("text=Create Account")).toBeVisible();
  });

  test("Privacy page loads", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.locator("text=Privacy Policy")).toBeVisible();
  });

  test("Terms page loads", async ({ page }) => {
    await page.goto("/terms");
    await expect(page.locator("text=Terms of Service")).toBeVisible();
  });

  test("Responsive design - mobile navigation", async ({ page }) => {
    await page.goto("/");
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator("text=MeterGuard")).toBeVisible();
    await expect(page.locator("text=Start Free Audit")).toBeVisible();
  });
});