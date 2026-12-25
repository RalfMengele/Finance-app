# Design

## Context

The app's containers have no route to the internet, and the spec `local-hosting` requires that. The export has the shop name, date, total and, for foreign payments, the original amount and currency. Emails from shops have no common format.

## Goals / Non-Goals

**Goals:**
- The app stays offline and never holds the Gmail access key.
- An import is never slower or less reliable because of Gmail.
- A wrong match is rarer than a missed one, because other features rely on matches.

**Non-Goals:**
- Reading every shop's format perfectly.
- Changing buckets or tax flags.

## Decisions

### A Windows program instead of a fourth container
A container with internet access would start with the app, but it could store the key only unencrypted in a Docker volume. A program that runs as Ralf's Windows user can encrypt the key with Windows data protection (DPAPI), which ties it to that user. It also leaves the rule "no container goes online" without exceptions.

The helper uses Node.js, which is already installed, and no additional packages, so there is little code to trust with mailbox access. A shortcut in the Windows startup folder starts it.

### A shared folder instead of a network connection
The backend writes `request.json` with an id and a time. The helper looks for it every two seconds, because file change events are unreliable between Windows and Docker. It writes each email as `<gmail id>.eml` under a temporary name and then renames it, so the backend never reads half a file. It reports progress and errors in `status.json`.

The backend deletes an email file after storing it, so emails do not remain in two places.

### Google access
- Gmail API with the `gmail.readonly` scope, sign-in in the browser with a local return address and PKCE.
- The Google project belongs to Ralf and uses the audience "Personal use". In "Testing", Google ends the access after seven days.
- The helper lists all message ids with the label each time and fetches those it does not know. This also finds old emails that were labelled later.
- App passwords were rejected: Google advises against them, and they give more than read access.

### Look for the known amount instead of guessing the total
Finding "the total" in any email is error-prone. The app already knows the amounts of the payments, so matching checks whether a payment's exact amount appears in the email or its PDF text, in German or English notation. The total shown for a receipt is only a display value.

The shop fits when a distinctive word of the payment's name appears in the sender's name, the sender's domain or the subject. A short alias list covers names such as `AMZN` for Amazon, and the part after `PAYPAL *`.

### Items
Some shops add machine-readable order data (schema.org) to their emails; this is used first. Otherwise, lines with a price that are not totals, shipping, discounts or taxes are taken as items. If nothing is found, the item list stays empty and the text is still stored.

### Data model
- `receipts`: Gmail id (unique), received date, sender name and address, subject, total, currency, items (name and optional price), text.
- `receipt_files`: PDF files of a receipt.
- `receipt_links`: receipt, transaction, and state: `auto`, `user`, `candidate` or `rejected`.

After each batch of matching, and after each change by the user, the backend raises one event, "receipt links changed", with the affected transactions. Later changes use it.

## Risks / Trade-offs

- [Emails are written by strangers and may contain harmful code] → The app shows text only, never the email's HTML or images, and offers PDF files only as a download.
- [The key could be stolen by a program running as Ralf's Windows user] → It allows reading only, and Ralf can revoke it at any time in the Google account.
- [Google changes its rules for personal projects] → Import works without Gmail; stored receipts stay.
- [Some shops leave items or amounts out of emails] → Those receipts stay unmatched or without items. Before building the matching rules, count how many of Ralf's labelled emails contain an amount, without printing their content.
