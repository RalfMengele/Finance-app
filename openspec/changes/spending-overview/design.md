# Design

## Context

Every Spending and Refund transaction has one bucket. The transaction list already calculates spending, refunds and spending after refunds, and leaves out Not spending. Totals are stored as exact decimals.

## Goals / Non-Goals

**Goals:**
- The same totals as the transaction list for the same period.
- Exact amounts: the browser only formats, it does not calculate.

**Non-Goals:**
- Stored monthly totals. They would have to be updated after every import and every changed bucket.

## Decisions

### One endpoint
`GET /api/spending` takes an optional year and month. It returns the available years, the totals, the buckets with amount and share, what was left out, and the table. Everything is calculated in the database when the tab opens. The rule for what counts is shared with the transaction list, so the two cannot drift apart.

### How the share is calculated
Amount of the bucket divided by the sum of all buckets with a positive amount, with one decimal. Dividing by the total after refunds would give more than 100% as soon as one bucket is negative.

### Bars instead of a pie chart
There are 13 default buckets that count, too many for a pie. Bars in one color need no legend, and the numbers stand next to them. They are plain HTML, so no chart package is needed.

### Period in the address
`#spending/2026-03`, `#spending/2026` or `#spending/all`. Reloading and the browser's back button then keep the period. Links to the list use `#transactions/<filter>/<from>/<to>`, where the filter is a bucket, `unsure` or `needs_review`. Existing links without dates still show all years.

## Risks / Trade-offs

- [A refund in a later month makes that month look cheap and the earlier one expensive] → The year is right in most cases. Refund matching can solve the rest.
- [Rounded shares can add up to 99.9% or 100.1%] → Accepted. Changing a share to fit would be wrong for that bucket.
- [Twelve months and a total are wide] → The table leaves out the euro sign in its cells and fits a 1180 pixel page.
