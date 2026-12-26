# bucket-suggestions Specification

## Purpose

Sorts transactions into buckets automatically, shows how sure the model is, and improves with every correction the user makes.

## Requirements

### Requirement: Suggest three buckets
The system SHALL give every Spending and Refund transaction its three most likely buckets, most likely first, each with a confidence from 0 to 100%.

#### Scenario: View suggestions
- **WHEN** the user opens a transaction with a bucket
- **THEN** three different buckets are shown in order of confidence, and any of them can be chosen with one click

#### Scenario: Fewer than three buckets known to the model
- **WHEN** the model knows only two buckets
- **THEN** two suggestions are shown

### Requirement: Assign the most likely bucket
The system SHALL assign the first suggestion when its confidence is at least 50%, and General expenses otherwise. The confidence SHALL be rounded to a whole percentage first, so that the number shown always matches the decision.

#### Scenario: Confident suggestion
- **WHEN** a supermarket payment is imported and Groceries has a confidence of 80%
- **THEN** it is assigned to Groceries

#### Scenario: Unsure
- **WHEN** the first suggestion has a confidence below 50%
- **THEN** the transaction is assigned to General expenses and marked Not sure
- **AND** its three suggestions are still shown

#### Scenario: Just below the limit
- **WHEN** the first suggestion has a confidence of 49.6%
- **THEN** it is assigned, and its confidence is shown as 50%

### Requirement: Useful before the first correction
The system SHALL suggest buckets from merchant category codes and common German shop names and words when the user has not chosen any bucket yet.

#### Scenario: First import
- **WHEN** the user imports a card payment with the category code for restaurants and has never corrected anything
- **THEN** it is assigned to Eating out

#### Scenario: Payment without a category code
- **WHEN** a direct debit has the description "Miete" and no category code
- **THEN** its first suggestion is Housing

### Requirement: Learn from the user's choices
The system SHALL learn from every bucket the user chooses and sort all undecided transactions again before it confirms the choice.

#### Scenario: Same shop
- **WHEN** the user chooses Leisure for a payment to a shop
- **THEN** Leisure is the first suggestion for the undecided payments to that shop, and for the next imported one

#### Scenario: Similar shop name
- **WHEN** the user has chosen Pets for several payments to "Tierwelt Nord" and a payment to "Tierwelt Süd" is imported
- **THEN** Pets is its first suggestion

#### Scenario: One shop, different buckets
- **WHEN** the user has chosen different buckets equally often for payments to the same shop
- **THEN** those buckets are among the suggestions for the next payment, and none of them has a confidence above 70%

#### Scenario: Feedback after a choice
- **WHEN** a choice makes the model move other transactions
- **THEN** the app says how many moved

### Requirement: Never guess Not spending
The system SHALL assign Not spending automatically only when the user has chosen it before for a transaction with the same name.

#### Scenario: Known own account
- **WHEN** the user has marked a transfer to "Own Savings" as Not spending and another transfer to it is imported
- **THEN** the new transfer is assigned to Not spending

#### Scenario: Similar recipient
- **WHEN** Not spending is the first suggestion for a transfer to a recipient the user has never marked
- **THEN** the transfer is assigned to General expenses and marked Not sure

### Requirement: Report sorting after an import
The system SHALL show after an import how many of the added transactions were sorted into a bucket and how many are Not sure, with a way to list those.

#### Scenario: Import with unsure transactions
- **WHEN** an import adds 40 transactions that need a bucket and the model is unsure about 6
- **THEN** the result shows 34 sorted and 6 not sure
- **AND** a link opens the list of Not sure transactions

### Requirement: Accept receipt details
The model SHALL use receipt text, such as item names, for a suggestion when it is available, and SHALL work without it.

#### Scenario: Receipt changes the suggestion
- **WHEN** the user has chosen Pets for payments with receipts for dog food, and a payment to an online shop has a receipt for dog food
- **THEN** Pets has a higher confidence than for the same payment without a receipt

### Requirement: Learning stays on the PC and stays fast
The system SHALL train and run the model without an internet connection, and SHALL confirm a choice within three seconds with 10,000 stored transactions.

#### Scenario: Choice with a large history
- **WHEN** 10,000 transactions are stored and the user chooses a bucket
- **THEN** the choice and the re-sorted list appear within three seconds
