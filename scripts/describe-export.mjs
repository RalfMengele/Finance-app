// Prints the structure of a Trade Republic export without names, amounts or IBANs.
// Usage: node scripts/describe-export.mjs private/<file>.csv
import { readFileSync } from "node:fs";

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}

// Replaces every digit and letter so that only the shape of a value is printed.
const shape = (v) => v.replace(/\d+/g, "9").replace(/[A-Za-z]+/g, "a");

const file = process.argv[2];
if (!file) { console.error("Pass the path of an export."); process.exit(1); }
const bytes = readFileSync(file);
const text = bytes.toString("utf8");
console.log("BOM:", text.startsWith("\ufeff"), "| CRLF:", text.includes("\r\n"), "| bad UTF-8:", text.includes("\ufffd"));
const [header, ...rows] = parseCsv(text.replace(/^\ufeff/, ""));
console.log("Columns:", header.join(", "));
console.log("Rows:", rows.length, "| wrong column count:", rows.filter((r) => r.length !== header.length).length);

const col = (r, name) => r[header.indexOf(name)] ?? "";
const sign = (v) => (v === "" ? "empty" : v.startsWith("-") ? "negative" : Number(v) === 0 ? "zero" : "positive");
const count = (key) => {
  const m = new Map();
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
  return [...m].sort();
};
const present = (r, names) => names.filter((n) => col(r, n) !== "").join("+") || "-";

console.log("\ncategory | type | asset_class | amount sign | filled fields | rows");
for (const [k, n] of count((r) => [col(r, "category"), col(r, "type"), col(r, "asset_class"), sign(col(r, "amount")),
  present(r, ["name", "description", "fee", "tax", "mcc_code", "original_currency", "counterparty_name"])].join(" | "))) console.log(k, "|", n);

for (const name of ["account_type", "currency", "original_currency"]) console.log(`\n${name}:`, count((r) => col(r, name)));
for (const name of ["datetime", "date", "amount", "fee", "tax", "fx_rate"]) console.log(`${name} shapes:`, count((r) => shape(col(r, name))));
const ids = rows.map((r) => col(r, "transaction_id"));
console.log("Empty ids:", ids.filter((i) => !i).length, "| repeated ids:", ids.length - new Set(ids).size);
