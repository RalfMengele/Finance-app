# Design

## Context

A choice is stored as `bucket_id` with `bucket_source = 'user'`. After each choice the backend trains the model once and sorts all undecided transactions, in one database transaction and under one lock (`sort_transactions` in `backend/app/sorting.py`).

## Goals / Non-Goals

**Goals:**
- One training run for the whole selection, not one per transaction.
- Ralf confirms what is on the screen, even if the app has changed something since.

**Non-Goals:**
- A new state next to `user`, `model` and `unsure`. "Confirmed" is the new name for `user`.

## Decisions

### One endpoint for all three actions
`PUT /api/transactions/buckets` takes the selected ids and one action: `confirm`, `choose` with a bucket, or `release`. Everything is saved in one database transaction, so either all of it is saved or nothing.

### Confirm sends the bucket that was shown
For `confirm`, each id comes with the bucket Ralf saw. If a transaction has another bucket by then, for example because of an import in a second window, it is skipped and reported. The alternative, confirming whatever the bucket is now, could confirm something Ralf never saw.

### Select all
The list loads at most 100 rows at a time. "Select all" asks the backend for the id, bucket and state of every matching Spending and Refund transaction. The browser keeps the selection; it is not stored.

### Confirming "Not sure" is blocked in the backend too
In a trial, confirming one unsure transfer as General expenses made the model 97% sure of General expenses for the next one to the same person.

## Risks / Trade-offs

- [Confirming many transactions unseen teaches the model its own mistakes] → The app confirms only what Ralf selects, and "Let the app decide" takes it back. A frequent shop counts at most as much as four choices.
- [More choices make training slower] → In a trial, training and sorting took 0.8 seconds with 300 choices and 1.7 seconds with 10,000. A test keeps the three-second limit.
