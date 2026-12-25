# Proposal

## Why

A payment to a marketplace such as Amazon can be anything, and the bank export only names the shop. Gmail receipts say what was bought, so the learning model can use that to suggest the bucket.

Passing receipts to today's model is not enough. In a trial with invented orders, one choice of Pets for dog food also put coffee from the same marketplace into Pets, with 92% confidence.

## What Changes

- The model reads the item names of the receipts linked to a payment. For such payments, the item counts more than the shop.
- An order with mixed items gets one bucket, suggested by its most expensive item.
- When receipts arrive or change after the import, the app sorts all undecided transactions again. A bucket Ralf chose never changes.
- Ralf's choices teach the model items as well as shops, so similar items follow in other shops too.
- The transaction view shows which item the suggestion is based on.
- Payments without a receipt are sorted as well as today.

**Out of scope:** fetching, reading, storing and matching receipts (change `gmail-receipts`), splitting a payment across buckets, the local AI, the tax tab, and linking refunds to purchases.

**Depends on** the change `gmail-receipts`, which has to be built first. Its spec `receipts` defines what a receipt contains and when it is linked to a payment.

## Assumptions to confirm

1. **A mixed order gets one bucket, by its most expensive item.** If no receipt of the payment shows all prices, all item names count.
2. **The item counts more than the shop.** One choice for dog food at a marketplace no longer moves coffee from the same marketplace to Pets.
3. **Only linked receipts count.** Receipts waiting on the "please check" list are ignored until Ralf links them.
4. **Late receipts move undecided transactions without a message.** The transaction shows the item that caused it.
5. **Split deliveries share their items.** If Ralf links one receipt to several payments, each of them is sorted by the same item.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `bucket-suggestions`: uses receipt items for suggestions and learning, and sorts again when receipts change

## Impact

Changes the model, the sorting and the transaction view. Adds no packages, containers or internet connections.
