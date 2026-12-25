import { expect, test } from "vitest";
import { choiceMessage } from "./DetailsDialog";
import { displayName, formatConfidence, formatCount, formatDate, formatEuro } from "./format";
import { currentYear, periods } from "./periods";

// Intl puts a non-breaking space before the euro sign.
const euro = (amount: string) => formatEuro(amount).replace("\u00a0", " ");

// Scenario: transaction-list / Large payment
test("euro amounts use the German format", () => {
  expect(euro("-1234.56")).toBe("-1.234,56 €");
  expect(euro("80.00")).toBe("80,00 €");
  expect(euro("0")).toBe("0,00 €");
  expect(euro("-0.000000")).toBe("0,00 €");
});

test("large amounts keep their exact cents", () => {
  expect(euro("9007199254740993.01")).toBe("9.007.199.254.740.993,01 €");
});

// Scenario: transaction-list / Large payment
test("dates and counts use the German format", () => {
  expect(formatDate("2026-12-31")).toBe("31.12.2026");
  expect(formatCount(10000)).toBe("10.000");
});

test("confidence is a whole percentage", () => {
  expect(formatConfidence(0.87).replace("\u00a0", " ")).toBe("87 %");
});

// Scenario: bucket-suggestions / Feedback after a choice
test("the message after a choice says what else changed", () => {
  expect(choiceMessage("Gifts", { chosen: 1, moved: 0 })).toBe("Saved in Gifts.");
  expect(choiceMessage("Gifts", { chosen: 7, moved: 1 })).toBe(
    "Saved 7 transactions in Gifts. The app also moved 1 other transaction.",
  );
  expect(choiceMessage(null, { chosen: 1, moved: 2 })).toBe(
    "The app decides again. The app also moved 2 other transactions.",
  );
});

// Scenario: transaction-list / Transaction has no name
test("a missing name falls back to the description, then the type", () => {
  const transaction = { name: "", description: "Card refund", type: "CARD_TRANSACTION" };
  expect(displayName({ ...transaction, name: "Shop" })).toBe("Shop");
  expect(displayName(transaction)).toBe("Card refund");
  expect(displayName({ ...transaction, description: "" })).toBe("CARD_TRANSACTION");
});

// Scenario: transaction-list / Common periods
test("periods cover whole months and years", () => {
  const byName = (today: Date) => Object.fromEntries(periods(today).map((p) => [p.name, [p.from, p.to]]));
  const january = byName(new Date(2028, 0, 31));
  expect(january["This month"]).toEqual(["2028-01-01", "2028-01-31"]);
  expect(january["Last month"]).toEqual(["2027-12-01", "2027-12-31"]);
  expect(january["This year"]).toEqual(["2028-01-01", "2028-12-31"]);
  expect(january["Last year"]).toEqual(["2027-01-01", "2027-12-31"]);
  expect(january["All"]).toEqual(["", ""]);
  expect(byName(new Date(2028, 1, 10))["This month"]).toEqual(["2028-02-01", "2028-02-29"]);
  expect(currentYear(new Date(2026, 11, 31, 23, 59))).toMatchObject({ from: "2026-01-01", to: "2026-12-31" });
});
