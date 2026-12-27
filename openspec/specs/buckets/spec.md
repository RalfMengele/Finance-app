# buckets Specification

## Purpose

Lets the user organize spending into buckets that fit their life, and decide which bucket each transaction belongs to.

## Requirements

### Requirement: Default buckets
The system SHALL start with these buckets: Groceries, Eating out, Housing, Utilities and internet, Transport, Health and care, Insurance, Shopping, Leisure, Subscriptions, Holidays, Gifts, General expenses and Not spending.

#### Scenario: First start with buckets
- **WHEN** the user opens the buckets page for the first time
- **THEN** all default buckets are listed with the number of transactions in each

### Requirement: Add and rename buckets
The system SHALL let the user add buckets and rename them. A name SHALL have 1 to 40 characters and be unique, ignoring upper and lower case.

#### Scenario: Add a bucket
- **WHEN** the user adds the bucket "Pets"
- **THEN** it can be chosen for transactions and used as a filter

#### Scenario: Name already exists
- **WHEN** the user adds or renames a bucket to "groceries" while "Groceries" exists
- **THEN** nothing changes and the app says that the name is already used

#### Scenario: Rename a bucket
- **WHEN** the user renames "Leisure" to "Hobbies"
- **THEN** its transactions and everything the model learned about it stay with it

### Requirement: Delete buckets
The system SHALL let the user delete a bucket after confirming, and SHALL sort its transactions again. General expenses and Not spending SHALL NOT be deletable or renamable.

#### Scenario: Delete a bucket with transactions
- **WHEN** the user deletes a bucket that has 12 transactions, 3 of them chosen by the user
- **THEN** the app first says how many transactions are affected and how many choices are lost
- **AND** after confirmation the bucket is gone and all 12 transactions have another bucket

### Requirement: Every spending transaction has one bucket
The system SHALL assign exactly one bucket to each transaction labelled Spending or Refund, and none to other transactions.

#### Scenario: Transactions stored before this feature
- **WHEN** the updated app starts with transactions that have no bucket
- **THEN** each Spending and Refund transaction gets a bucket without another import

### Requirement: Choose a bucket
The system SHALL let the user choose any bucket for a Spending or Refund transaction, including confirming the suggested one. The model SHALL NOT change a bucket chosen by the user.

#### Scenario: Correct a bucket
- **WHEN** the user changes a transaction from Shopping to Gifts
- **THEN** it stays in Gifts whatever the model learns later
- **AND** the list shows that the user chose it

#### Scenario: Return to the suggestion
- **WHEN** the user removes their own choice from a transaction
- **THEN** the model decides on its bucket again and no longer learns from that choice

### Requirement: Choose for a whole shop
The system SHALL let the user apply a choice to all other transactions with the same name that the user has not decided on, and SHALL show how many there are. Names SHALL count as the same regardless of upper or lower case and extra spaces. Transactions without a name SHALL NOT be treated as one shop.

#### Scenario: Several payments to one shop
- **WHEN** a shop has 8 other transactions, 2 of them chosen by the user before, and the user applies a bucket to the whole shop
- **THEN** the opened transaction and the 6 undecided ones get that bucket as the user's choice
- **AND** the 2 earlier choices stay unchanged

#### Scenario: Shop name written differently
- **WHEN** the user applies a bucket to the whole shop "Allerlei", and there are payments to "ALLERLEI " and "Allerlei Nord"
- **THEN** the payment to "ALLERLEI " gets that bucket too, and the one to "Allerlei Nord" does not

#### Scenario: Payments without a name
- **WHEN** the user applies a bucket to a transaction without a name
- **THEN** no other transaction gets that bucket as the user's choice

### Requirement: Mark as not spending
The system SHALL leave transactions in Not spending out of the spending and refund totals.

#### Scenario: Transfer to an own account
- **WHEN** the user marks a transfer of 500.00 € as Not spending
- **THEN** total spending falls by 500.00 €
