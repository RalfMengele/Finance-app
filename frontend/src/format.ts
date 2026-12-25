import type { Transaction } from "./api";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", signDisplay: "negative" });
const percent = new Intl.NumberFormat("de-DE", { style: "percent" });
const integer = new Intl.NumberFormat("de-DE");

/** Takes the amount as text, because a JavaScript number could change its cents. */
export function formatEuro(amount: string): string {
  return euro.format(amount as Intl.StringNumericLiteral);
}

export function formatCount(count: number): string {
  return integer.format(count);
}

export function formatConfidence(confidence: number): string {
  return percent.format(confidence);
}

export function transactionCount(count: number): string {
  return `${formatCount(count)} ${count === 1 ? "transaction" : "transactions"}`;
}

/** 2026-12-31 becomes 31.12.2026. */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

export function displayName(transaction: Pick<Transaction, "name" | "description" | "type">): string {
  return transaction.name || transaction.description || transaction.type;
}
