import { csv, expect, figure, FIXTURE, importFile, rows, test } from "./app";

test.describe("with the example export", () => {
  test.beforeEach(async ({ page }) => {
    await importFile(page, FIXTURE);
    await expect(figure(page, "Added")).toHaveText("20");
    await page.goto("/#transactions");
    await expect(page.getByText("19 of 19 transactions")).toBeVisible();
  });

  // Scenario: transaction-list / Large payment
  test("opens with the current year, newest first, in German formats", async ({ page }) => {
    await expect(page.getByRole("button", { name: "This year" })).toHaveAttribute("aria-pressed", "true");
    await expect(rows(page).first()).toContainText("20.12.2026");
    await expect(rows(page).first()).toContainText('Gift "Corner", Inc.');
    await expect(rows(page).first()).toContainText("-1.234,56 €");
    await expect(page.getByText("Last Year Books")).toHaveCount(0);
  });

  // Scenario: transaction-list / Combined filters
  test("combines dates, label and search", async ({ page }) => {
    await page.getByLabel("From").fill("2026-03-01");
    await page.getByLabel("To", { exact: true }).fill("2026-03-31");
    await page.getByLabel("Label").selectOption("Spending");
    await page.getByLabel("Search").fill("market");
    await expect(page.getByText("2 of 2 transactions")).toBeVisible();
    await expect(rows(page)).toContainText(["SUPERMARKET Süd", "Corner Market"]);
    await expect(figure(page, "Spending")).toHaveText("84,65 €");
  });

  // Scenario: transaction-list / Purchase and refund
  test("totals include refunds and leave out investments", async ({ page }) => {
    // Card 1500 + 54.06 + 23.45 + 61.20 + 80 + 1234.56, fee 5, direct debit 49.99, rent 900.
    await expect(figure(page, "Spending")).toHaveText("3.908,26 €");
    await expect(figure(page, "Refunds")).toHaveText("42,75 €");
    await expect(figure(page, "Spending after refunds")).toHaveText("3.865,51 €");
  });

  // Scenario: transaction-list / Nothing matches
  test("offers to clear filters when nothing matches", async ({ page }) => {
    await page.getByLabel("Search").fill("no such shop");
    await expect(page.getByText("No transactions match these filters.")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByText("20 of 20 transactions")).toBeVisible();
    await expect(page.getByLabel("Search")).toHaveValue("");
  });

  // Scenario: transaction-list / Transaction has no name
  test("shows the description or type when the name is missing", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Card refund" })).toBeVisible();
  });

  // Scenario: transaction-list / Open a foreign card payment
  test("details show all original values and close by keyboard", async ({ page }) => {
    await page.getByRole("button", { name: "Island Cash" }).press("Enter");
    const dialog = page.getByRole("dialog", { name: "Island Cash" });
    await expect(dialog.locator(".summary")).toContainText("-54,06 €");
    await expect(dialog.locator(".raw div")).toHaveCount(23);
    for (const value of ["-999246.700000", "IDR", "0.000053", "-1.00", "6011"]) {
      await expect(dialog.getByText(value, { exact: true })).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });
});

test("long lists load in parts without repeating rows", async ({ page }) => {
  await importFile(page, csv(Array.from({ length: 150 }, (_, n) => ({ id: String(n), name: `Shop ${n}` }))));
  await page.getByRole("link", { name: "View transactions" }).click();
  await expect(page.getByText("100 of 150 transactions")).toBeVisible();
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(page.getByText("150 of 150 transactions")).toBeVisible();
  const names = await rows(page).getByRole("button").allTextContents();
  expect(new Set(names).size).toBe(150);
  await expect(page.getByRole("button", { name: "Show more" })).toHaveCount(0);
});
