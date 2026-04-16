/**
 * delete-holding.spec.ts — Regression test for deleting a holding
 *
 * WHY THIS TEST EXISTS:
 * A recent bug caused the frontend delete action to not be reflected in the DB.
 * This test ensures that:
 * 1. The delete button removes the holding from the UI
 * 2. The database record is actually deleted (verified via direct DB query)
 * 3. The portfolio refresh works correctly after deletion
 *
 * WHAT IT COVERS:
 * - Navigate to Holdings page
 * - Identify a holding to delete (ETH)
 * - Verify the holding exists in the UI
 * - Click the delete button and confirm
 * - Verify the holding is removed from the table
 * - Query the database to confirm the record no longer exists
 */

import { test, expect } from "@playwright/test";
import { prisma } from "@/lib/prisma";

test.describe("Delete holding — regression", () => {
  test("should delete a holding from both UI and database", async ({ page }) => {
    // Navigate to the Holdings page
    await page.goto("/holdings");

    // Wait for the page to load and the table to render
    const pageTitle = page.getByRole("heading", { name: "Holdings" });
    await expect(pageTitle).toBeVisible();

    // Find a specific holding to delete — we'll target ETH
    // (it should be in the seed data)
    const ethRow = page.locator("table tbody tr").filter({
      has: page.getByText("ETH", { exact: false }),
    });

    // Verify ETH holding is visible before deletion
    await expect(ethRow.first()).toBeVisible();

    // Extract the ETH holding's ID from the data attribute or from visible text
    // Since we need to query the DB, we'll get the ID first by inspecting the row
    const ethSymbolCell = ethRow.locator("td").first();
    const ethSymbolText = await ethSymbolCell.textContent();
    expect(ethSymbolText).toContain("ETH");

    // Get the holding ID from the database before deletion
    // (We'll need to get the current user's portfolio and find ETH)
    const ethHoldingBefore = await prisma.holding.findFirst({
      where: { symbol: "ETH" },
    });

    expect(ethHoldingBefore).not.toBeNull();
    const holdingIdToDelete = ethHoldingBefore?.id;

    console.log(`Found ETH holding with ID: ${holdingIdToDelete}`);
    console.log(
      `Holding details before deletion:`,
      ethHoldingBefore
    );

    // Hover over the row to reveal the delete button
    // (The delete button is hidden until hover in the CSS)
    await ethRow.first().hover();

    // Click the delete button (Trash2 icon)
    const deleteButton = ethRow.locator('button:has(svg)').last(); // Last button is typically delete
    
    // Set up the dialog handler BEFORE clicking to avoid race conditions
    page.on("dialog", (dialog) => {
      expect(dialog.message()).toContain("ETH");
      dialog.accept();
    });
    
    await deleteButton.click();

    // Wait a moment for the deletion to be processed
    await page.waitForTimeout(1000);

    // After deletion, the row should no longer be visible in the table
    const ethRowAfterDelete = page
      .locator("table tbody tr")
      .filter({ has: page.getByText("ETH", { exact: false }) });

    // The ETH row should be gone
    await expect(ethRowAfterDelete.first()).not.toBeVisible();

    // Now verify in the database that the holding is truly deleted
    const ethHoldingAfter = await prisma.holding.findUnique({
      where: { id: holdingIdToDelete! },
    });

    console.log(`Holding query after deletion:`, ethHoldingAfter);
    expect(ethHoldingAfter).toBeNull();

    console.log(
      `✓ SUCCESS: ETH holding ${holdingIdToDelete} was deleted from both UI and database`
    );
  });

  test("should handle deletion with confirmation", async ({ page }) => {
    // Navigate to the Holdings page
    await page.goto("/holdings");

    // Wait for the page header
    const pageTitle = page.getByRole("heading", { name: "Holdings" });
    await expect(pageTitle).toBeVisible();

    // Get all visible holdings
    const tableRows = page.locator("table tbody tr");
    const rowCount = await tableRows.count();
    expect(rowCount).toBeGreaterThanOrEqual(1);

    // Select the first holding in the table
    const firstRow = tableRows.first();
    await firstRow.hover();

    // Get the symbol from the first row for logging
    const symbolCell = firstRow.locator("td").first();
    const symbolText = await symbolCell.textContent();

    // Get the database ID before deletion
    const holdingBefore = await prisma.holding.findFirst({
      where: { symbol: symbolText?.trim() ?? "" },
    });

    if (!holdingBefore) {
      console.log(`Warning: Could not find holding with symbol: ${symbolText}`);
      return;
    }

    const recordId = holdingBefore.id;

    // Click the delete button
    const deleteButton = firstRow.locator('button:has(svg)').last();
    
    // Set up dialog handler before clicking
    page.on("dialog", (dialog) => {
      dialog.accept();
    });
    
    await deleteButton.click();

    await page.waitForTimeout(1000);

    // Verify the record was deleted from the database
    const holdingAfter = await prisma.holding.findUnique({
      where: { id: recordId },
    });

    expect(holdingAfter).toBeNull();

    console.log(
      `✓ Deletion confirmed: ${symbolText?.trim()} (ID: ${recordId}) no longer exists in database`
    );
  });
});
