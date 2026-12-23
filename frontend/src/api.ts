export type Label = "spending" | "refund" | "money_in" | "investing" | "needs_review";

export const LABELS: Record<Label, string> = {
  spending: "Spending",
  refund: "Refund",
  money_in: "Money in",
  investing: "Investing",
  needs_review: "Needs review",
};

export interface Transaction {
  id: number;
  date: string;
  name: string;
  description: string;
  type: string;
  label: Label;
  total: string;
}

export interface TransactionDetails extends Transaction {
  raw: Record<string, string>;
}

export interface TransactionPage {
  stored: number;
  matching: number;
  totals: { spending: string; refunds: string; after_refunds: string };
  items: Transaction[];
}

export interface Filters {
  from: string;
  to: string;
  label: Label | "";
  search: string;
}

export interface ImportResult {
  file_name: string;
  rows: number;
  counts: { added: number; already_imported: number; conflicts: number; not_imported: number };
  conflicts: {
    line: number;
    date: string;
    name: string;
    differences: { column: string; stored: string; new: string }[];
  }[];
  errors: { line: number; reason: string }[];
  unknown_types: { category: string; type: string; rows: number }[];
}

export const PAGE_SIZE = 100;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, init);
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new Error("The app is not responding. Check that Docker Desktop is running.");
  }
  if (response.ok) return response.json();
  const detail = await response.json().then(
    (body) => body.detail,
    () => null,
  );
  throw new Error(typeof detail === "string" ? detail : "Something went wrong in the app. Try again in a moment.");
}

export async function isReady(): Promise<boolean> {
  try {
    await request("/health");
    return true;
  } catch {
    return false;
  }
}

export function loadTransactions(filters: Filters, offset: number, signal: AbortSignal): Promise<TransactionPage> {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
  if (filters.from) query.set("date_from", filters.from);
  if (filters.to) query.set("date_to", filters.to);
  if (filters.label) query.set("label", filters.label);
  if (filters.search.trim()) query.set("search", filters.search.trim());
  return request(`/transactions?${query}`, { signal });
}

export function loadDetails(id: number, signal: AbortSignal): Promise<TransactionDetails> {
  return request(`/transactions/${id}`, { signal });
}

export async function importFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_FILE_BYTES) throw new Error("The file is larger than 20 MB.");
  const body = new FormData();
  body.append("file", file);
  return request("/imports", { method: "POST", body });
}
