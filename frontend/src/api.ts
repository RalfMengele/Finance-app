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
  bucket: string | null;
  bucket_source: BucketSource | null;
  /** Set when the model assigned the bucket. */
  confidence: number | null;
}

export type BucketSource = "user" | "model" | "unsure";

export interface TransactionDetails extends Omit<Transaction, "bucket" | "confidence"> {
  raw: Record<string, string>;
  bucket_id: number | null;
  suggestions: { bucket_id: number; confidence: number }[] | null;
  undecided_in_shop: number;
}

export interface Bucket {
  id: number;
  name: string;
  kind: "normal" | "general" | "not_spending";
  transactions: number;
  chosen: number;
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
  /** A bucket id, or "unsure" for everything the model could not decide. */
  bucket: string;
  search: string;
}

export interface ImportResult {
  file_name: string;
  rows: number;
  counts: { added: number; already_imported: number; conflicts: number; not_imported: number };
  sorting: { sorted: number; unsure: number };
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
const MAX_PAGE_SIZE = 500;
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

export function loadTransactions(
  filters: Filters,
  offset: number,
  signal: AbortSignal,
  limit = PAGE_SIZE,
): Promise<TransactionPage> {
  const query = new URLSearchParams({ limit: String(Math.min(limit, MAX_PAGE_SIZE)), offset: String(offset) });
  if (filters.from) query.set("date_from", filters.from);
  if (filters.to) query.set("date_to", filters.to);
  if (filters.label) query.set("label", filters.label);
  if (filters.bucket === "unsure") query.set("unsure", "true");
  else if (filters.bucket) query.set("bucket", filters.bucket);
  if (filters.search.trim()) query.set("search", filters.search.trim());
  return request(`/transactions?${query}`, { signal });
}

export function loadDetails(id: number, signal: AbortSignal): Promise<TransactionDetails> {
  return request(`/transactions/${id}`, { signal });
}

const send = (method: string, body?: object): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: body && JSON.stringify(body),
});

export const loadBuckets = (): Promise<Bucket[]> => request("/buckets");
export const addBucket = (name: string) => request("/buckets", send("POST", { name }));
export const renameBucket = (id: number, name: string) => request(`/buckets/${id}`, send("PATCH", { name }));
export const deleteBucket = (id: number) => request(`/buckets/${id}`, send("DELETE"));

/** Without a bucket, the model decides again. */
export function chooseBucket(
  transaction: number,
  bucket: number | null,
  wholeShop: boolean,
): Promise<{ chosen: number; moved: number }> {
  return request(`/transactions/${transaction}/bucket`, send("PUT", { bucket_id: bucket, whole_shop: wholeShop }));
}

export async function importFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_FILE_BYTES) throw new Error("The file is larger than 20 MB.");
  const body = new FormData();
  body.append("file", file);
  return request("/imports", { method: "POST", body });
}
