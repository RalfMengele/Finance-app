import type { Page } from "@playwright/test";
import { csv, expect, figure, FIXTURE, importFile, rows, test } from "./app";

const row = (page: Page, name: string) => rows(page).filter({ has: page.getByRole("button", { name, exact: true }) });
const open = async (page: Page, name: string) => {
  await row(page, name).first().click();
  return page.getByRole("dialog");
};

test.describe("with the example export", () => {
  test.beforeEach(async ({ page }) => {
    await importFile(page, FIXTURE);
    await expect(figure(page, "Added")).toHaveText("20");
  });

  // Scenario: bucket-suggestions / Import with unsure transactions
  // Scenario: transaction-list / Three kinds of assignment
  test("the import reports the sorting and links to the unsure ones", async ({ page }) => {
    const sorting = page.getByText(/\d+ sorted into buckets, \d+ not sure\./);
    const [, sorted, unsure] = (await sorting.textContent())!.match(/(\d+) sorted.* (\d+) not sure/)!;
    // 12 of the 20 imported rows are spending or refunds.
    expect(Number(sorted) + Number(unsure)).toBe(12);
    expect(Number(unsure)).toBeGreaterThan(0);
    await page.getByRole("link", { name: "Check the ones the app is not sure about" }).click();
    await expect(page.getByText(`${unsure} of ${unsure} transactions`)).toBeVisible();
    await expect(page.getByLabel("Bucket")).toHaveValue("unsure");
    for (const cell of await rows(page).all()) await expect(cell).toContainText("General expenses Not sure");
  });

  // Scenario: bucket-suggestions / View suggestions
  // Scenario: bucket-suggestions / Feedback after a choice
  // Scenario: buckets / Correct a bucket
  // Scenario: transaction-list / Three kinds of assignment
  test("three suggestions are shown, and a correction is learned", async ({ page }) => {
    await page.goto("/#transactions");
    await expect(row(page, "Shoe Box").first()).toContainText(/Shopping \d+\s%/);
    const dialog = await open(page, "Shoe Box");
    await expect(dialog.getByText("The app chose Shopping.")).toBeVisible();
    const suggestions = dialog.getByRole("group", { name: "Suggestions" }).getByRole("button");
    await expect(suggestions).toHaveCount(3);
    await expect(suggestions.first()).toContainText("Shopping");
    await dialog.getByRole("button", { name: "Gifts" }).click();

    await expect(page.getByText("Saved in Gifts. The app also moved 1 other transaction.")).toBeVisible();
    await expect(row(page, "Shoe Box").filter({ hasText: "Gifts your choice" })).toHaveCount(1);
    await expect(row(page, "Shoe Box").filter({ hasText: /Gifts \d+\s%/ })).toHaveCount(1);
  });

  // Scenario: buckets / Several payments to one shop
  // Scenario: buckets / Return to the suggestion
  test("a choice for the whole shop, and back to the app", async ({ page }) => {
    await page.goto("/#transactions");
    let dialog = await open(page, "Shoe Box");
    await dialog.getByLabel("Also apply to 1 other undecided transaction from Shoe Box").check();
    await dialog.getByRole("button", { name: "Leisure" }).click();
    await expect(page.getByText("Saved 2 transactions in Leisure.")).toBeVisible();
    await expect(row(page, "Shoe Box").filter({ hasText: "Leisure your choice" })).toHaveCount(2);

    dialog = await open(page, "Shoe Box");
    await expect(dialog.getByText("You chose Leisure.")).toBeVisible();
    await dialog.getByRole("button", { name: "Let the app decide" }).click();
    await expect(row(page, "Shoe Box").filter({ hasText: "your choice" })).toHaveCount(1);
  });

  // Scenario: buckets / Transfer to an own account
  // Scenario: transaction-list / Not spending
  test("Not spending leaves the totals", async ({ page }) => {
    await page.goto("/#transactions");
    await expect(figure(page, "Spending")).toHaveText("3.908,26 €");
    const dialog = await open(page, "Example Landlord");
    await dialog.getByRole("button", { name: "Not spending" }).click();
    await expect(figure(page, "Spending")).toHaveText("3.008,26 €");
  });

  // Scenario: transaction-list / Holidays this year
  test("the bucket filter covers list and totals", async ({ page }) => {
    await page.goto("/#transactions");
    await page.getByLabel("Bucket").selectOption("Holidays");
    await expect(page.getByText("1 of 1 transactions")).toBeVisible();
    await expect(rows(page)).toContainText("Example Travel");
    await expect(figure(page, "Spending")).toHaveText("1.500,00 €");
  });

  test("transactions that are not spending have no bucket", async ({ page }) => {
    await page.goto("/#transactions");
    const dialog = await open(page, "Example Employer");
    await expect(dialog.getByText("Original values")).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Bucket" })).toHaveCount(0);
  });

  // Scenario: buckets / First start with buckets
  // Scenario: buckets / Add a bucket
  // Scenario: buckets / Name already exists
  // Scenario: buckets / Delete a bucket with transactions
  test("buckets can be added, renamed and deleted", async ({ page }) => {
    await page.goto("/#buckets");
    const table = page.locator(".buckets tbody tr");
    await expect(table).toHaveCount(14);
    await page.getByLabel("New bucket").fill("Pets");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(table).toHaveCount(15);

    await page.getByLabel("New bucket").fill("pets");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("alert")).toHaveText("The name Pets is already used.");

    await page.getByRole("button", { name: "Rename Pets" }).click();
    await page.getByLabel("New name for Pets").fill("Animals");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("link", { name: "Animals" })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);

    await page.getByRole("link", { name: "Holidays" }).click();
    await (await open(page, "Example Travel")).getByRole("button", { name: "Animals" }).click();
    await expect(page.getByText("Saved in Animals.")).toBeVisible();
    await page.getByRole("link", { name: "Buckets" }).click();
    await page.getByRole("button", { name: "Delete Animals" }).click();
    const dialog = page.getByRole("dialog", { name: "Delete Animals?" });
    await expect(dialog).toContainText("sort 1 transaction into other buckets. 1 of your own choices will be lost.");
    await dialog.getByRole("button", { name: "Delete bucket" }).click();
    await expect(table).toHaveCount(14);
    await page.goto("/#transactions");
    await expect(row(page, "Example Travel")).toContainText(/Holidays \d+\s%/);

    await page.goto("/#buckets");
    await expect(page.getByRole("button", { name: "Delete Groceries" })).toBeVisible();
    for (const fixed of ["General expenses", "Not spending"]) {
      await expect(page.getByRole("button", { name: `Delete ${fixed}` })).toHaveCount(0);
    }
  });
});

// Scenario: transaction-list / Open a bucket from another page
test("links to a bucket or to Not sure show all years", async ({ page }) => {
  const hotel = { type: "TRANSFER_OUTBOUND", name: "Example Hotel" };
  const stranger = { type: "TRANSFER_OUTBOUND", name: "Max Example" };
  await importFile(page, csv([
    { ...hotel, id: "1", date: "2025-07-01" },
    { ...hotel, id: "2", date: "2026-07-01" },
    { ...stranger, id: "3", date: "2025-07-01" },
    { ...stranger, id: "4", date: "2026-07-01" },
  ]));
  await expect(figure(page, "Added")).toHaveText("4");
  await page.getByRole("link", { name: "Check the ones the app is not sure about" }).click();
  await expect(rows(page).filter({ hasText: "Max Example" })).toContainText(["01.07.2026", "01.07.2025"]);

  await page.goto("/#transactions");
  await (await open(page, "Example Hotel")).getByRole("button", { name: "Holidays" }).click();
  await expect(page.getByText("Saved in Holidays.")).toBeVisible();

  await page.getByRole("link", { name: "Buckets" }).click();
  await page.getByRole("link", { name: "Holidays" }).click();
  // The model may put the other two transfers into Holidays as well.
  await expect(rows(page).filter({ hasText: "Example Hotel" })).toContainText(["01.07.2026", "01.07.2025"]);
});

// Scenario: bucket-suggestions / Choice with a large history
test("a choice with 10,000 transactions appears within three seconds", async ({ page }) => {
  test.setTimeout(60_000);
  const many = Array.from({ length: 10_000 }, (_, n) => ({ id: String(n), name: `Shop ${n % 700}` }));
  await importFile(page, csv(many));
  await expect(figure(page, "Added")).toHaveText("10.000", { timeout: 30_000 });
  await page.getByRole("link", { name: "View transactions" }).click();
  await rows(page).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Gifts" })).toBeVisible();
  const start = Date.now();
  await dialog.getByRole("button", { name: "Gifts" }).click();
  await expect(rows(page).filter({ hasText: "Gifts your choice" })).toHaveCount(1);
  console.log(`choice: ${Date.now() - start} ms`);
  expect(Date.now() - start).toBeLessThan(3000);
});
