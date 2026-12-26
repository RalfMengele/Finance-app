# transaction-list Specification

## Purpose

Lets the user see, find and check the transactions that were imported, before buckets and budgets are built on top of them.

## Requirements

### Requirement: Browse transactions
The system SHALL list stored transactions newest first, showing date, name, description, label and total, and SHALL stay usable with 10,000 transactions.

#### Scenario: Transaction has no name
- **WHEN** a transaction, such as a card refund, has no name
- **THEN** its description is shown in place of the name, or its type if it has no description either

#### Scenario: Large history
- **WHEN** 10,000 transactions are stored
- **THEN** the list, a search or a filter shows its first results within one second on the user's PC

### Requirement: Filter and search
The system SHALL let the user narrow the list by date range, label and text in the name or description, in any combination. The list SHALL open with the current calendar year selected.

#### Scenario: Common periods
- **WHEN** the user selects "This month", "Last month", "This year", "Last year" or "All"
- **THEN** the date range changes to that period

#### Scenario: Combined filters
- **WHEN** the user selects March, the label Spending and searches for "market"
- **THEN** only March transactions labelled Spending with "market" in the name or description are shown, regardless of upper or lower case

#### Scenario: Nothing matches
- **WHEN** no transaction matches the filters
- **THEN** the app says so and offers to clear them

### Requirement: Show totals
The system SHALL show total spending, total refunds, and spending after refunds for all transactions that match the filters, not only those visible on screen. Transactions in the bucket Not spending SHALL NOT count.

#### Scenario: Purchase and refund
- **WHEN** the matching transactions are a card payment of 80.00 €, a card refund of 30.00 € and a share purchase of 500.00 €
- **THEN** spending is 80,00 €, refunds are 30,00 € and spending after refunds is 50,00 €

#### Scenario: Not spending
- **WHEN** the matching transactions are a card payment of 80.00 € and a transfer of 500.00 € in Not spending
- **THEN** spending is 80,00 €

### Requirement: Show transaction details
The system SHALL show all original values of a transaction from the export when the user opens it.

#### Scenario: Open a foreign card payment
- **WHEN** the user opens a card payment made in another currency
- **THEN** the original amount, currency, exchange rate, fee and merchant category code are shown

### Requirement: German number and date format
The system SHALL display its text in English, euro amounts as `1.234,56 €` and dates as `31.12.2026`. The original values in the transaction details SHALL stay exactly as they are in the export.

#### Scenario: Large payment
- **WHEN** a payment of 1234.56 euros on 31 December 2026 is listed
- **THEN** it appears as `-1.234,56 €` with the date `31.12.2026`

### Requirement: Show buckets in the list
The system SHALL show each transaction's bucket in the list, and whether the user chose it, the model assigned it with which confidence, or the model is not sure.

#### Scenario: Three kinds of assignment
- **WHEN** the list has a transaction chosen by the user, one assigned by the model and one the model is unsure about
- **THEN** the three can be told apart without relying on color

### Requirement: Filter by bucket
The system SHALL let the user filter the list by one bucket or by Not sure, combined with all other filters. A link from another page to a bucket or to Not sure SHALL show the transactions of all years.

#### Scenario: Holidays this year
- **WHEN** the user selects "This year" and the bucket Holidays
- **THEN** only this year's transactions in Holidays are shown, and the totals cover only these

#### Scenario: Open a bucket from another page
- **WHEN** the user follows the link to Holidays on the buckets page, or the link to Not sure after an import
- **THEN** the list shows these transactions from all years
