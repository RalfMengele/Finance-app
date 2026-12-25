# Spec Delta

## Purpose

Turns emails into receipts and links them to the right payments, so that the user and later features can see what was bought.

## ADDED Requirements

### Requirement: Store emails as receipts
The system SHALL store each fetched email once as a receipt with its received date, sender, subject, text and attached PDF files of up to 10 MB each. It SHALL also store the items, total and currency where it finds them.

#### Scenario: Order confirmation with two items
- **WHEN** an email lists "Running shoes 79,99 €", "Socks 9,99 €" and a total of 89,98 €
- **THEN** the receipt has both items with their prices and a total of 89.98 EUR

#### Scenario: Shipping and totals are not items
- **WHEN** an email lists one item, "Versand 4,95 €", "MwSt. 3,19 €" and "Gesamtsumme 24,94 €"
- **THEN** the receipt has exactly one item

#### Scenario: Invoice as a PDF
- **WHEN** the email text has no amount and its PDF invoice lists an item and a total
- **THEN** the receipt has the item and the total from the PDF
- **AND** the PDF is stored

#### Scenario: No items found
- **WHEN** an email says only that an order was received
- **THEN** the receipt is stored with its text and an empty item list

#### Scenario: Same email again
- **WHEN** an email that is already stored arrives again
- **THEN** no second receipt is created

#### Scenario: Unreadable email
- **WHEN** one of 5 fetched emails cannot be read
- **THEN** the other 4 are stored
- **AND** the Receipts page lists the unreadable one with its sender and subject, if known

### Requirement: Link clear matches
The system SHALL link a receipt to a Spending or Refund transaction automatically when all of these are true for exactly one transaction:
- the transaction's exact amount without its sign, or its original foreign amount, appears in the receipt
- the shop fits the sender or subject
- the email arrived between 30 days before and 3 days after the transaction

If this is true for several transactions, the system SHALL link the one closest in date, unless two are equally close.

#### Scenario: Clear match
- **WHEN** an email from "Laufladen" of 2 March contains 89,98 € and there is a payment of 89.98 € to "LAUFLADEN BERLIN" on 4 March
- **THEN** the receipt is linked to that payment

#### Scenario: Foreign currency
- **WHEN** a payment of 53.06 € has the original amount 57.50 USD, and an email from the same shop contains "$57.50"
- **THEN** the receipt is linked to that payment

#### Scenario: Several emails for one order
- **WHEN** the order confirmation and the invoice for one payment both match it
- **THEN** both receipts are linked to that payment

#### Scenario: Monthly bill
- **WHEN** a provider sends an invoice of 44,95 € on the 3rd of each month and 44.95 € is paid on the 6th of each month
- **THEN** each invoice is linked to the payment of its own month

#### Scenario: Refund email
- **WHEN** an email from a shop says "Erstattung 30,00 €" and a refund of 30.00 € from that shop follows two days later
- **THEN** the receipt is linked to the refund

#### Scenario: Payment imported later
- **WHEN** a receipt has no matching payment and a later import adds that payment
- **THEN** the receipt is linked to it

### Requirement: Ask about unclear matches
The system SHALL list a receipt under "Please check" with the possible transactions when the amount and date fit but the shop does not, or when two matching transactions are equally close in date. These SHALL NOT count as linked until the user decides.

#### Scenario: Shop does not fit
- **WHEN** an email from "Studio Nord" contains 45,00 € and the only payment of 45.00 € in that period went to "SumUp *Meier"
- **THEN** the receipt is listed under "Please check" with that payment and is not linked

#### Scenario: Two equal payments
- **WHEN** two payments of 20.00 € to the same shop on the same day fit one receipt
- **THEN** the receipt is listed under "Please check" with both payments

#### Scenario: No fitting payment
- **WHEN** no transaction has the amount of a receipt
- **THEN** the receipt is listed under "Without payment"

### Requirement: The user decides on links
The system SHALL let the user confirm, remove and add links, including linking one receipt to several transactions. The system SHALL NOT change a link the user made, or restore one the user removed.

#### Scenario: Confirm a suggestion
- **WHEN** the user picks one of two payments listed under "Please check"
- **THEN** the receipt is linked to it and leaves the list

#### Scenario: Remove a wrong link
- **WHEN** the user removes an automatic link and new emails are fetched later
- **THEN** that receipt is not linked to that transaction again

#### Scenario: Split delivery
- **WHEN** the user links one receipt to two payments
- **THEN** both payments show the receipt

### Requirement: Show receipts
The app SHALL have a Receipts page with the lists "Please check", "Linked" and "Without payment", and SHALL show linked receipts with their items in the transaction details. The transaction list SHALL mark transactions that have a receipt.

#### Scenario: Open a transaction with a receipt
- **WHEN** the user opens a payment with a linked receipt that has a PDF
- **THEN** the sender, date, subject and items are shown and the PDF can be downloaded

#### Scenario: Result of a fetch
- **WHEN** a fetch adds 12 receipts, of which 9 are linked, 2 are unclear and 1 has no payment
- **THEN** the Receipts page shows these four numbers for the last fetch

#### Scenario: Email with a picture and a script
- **WHEN** the user opens a receipt whose email contains a remote picture and a script
- **THEN** only its text is shown, no picture is loaded and no script runs

### Requirement: Delete a receipt
The system SHALL let the user delete a receipt with its files after confirming, and SHALL NOT store the same email again.

#### Scenario: Delete a private email
- **WHEN** the user deletes a receipt and the email still has the label in Gmail
- **THEN** the receipt, its text and its files are gone from the app
- **AND** later fetches do not bring it back
