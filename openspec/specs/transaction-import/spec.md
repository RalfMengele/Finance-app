# transaction-import Specification

## Purpose

Brings Trade Republic transaction exports into the app completely, without duplicates, and with a clear label for what each transaction is.

## Requirements

### Requirement: Upload a Trade Republic export
The system SHALL let the user upload one Trade Republic transaction export at a time, as a UTF-8, comma-separated CSV file of up to 20 MB.

#### Scenario: Valid export
- **WHEN** the user uploads a valid export
- **THEN** its transactions are stored and appear in the transaction list

#### Scenario: Columns in a different order
- **WHEN** an export has all required columns in a different order, or has additional columns
- **THEN** the import succeeds

### Requirement: Reject unsuitable files
The system SHALL reject a file it cannot recognize as a Trade Republic export, store nothing from it, and explain the reason. The required columns are `date`, `category`, `type`, `amount`, `currency` and `transaction_id`.

#### Scenario: Required column is missing
- **WHEN** the uploaded file lacks a required column
- **THEN** nothing is stored
- **AND** the message names the missing column

#### Scenario: File was saved again by Excel
- **WHEN** the uploaded file uses semicolons instead of commas
- **THEN** nothing is stored
- **AND** the message suggests using the original file from Trade Republic

#### Scenario: File has no transactions
- **WHEN** the uploaded file has a header and no rows
- **THEN** the message says that the file contains no transactions

### Requirement: Keep exact values
The system SHALL store amounts, fees and taxes exactly as given, and SHALL keep every original column value of an imported row.

#### Scenario: Foreign card payment
- **WHEN** a row has an amount of `-53.060000`, a fee of `-1.00` and an original amount in another currency
- **THEN** all values are stored without rounding
- **AND** the transaction's total is -54.06 €

### Requirement: Calculate the transaction total
The system SHALL calculate a transaction's total as amount plus fee plus tax, treating an empty value as zero. A negative total is money out.

#### Scenario: Interest with tax withheld
- **WHEN** a row has an amount of `2.41` and a tax of `-0.47`
- **THEN** the transaction's total is 1.94 €

### Requirement: Avoid duplicates
The system SHALL use `transaction_id` to recognize transactions it already has, and SHALL store each one only once.

#### Scenario: Overlapping exports
- **WHEN** the user imports January to March and then January to April
- **THEN** only transactions not yet stored are added
- **AND** the result counts the others as already imported

#### Scenario: Known transaction has changed
- **WHEN** a row has the id of a stored transaction but different values
- **THEN** the stored transaction stays unchanged
- **AND** the result lists the row as a conflict, with the values that differ

### Requirement: Report rows that cannot be imported
The system SHALL import the valid rows of a recognized export and list every other row with its line number and reason. A row is invalid when its date or transaction id is missing, a `CASH` row has no amount, a date or number is unreadable, or its currency is given and is not EUR.

#### Scenario: One unreadable amount
- **WHEN** one row of an export has the amount `abc` and the others are valid
- **THEN** the valid rows are stored
- **AND** the result lists the invalid row with its line number and reason

#### Scenario: Securities movement without money
- **WHEN** a row outside the `CASH` category has an empty amount and is otherwise valid
- **THEN** it is stored with a total of 0.00 €

### Requirement: Label each transaction
The system SHALL give every imported transaction exactly one label: Spending, Refund, Money in, Investing or Needs review.

#### Scenario: Card payment
- **WHEN** a `CASH` row has a type starting with `CARD_TRANSACTION` and a negative amount
- **THEN** it is labelled Spending

#### Scenario: Card payment of zero
- **WHEN** a `CASH` row has a type starting with `CARD_TRANSACTION` and an amount of zero
- **THEN** it is labelled Spending

#### Scenario: Card fee
- **WHEN** a `CASH` row has the type `CARD_ORDERING_FEE`
- **THEN** it is labelled Spending

#### Scenario: Card refund
- **WHEN** a `CASH` row has a type starting with `CARD_TRANSACTION` and a positive amount
- **THEN** it is labelled Refund

#### Scenario: Transfer or direct debit
- **WHEN** a `CASH` row has a type starting with `TRANSFER_`
- **THEN** it is labelled Spending if the amount is negative and Money in if it is positive, whatever direction the type name suggests

#### Scenario: Deposit or interest on cash
- **WHEN** a `CASH` row has the type `CUSTOMER_INPAYMENT`, or the type `INTEREST_PAYMENT` with no asset class
- **THEN** it is labelled Money in

#### Scenario: Investment activity
- **WHEN** a row's category is `TRADING`, `DELIVERY` or `CORPORATE_ACTION`, or it is a `CASH` row for a dividend, distribution, bond interest, bond maturity, liquidation, private market purchase, saveback or tax optimization
- **THEN** it is labelled Investing

### Requirement: Surface unknown transaction types
The system SHALL import a valid row whose category and type it does not recognize, label it Needs review, and leave it out of the spending total.

#### Scenario: New type from Trade Republic
- **WHEN** a valid row has a type the system does not know
- **THEN** it is stored and labelled Needs review
- **AND** the import result names the unknown type and how many rows have it

### Requirement: Show the import result
The system SHALL show after each import how many rows were added, already imported, in conflict and not imported, and these counts SHALL add up to the number of rows in the file.

#### Scenario: Mixed file
- **WHEN** a file has 100 rows, of which 60 are new, 37 are known, 1 is in conflict and 2 are invalid
- **THEN** the result shows these four counts and lists the conflict and both invalid rows

### Requirement: No partial import after a failure
The system SHALL store nothing from a file if the import is interrupted by a system failure.

#### Scenario: Database stops during an import
- **WHEN** the database becomes unavailable while a file is being imported
- **THEN** no row from that file is stored
- **AND** the user is told that the import failed and can be repeated
