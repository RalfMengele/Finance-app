import { csv, expect, figure, FIXTURE, importFile, rows, test } from "./app";

// Scenario: transaction-import / Valid export
// Scenario: transaction-import / Overlapping exports
// Scenario: local-hosting / First start
// The test containers have no route to the internet, so this whole flow runs offline.
// Scenario: local-hosting / PC is offline
test("main flow: start empty, import, view, import an overlapping file", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "No transactions yet" })).toBeVisible();
  await page.getByRole("link", { name: "Import a file" }).click();
  await page.getByLabel("Choose a CSV file").setInputFiles(FIXTURE);
  await expect(page.getByText("22 rows read from export.csv")).toBeVisible();
  await expect(figure(page, "Added")).toHaveText("20");

  await page.getByRole("link", { name: "View transactions" }).click();
  await expect(page.getByText("19 of 19 transactions")).toBeVisible();
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.getByText("20 of 20 transactions")).toBeVisible();

  await importFile(page, FIXTURE);
  await expect(figure(page, "Already imported")).toHaveText("20");
  await expect(figure(page, "Added")).toHaveText("0");
  await page.getByRole("link", { name: "View transactions" }).click();
  await expect(page.getByText("19 of 19 transactions")).toBeVisible();
});

// Scenario: transaction-import / Mixed file
// Scenario: transaction-import / New type from Trade Republic
// Scenario: transaction-import / One unreadable amount
test("a mixed file shows counts, unknown types and every row that was left out", async ({ page }) => {
  await importFile(page, FIXTURE);
  await expect(figure(page, "Not imported")).toHaveText("2");
  await expect(page.getByText("CASH / SOMETHING_NEW: 1 row")).toBeVisible();
  await expect(page.getByRole("row", { name: "22 Amount cannot be read: abc" })).toBeVisible();
  await expect(page.getByRole("row", { name: "23 Date cannot be read: 21.12.2026" })).toBeVisible();
});

// Scenario: transaction-import / Known transaction has changed
test("a changed transaction is shown as a conflict", async ({ page }) => {
  await importFile(page, csv([{ id: "1", name: "Shop", amount: "-10.00" }]));
  await expect(figure(page, "Added")).toHaveText("1");
  await importFile(page, csv([{ id: "1", name: "Shop", amount: "-12.00" }]));
  await expect(figure(page, "Conflicts")).toHaveText("1");
  await expect(page.getByText("amount: stored “-10.00”, file “-12.00”")).toBeVisible();
});

// Scenario: transaction-import / Required column is missing
// Scenario: transaction-import / File was saved again by Excel
test("unsuitable files are rejected with a reason, and a good file works afterwards", async ({ page }) => {
  await importFile(page, Buffer.from("date;category;type\n2026-01-01;CASH;X"));
  await expect(page.getByRole("alert")).toContainText("Use the original file from Trade Republic");
  await importFile(page, Buffer.from("date,category\n2026-01-01,CASH"));
  await expect(page.getByRole("alert")).toContainText("Missing columns: type, amount, currency, transaction_id");
  await importFile(page, Buffer.alloc(20 * 1024 * 1024 + 1, "x"));
  await expect(page.getByRole("alert")).toContainText("larger than 20 MB");

  await importFile(page, csv([{ id: "1" }]));
  await expect(figure(page, "Added")).toHaveText("1");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("dropping two files asks for one at a time", async ({ page }) => {
  await page.goto("/#import");
  const files = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["a"], "a.csv"));
    data.items.add(new File(["b"], "b.csv"));
    return data;
  });
  await page.locator(".drop").dispatchEvent("drop", { dataTransfer: files });
  await expect(page.getByRole("alert")).toHaveText("Import one file at a time.");
});

// The page of every test also fails on requests to other addresses, see app.ts.
// Scenario: local-hosting / Page loads
test("every page loads only from the app itself", async ({ page }) => {
  const hosts = new Set<string>();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  for (const [address, heading] of [["transactions", "No transactions yet"], ["buckets", "Buckets"], ["import", "Import"]]) {
    await page.goto(`/#${address}`);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
  expect([...hosts]).toEqual(["localhost:8080"]);
});

// Scenario: local-hosting / Database is still starting
test("the app says that it is starting and continues by itself", async ({ page }) => {
  let ready = false;
  await page.route("**/api/health", (route) => (ready ? route.continue() : route.fulfill({ status: 503 })));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "The app is starting" })).toBeVisible();
  ready = true;
  await expect(page.getByRole("heading", { name: "No transactions yet" })).toBeVisible();
});

// Scenario: local-hosting / Another website sends a request
test("another website cannot use the app", async ({ page, request }) => {
  await importFile(page, csv([{ id: "1" }]));
  await expect(figure(page, "Added")).toHaveText("1");
  const file = { name: "export.csv", mimeType: "text/csv", buffer: csv([{ id: "2" }]) };
  const upload = await request.post("/api/imports", { headers: { "Sec-Fetch-Site": "cross-site" }, multipart: { file } });
  expect(upload.status()).toBe(403);
  expect((await (await request.get("/api/transactions")).json()).stored).toBe(1);

  const send = (headers: Record<string, string>) => request.get("/api/transactions", { headers });
  expect((await send({ "Sec-Fetch-Site": "cross-site" })).status()).toBe(403);
  expect((await send({ Host: "evil.example" })).status()).toBe(421);
  expect((await send({})).status()).toBe(200);
});

// Scenario: transaction-list / Large history
test("10,000 transactions stay fast", async ({ page }) => {
  test.setTimeout(60_000);
  const many = Array.from({ length: 10_000 }, (_, n) => ({
    id: String(n),
    date: `2026-${String((n % 12) + 1).padStart(2, "0")}-${String((n % 28) + 1).padStart(2, "0")}`,
    name: `Shop ${n}`,
    description: `Invented payment number ${n}`,
  }));
  await importFile(page, csv(many));
  await expect(figure(page, "Added")).toHaveText("10.000", { timeout: 30_000 });

  const timed = async (name: string, action: () => Promise<unknown>, done: () => Promise<void>) => {
    const start = Date.now();
    await action();
    await done();
    const ms = Date.now() - start;
    console.log(`${name}: ${ms} ms`);
    expect(ms).toBeLessThan(1000);
  };
  const shows = (text: string) => () => expect(page.getByText(text)).toBeVisible();
  await timed("list", () => page.getByRole("link", { name: "View transactions" }).click(), shows("100 of 10.000 transactions"));
  await timed("filter", () => page.getByRole("button", { name: "Last month" }).click(), shows("100 of 833 transactions"));
  await page.getByRole("button", { name: "All", exact: true }).click();
  await shows("100 of 10.000 transactions")();
  await timed("search", () => page.getByLabel("Search").fill("number 9999"), shows("1 of 1 transactions"));
  await expect(rows(page)).toHaveCount(1);
});
