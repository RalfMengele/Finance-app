// Writes the invented export used by the tests. No value comes from a real account.
import { writeFileSync } from "node:fs";

const columns = "datetime,date,account_type,category,type,asset_class,name,symbol,shares,price,amount,fee,tax,currency,original_amount,original_currency,fx_rate,description,transaction_id,counterparty_name,counterparty_iban,payment_reference,mcc_code".split(",");
let n = 0;
const row = (date, category, type, amount, rest = {}) => ({
  datetime: `${date}T09:30:00.000000Z`, date, account_type: "DEFAULT", category, type, amount, currency: "EUR",
  transaction_id: `00000000-0000-7000-8000-${String(++n).padStart(12, "0")}`, ...rest,
});
const card = (date, name, amount, mcc_code, rest) => row(date, "CASH", "CARD_TRANSACTION", amount, { name, description: name, mcc_code, ...rest });

const rows = [
  card("2025-12-29", "Last Year Books", "-19.900000", "5942"),
  row("2026-01-02", "CASH", "TRANSFER_INBOUND", "2500.000000", { name: "Example Employer", description: "Salary", counterparty_name: "Example Employer" }),
  row("2026-01-03", "CASH", "TRANSFER_DIRECT_DEBIT_INBOUND", "-49.990000", { name: "Example Energy", description: "Electricity January", counterparty_name: "Example Energy" }),
  row("2026-01-05", "CASH", "TRANSFER_OUTBOUND", "-900.000000", { name: "Example Landlord", description: "Rent", counterparty_name: "Example Landlord" }),
  row("2026-01-31", "CASH", "INTEREST_PAYMENT", "2.410000", { tax: "-0.47", description: "Interest payment" }),
  row("2026-02-02", "TRADING", "BUY", "-500.00", { asset_class: "FUND", name: "Example World Fund", symbol: "XX0000000001", shares: "5.0000000000", price: "100.0000000000", description: "Savings plan" }),
  card("2026-02-10", "Example Travel", "-1500.000000", "4722"),
  row("2026-02-11", "CASH", "CARD_TRANSACTION_INTERNATIONAL", "-53.060000", { name: "Island Cash", fee: "-1.00", original_amount: "-999246.700000", original_currency: "IDR", fx_rate: "0.000053", description: "Island Cash", mcc_code: "6011" }),
  card("2026-03-02", "Corner Market", "-23.450000", "5411"),
  card("2026-03-09", "SUPERMARKET Süd", "-61.200000", "5411"),
  card("2026-03-12", "Shoe Box", "-80.000000", "5661"),
  card("2026-03-20", "Shoe Box", "30.000000", "5661"),
  card("2026-03-25", "", "12.750000", "", { description: "Card refund" }),
  row("2026-04-01", "CASH", "DIVIDEND", "4.560000", { asset_class: "STOCK", name: "Example Corp", symbol: "XX0000000002", tax: "-0.68", description: "Cash dividend" }),
  row("2026-04-02", "CASH", "BENEFITS_SAVEBACK", "1.000000", { asset_class: "FUND", name: "Example World Fund", description: "Saveback" }),
  row("2026-04-03", "CASH", "CUSTOMER_INPAYMENT", "50.500000", { fee: "-0.50", description: "Top up" }),
  row("2026-04-10", "DELIVERY", "FREE_RECEIPT", "", { asset_class: "CRYPTO", name: "Example Coin", currency: "", shares: "0.0100000000", description: "Received" }),
  row("2026-05-01", "CASH", "SOMETHING_NEW", "-3.000000", { description: "A type the app does not know" }),
  row("2026-05-02", "CASH", "CARD_ORDERING_FEE", "-5.000000", { description: "Card" }),
  card("2026-12-20", "Gift \"Corner\", Inc.", "-1234.560000", "5947"),
  card("2026-12-21", "Broken Amount", "abc", "5411"),
  card("21.12.2026", "Broken Date", "-1.000000", "5411"),
];
const quote = (v = "") => `"${v.replaceAll('"', '""')}"`;
const lines = [columns, ...rows.map((r) => columns.map((c) => r[c]))].map((cells) => cells.map(quote).join(","));
writeFileSync("backend/tests/fixtures/export.csv", lines.join("\r\n") + "\r\n");
console.log(rows.length, "rows written");
