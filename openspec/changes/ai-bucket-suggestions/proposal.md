# Proposal

## Why

The learning model leaves a transaction in General expenses when it is less than 50% sure. The local AI knows many shops and words that the learning model has never seen, so it can sort part of these and notice when a bucket is missing.

## What Changes

- Let the AI look at the transactions marked Not sure, in the background after an import.
- If a bucket fits, the transaction moves there, marked "AI guess" with a short reason.
- If no bucket fits, the app proposes a new one, for example "Pets". It is created only when Ralf accepts it.
- If the AI cannot tell, the transaction stays Not sure in General expenses.

**Out of scope:** setting up the AI (change `local-ai`), the tax review, changing buckets the learning model is sure about, and splitting a payment across buckets.

## Assumptions to confirm

1. **A fitting AI guess moves the transaction,** and is not only shown as a suggestion. It is marked, and Ralf can change it.
2. **The learning model wins once it is sure.** If Ralf's later choices make it at least 50% sure, its bucket replaces the AI guess.
3. **AI guesses do not teach the learning model.** Only Ralf's choices do.
4. **Accepting a proposed bucket counts as Ralf's choice** for the transactions listed in the proposal. Ralf can untick some of them first.

## Capabilities

### New Capabilities
- `ai-bucket-suggestions`: what the AI may do with transactions the learning model is not sure about

### Modified Capabilities
- `bucket-suggestions`: an unsure transaction can leave General expenses through an AI guess

## Impact

- **Needs `local-ai` first.**
- `gmail-receipts` is not needed. Once it is built, the AI also gets the items of linked receipts.
- Changes the sorting, the transaction list and the buckets page. Adds no packages, containers or internet connections.
