# Proposal

## Why

Ralf can filter the list by one bucket at a time, but cannot see where the money went as a whole. A new tab shows it for any month or year.

## What Changes

- A new tab "Spending" between Transactions and Buckets.
- Pick a month, a year or all years. Each bucket shows its amount and its share in percent, largest first.
- A table below compares the buckets month by month, or year by year, in euros or percent.
- A click on a bucket opens its transactions for the same period.

![Sketch of the tab with invented data](sketch.png)

**Out of scope:** budgets and overspending, income and investments, forecasts, custom date ranges and export.

## Assumptions to confirm

1. **This tab comes before budgets.** Overspending needs budgets, so it stays in "Budgets and dashboard", which can add to this tab later.
2. **Refunds lower their bucket in the month they arrive,** not in the month of the purchase. Refund matching can change that later.
3. **A bucket with more refunds than spending has a negative amount and no percentage.** The other buckets add up to 100%.
4. **Not spending does not count,** and neither do transactions that need review. A line below the buckets says how much was left out.
5. **Not sure counts in General expenses,** where those transactions are today. The row says how many there are.
6. **The tab opens with the latest year that has spending.** In early January that is still the old year, until the first import.

## Capabilities

### New Capabilities
- `spending-overview`: amount and share per bucket, by month and by year

### Modified Capabilities
- `transaction-list`: a link can open the list for one period

## Impact

Adds one page and one endpoint that only reads. No new packages and no change to the database or the model. Independent of the other open changes.
