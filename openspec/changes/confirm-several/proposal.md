# Proposal

## Why

Today Ralf can only confirm or correct one transaction at a time, or one shop. With hundreds of transactions sorted by the app, checking them that way takes too long.

## What Changes

- Select several transactions in the list, or all that match the filters.
- Confirm them in one step. Each keeps the bucket it has now, and the app never changes it again.
- Put all selected transactions into one bucket.
- Let the app decide again for all selected transactions.
- The list says "Confirmed" instead of "your choice".

**Out of scope:** changing how the model learns, a filter for unconfirmed transactions, and changes to labels or deleting transactions.

## Assumptions to confirm

1. **Confirmed means the same as choosing the bucket by hand.** The model learns from it, and the bucket stays.
2. **"Not sure" transactions are not confirmed as they are.** They sit in General expenses only because the app does not know better. Confirming that would teach the model that these shops are General expenses. They stay selected, so Ralf can pick a bucket for them.
3. **Putting selected transactions into a bucket also replaces earlier choices,** because Ralf selected them on purpose. "Apply to the whole shop" still leaves earlier choices alone.
4. **"Select all" covers every transaction that matches the filters,** not only those already on screen.
5. **Changing a filter clears the selection,** so nothing is changed that Ralf cannot see.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `buckets`: confirm, choose a bucket or undo for several transactions
- `transaction-list`: select transactions, and show "Confirmed"

## Impact

Changes the transaction list and adds one endpoint. No new packages and no change to the database or the model. Independent of the changes `gmail-receipts`, `receipts-in-suggestions` and `tax-deductions`.
