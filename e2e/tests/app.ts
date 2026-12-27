import { test as base, expect, type Page } from "@playwright/test";
import { CoverageReport } from "monocart-coverage-reports";
import pg from "pg";
import { coverageOptions } from "../coverage";

export { expect };

export const FIXTURE = "/srv/fixtures/export.csv";
const HEADER = "date,category,type,name,description,amount,currency,transaction_id";

/** Starts every test with an empty database, on a fixed day, and fails if a page asks for anything outside the app. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const db = new pg.Client(process.env.DATABASE_URL);
    await db.connect();
    await db.query("TRUNCATE imports, transactions RESTART IDENTITY CASCADE");
    // Tests may add buckets; the default ones have fixed names and stay.
    await db.query("DELETE FROM buckets WHERE kind = 'normal' AND starter_key IS NULL");
    await db.end();

    const problems: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (/^(https?|wss?):$/.test(url.protocol) && url.host !== "localhost:8080") problems.push(request.url());
    });
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy")) problems.push(message.text());
    });
    await page.clock.setFixedTime(new Date("2026-12-23T12:00:00Z"));
    await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await use(page);
    await new CoverageReport(coverageOptions).add(await page.coverage.stopJSCoverage());
    expect(problems).toEqual([]);
  },
});

export interface Line {
  date?: string;
  category?: string;
  type?: string;
  name?: string;
  description?: string;
  amount?: string;
  id: string;
}

export function csv(lines: Line[]): Buffer {
  const rows = lines.map((l) =>
    [l.date ?? "2026-03-05", l.category ?? "CASH", l.type ?? "CARD_TRANSACTION", l.name ?? "", l.description ?? "",
      l.amount ?? "-10.00", "EUR", l.id].join(","),
  );
  return Buffer.from([HEADER, ...rows].join("\r\n"));
}

export async function importFile(page: Page, file: string | Buffer, name = "export.csv") {
  await page.goto("/#import");
  const chosen = typeof file === "string" ? file : { name, mimeType: "text/csv", buffer: file };
  await page.getByLabel("Choose a CSV file").setInputFiles(chosen);
}

/** The number or amount shown under a heading such as "Added" or "Spending". */
export const figure = (page: Page, name: string) =>
  page.locator(".totals div").filter({ has: page.getByText(name, { exact: true }) }).locator("dd");

export const rows = (page: Page) => page.locator(".transactions tbody tr");
