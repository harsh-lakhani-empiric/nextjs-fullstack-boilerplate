import { test, expect } from "@playwright/test";

test("Server Action adds an item end-to-end through the DAL", async ({ page }) => {
  await page.goto("/demo/items");
  await expect(page.getByText("First item")).toBeVisible();
  await expect(page.getByText("Not yours")).not.toBeVisible();

  await page.getByPlaceholder("New item title").fill("Playwright test item");
  await page.getByRole("button", { name: "Add" }).click();

  await expect(page.getByText("Added: Playwright test item")).toBeVisible();
});
