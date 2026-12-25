# Proposal

## Why

The bank export says who was paid, but not what was bought. Order confirmations and invoices in Ralf's Gmail often do. Bucket suggestions, tax deductions and refund matching all need this information, so it is fetched once, as part of the CSV upload.

## What Changes

- Add a small helper program on the PC, separate from the app. It is the only part that goes online, and it can only read from Gmail.
- Importing a CSV starts the helper. It fetches new emails that carry the Gmail label `Finance`.
- Store each email as a receipt with its items, amounts, text and PDF invoices.
- Match receipts to payments. Clear matches are linked; unclear ones wait on a "Please check" list.
- Add a Receipts page, and show linked receipts in the transaction details.

**Out of scope:** using receipts for bucket suggestions (change `receipts-in-suggestions`) or tax deductions (change `tax-deductions`), splitting a payment across buckets, reading photos or scanned invoices, other email providers, and sending or changing emails.

## Assumptions to confirm

1. **Ralf labels receipts in Gmail.** A Gmail filter does this automatically. The helper has read-only access, so it cannot create the label or the filter; the README explains both.
2. **The access key can read the whole mailbox,** because Google has no permission for a single label. The helper fetches only labelled emails. The key is stored encrypted for Ralf's Windows user and never reaches the app.
3. **The helper starts when Ralf signs in to Windows** and waits in the background. It contacts Google only after an import or a click on "Fetch now".
4. **An email matches a payment** when it contains the exact amount, the shop fits, and it arrived between 30 days before and 3 days after the payment.
5. **One receipt is linked automatically to one payment only.** For split deliveries, Ralf links it to the others by hand.
6. **Stored receipts stay in the app** when the email is deleted in Gmail or Gmail is disconnected.

## Capabilities

### New Capabilities
- `gmail-connection`: connecting to Gmail, and fetching labelled emails
- `receipts`: reading, storing, matching and showing receipts

### Modified Capabilities
- `local-hosting`: makes clear that only the separate helper may go online

## Impact

- New `gmail-helper` folder with a Node.js program that has no additional packages, and commands to connect, disconnect and start it.
- The backend gets a shared folder, `private/gmail`, and tables for receipts and their links. Git ignores the folder.
- `CLAUDE.md`: the rule "Local only" gets the exception "The Gmail helper is a separate program and may contact Google only."
- Ralf has to create a Google project once and sign in.
