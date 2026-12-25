# Proposal

## Why

The app shows single transactions but not what the money was spent on. Ralf wants spending sorted into buckets such as holidays and food, by a model that suggests a bucket at import and learns from manual corrections.

## What Changes

- Add default spending buckets. Ralf can add, rename and delete buckets.
- Sort every spending transaction and refund into a bucket at import, including those already stored.
- Show the three most likely buckets for each transaction, each with a confidence. The first one is assigned.
- Assign General expenses when the model is not confident enough, and let Ralf list these transactions.
- Let Ralf change a bucket. The model learns from it at once and re-sorts the transactions Ralf has not decided on.
- Let Ralf mark a transaction, such as a transfer to an own account, as Not spending.

**Out of scope:** budgets and the dashboard, reading Gmail receipts, local AI, the tax tab, linking refunds to purchases, and splitting one payment across buckets.

## Assumptions to confirm

1. **Confidence** is a percentage for each suggested bucket, not a statistical range.
2. **The threshold is 50%.** Below it, a transaction goes to General expenses.
3. **Before Ralf's first corrections,** the model starts from general knowledge: merchant category codes and common German shop names and words.
4. **Refunds get a bucket too,** so that a returned purchase lowers the spending of its bucket.
5. **Not spending is never guessed.** The model assigns it only to recipients that Ralf has marked as Not spending before.
6. **Gmail receipts** are not available yet. The model accepts receipt text as an extra input, so that the later Gmail feature only has to supply it.

## Capabilities

### New Capabilities
- `buckets`: the buckets themselves, and choosing a bucket for a transaction
- `bucket-suggestions`: how the model suggests buckets, expresses confidence and learns

### Modified Capabilities
- `transaction-list`: shows and filters by bucket, and leaves Not spending out of the totals

## Impact

Adds scikit-learn to the backend, a buckets table and new columns on transactions. Existing transactions are sorted when the updated app first starts. The app stays offline: the model trains on the PC.
