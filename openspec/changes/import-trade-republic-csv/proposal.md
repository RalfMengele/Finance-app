# Proposal

## Why

Every other feature needs Ralf's transactions in the app. This first step delivers a running local app that reads the Trade Republic CSV export and shows what is in it.

## What Changes

- Start the whole app on the PC with one command, as three containers: frontend, backend and database.
- Keep the app offline and reachable only from the PC.
- Upload a Trade Republic transaction export (CSV) in the browser.
- Import overlapping exports safely: a transaction already in the app is not added twice.
- Label each transaction as Spending, Refund, Money in, Investing or Needs review, so buying shares does not look like spending.
- Show a result after each import, including every row that was not imported and why.
- Browse, search and filter the transactions, with totals for spending and refunds.

**Out of scope:** buckets, budgets, the dashboard, the categorization model, linking a refund to its purchase, editing or deleting transactions, other banks, and a login.

## Assumptions to confirm

1. **CSV layout.** Trade Republic publishes no description that we found. The column names and transaction types come from the [libtraderepublic field notes](https://github.com/aritzmmartinez/libtraderepublic/blob/main/SCHEMA.md), an unofficial open-source project. They are checked against a real export before the import is built (task 1.1).
2. **What counts as spending.** Card payments, card fees, direct debits and outgoing transfers do. Investments do not. Transfers to your own accounts count as spending until step 2 lets you exclude them.
3. **Fees.** A payment's fee counts as part of its cost.
4. **No internet** means that the running app makes no outside connections. Building it the first time needs internet to download its parts.
5. **No login,** because only this PC can open the app.
6. **Language and format.** The app is in English, with euro amounts and dates in German format (1.234,56 € and 31.12.2026).

## Capabilities

### New Capabilities
- `local-hosting`: how the app runs on the PC, stays offline and keeps its data
- `transaction-import`: reading exports, avoiding duplicates, labelling transactions and reporting the result
- `transaction-list`: viewing, searching, filtering and totalling transactions

### Modified Capabilities

None.

## Impact

This is the first code in the repository. It adds the frontend, backend, database schema, container setup and an invented CSV for tests. It needs Docker Desktop, which is installed on the PC.
