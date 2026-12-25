# Spec Delta

## MODIFIED Requirements

### Requirement: Accept receipt details
The model SHALL use the item names of the receipts linked to a transaction, and SHALL work without them. A receipt that is not linked, or that has no item names, SHALL NOT affect a suggestion.

#### Scenario: Receipt changes the suggestion
- **WHEN** the user has chosen Pets for payments with receipts for dog food, and a payment to an online shop has a receipt for dog food
- **THEN** Pets has a higher confidence than for the same payment without a receipt

#### Scenario: Receipt not linked
- **WHEN** a receipt for dog food is waiting for the user to check its match with a payment
- **THEN** the payment has the same suggestions and confidences as without the receipt

#### Scenario: Receipt without item names
- **WHEN** the only receipt linked to a payment has no item names
- **THEN** the payment has the same suggestions and confidences as without the receipt

### Requirement: Useful before the first correction
The system SHALL suggest buckets from merchant category codes, common German shop names and words, and the same words in item names when the user has not chosen any bucket yet.

#### Scenario: First import
- **WHEN** the user imports a card payment with the category code for restaurants and has never corrected anything
- **THEN** it is assigned to Eating out

#### Scenario: Payment without a category code
- **WHEN** a direct debit has the description "Miete" and no category code
- **THEN** its first suggestion is Housing

#### Scenario: Known word in an item name
- **WHEN** a payment to "Marktplatz Online" with the category code for book shops has a receipt for "Lebensmittel Paket", and the user has never corrected anything
- **THEN** it is assigned to Groceries

### Requirement: Learn from the user's choices
The system SHALL learn from every bucket the user chooses and sort all undecided transactions again before it confirms the choice. A choice for a payment with a receipt SHALL teach the model both the item and the shop.

#### Scenario: Same shop
- **WHEN** the user chooses Leisure for a payment to a shop
- **THEN** Leisure is the first suggestion for the undecided payments to that shop that have no receipt, and for the next imported one

#### Scenario: Similar shop name
- **WHEN** the user has chosen Pets for several payments to "Tierwelt Nord" and a payment to "Tierwelt Süd" is imported
- **THEN** Pets is its first suggestion

#### Scenario: One shop, different buckets
- **WHEN** the user has chosen different buckets equally often for payments to the same shop, and the next payment to it has no receipt
- **THEN** those buckets are among its suggestions, and none of them has a confidence above 70%

#### Scenario: Similar item in another shop
- **WHEN** the user has chosen Pets for three payments to "Marktplatz Online" with receipts for different kinds of "Hundefutter", and a payment to "Versand Süd" has a receipt for "Hundefutter Ente"
- **THEN** Pets is its first suggestion

#### Scenario: Receipt arrives after the choice
- **WHEN** the user has chosen Pets for a payment without a receipt, and a receipt for "Hundefutter" is linked to it later
- **THEN** the payment stays in Pets
- **AND** Pets has a higher confidence than before for another undecided payment with a receipt for "Hundefutter"

#### Scenario: Feedback after a choice
- **WHEN** a choice makes the model move other transactions
- **THEN** the app says how many moved

### Requirement: Learning stays on the PC and stays fast
The system SHALL train and run the model without an internet connection, and SHALL confirm a choice within three seconds with 10,000 stored transactions, also when many of them have receipts.

#### Scenario: Choice with a large history
- **WHEN** 10,000 transactions are stored and the user chooses a bucket
- **THEN** the choice and the re-sorted list appear within three seconds

#### Scenario: Large history with receipts
- **WHEN** 10,000 transactions are stored, 3,000 of them with a receipt and 1,000 of them chosen by the user, and the user chooses a bucket
- **THEN** the choice and the re-sorted list appear within three seconds

## ADDED Requirements

### Requirement: The item counts more than the shop
For a transaction with item names, the system SHALL give the items more weight than the shop name and its category code. The shop SHALL still count, so that a shop that always gets the same bucket keeps it for unfamiliar items.

#### Scenario: Different item from the same marketplace
- **WHEN** the user has chosen Pets once, for a payment to "Marktplatz Online" with a receipt for "Hundefutter", and another payment to it has a receipt for "Kaffeebohnen"
- **THEN** Pets has a confidence below 50% for the coffee payment

#### Scenario: One marketplace, different items
- **WHEN** the user has chosen Pets for "Hundefutter" and Groceries for "Kaffeebohnen" at "Marktplatz Online", and a payment to it has a receipt for "Kaffeebohnen Espresso"
- **THEN** it is assigned to Groceries

#### Scenario: Unfamiliar item in a specialist shop
- **WHEN** the user has chosen Pets for four payments to "Tierwelt Nord" with receipts for four different items, and a payment to it has a receipt for an item the model has never seen
- **THEN** it is assigned to Pets

### Requirement: One bucket for a mixed order
The system SHALL suggest the bucket of an order with several items by its most expensive item. If none of the linked receipts shows a price for each of its items, the system SHALL use all item names.

#### Scenario: Mixed order with prices
- **WHEN** a payment has a receipt with "Hundefutter" for 45.00 € and "Druckerpapier" for 6.00 €
- **THEN** it has the same suggestions and confidences as with a receipt for "Hundefutter" alone

#### Scenario: Price missing
- **WHEN** a payment has one receipt, with "Hundefutter" for 45.00 € and "Druckerpapier" without a price
- **THEN** both item names are used for the suggestion

#### Scenario: Confirmation with prices and shipping mail without
- **WHEN** a payment has an order confirmation with "Hundefutter" for 45.00 € and "Druckerpapier" for 6.00 €, and a shipping mail that lists the same items without prices
- **THEN** only "Hundefutter" is used for the suggestion

### Requirement: Sort again when receipts change
The system SHALL sort all undecided transactions again when receipts are linked to transactions or removed from them. It SHALL NOT change a bucket the user chose, and the import SHALL NOT wait for receipts.

#### Scenario: Receipt arrives after the import
- **WHEN** a payment was imported and marked Not sure, and a receipt is linked later that makes the model 80% sure of Groceries
- **THEN** the payment is assigned to Groceries and no longer marked Not sure, without another import or choice

#### Scenario: Late receipt for a chosen bucket
- **WHEN** the user has chosen Gifts for a payment, and a receipt for "Hundefutter" is linked to it later
- **THEN** the payment stays in Gifts

#### Scenario: Wrong receipt removed
- **WHEN** the user removes the only receipt from an undecided payment
- **THEN** its suggestions and confidences are the same as before the receipt was linked

#### Scenario: Gmail not available
- **WHEN** the user imports an export and no receipt can be fetched
- **THEN** the import finishes, and every Spending and Refund transaction has a bucket

### Requirement: Show what a suggestion is based on
The system SHALL show, for a transaction with item names, which items were used for its suggestions.

#### Scenario: View the item behind a suggestion
- **WHEN** the user opens a payment that was sorted by "Hundefutter", the most expensive of its three items
- **THEN** the suggestions say that they are based on "Hundefutter"

#### Scenario: No receipt
- **WHEN** the user opens a payment without a receipt
- **THEN** the suggestions mention no item

### Requirement: Receipts improve the sorting
The system SHALL sort marketplace orders with receipts better than without, and SHALL sort payments without a receipt as well as before this feature. Both SHALL be measured with invented data.

#### Scenario: Marketplace orders with and without receipts
- **WHEN** the user has chosen the right bucket for 15 invented orders from one marketplace, and 15 new orders for similar items with different wording are sorted
- **THEN** at least 9 of the new orders are assigned to the right bucket with receipts, and more than without receipts
- **AND** at most 1 is assigned to a wrong bucket other than General expenses

#### Scenario: Payments without receipts
- **WHEN** an invented household year without receipts is sorted, and the user corrects each wrong or unsure shop once a month
- **THEN** in the sixth month more than 95% of the payments are assigned with a confidence of at least 50%, and more than 97% of these are right
