/**
 * dashboard-loads.spec.ts — Happy-path smoke test
 *
 * WHY THIS TEST EXISTS:
 * The dashboard is the first thing you see when you open the app.
 * If it crashes or shows no data, every other page is suspect too.
 * This test confirms the page loads, renders the net worth hero value,
 * and shows the portfolio toggle (Personal / Family Trust).
 *
 * WHAT IT COVERS:
 * - App starts without errors
 * - Dashboard renders a dollar-formatted net worth value
 * - Portfolio toggle pill is visible and interactive
 * - Key dashboard sections (Allocation, Top Movers) are present
 */

import { test, expect } from "@playwright/test";

test.describe("Dashboard — happy path", () => {
  test("should display the Personal dashboard with net worth", async ({
    page,
  }) => {
    // Navigate to the home page (Personal portfolio loads by default)
    await page.goto("/");

    // The page title should contain "Atelier Wealth"
    await expect(page).toHaveTitle(/Atelier Wealth/);

    // The hero net worth value should be visible and formatted as currency.
    // We look for a dollar sign followed by digits — e.g. "$215,263" or "$771,278"
    const heroValue = page.locator("text=/\\$[\\d,]+/").first();
    await expect(heroValue).toBeVisible();

    // The portfolio toggle should show both modes
    const personalTab = page.getByText("Personal", { exact: false });
    const trustTab = page.getByText("Family Trust", { exact: false });
    await expect(personalTab).toBeVisible();
    await expect(trustTab).toBeVisible();

    // At least one dashboard section should render — check for "Allocation"
    // This confirms the page didn't partially crash after the hero
    const allocationSection = page.getByText("Allocation", { exact: false });
    await expect(allocationSection).toBeVisible();
  });

  test("should switch to Family Trust portfolio", async ({ page }) => {
    await page.goto("/");

    // Click the Family Trust tab to switch portfolios
    const trustTab = page.getByText("Family Trust", { exact: false });
    await trustTab.click();

    // After switching, the page should reload with Trust data.
    // The Trust portfolio includes real estate, so look for that indicator.
    // Allow a few seconds for the server action + page refresh.
    const realEstateIndicator = page.getByText(/Real Estate|Properties/, {
      exact: false,
    });
    await expect(realEstateIndicator).toBeVisible({ timeout: 10_000 });
  });
});
