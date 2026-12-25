# Spec Delta

## ADDED Requirements

### Requirement: Show buckets in the list
The system SHALL show each transaction's bucket in the list, and whether the user chose it, the model assigned it with which confidence, or the model is not sure.

#### Scenario: Three kinds of assignment
- **WHEN** the list has a transaction chosen by the user, one assigned by the model and one the model is unsure about
- **THEN** the three can be told apart without relying on color

### Requirement: Filter by bucket
The system SHALL let the user filter the list by one bucket or by Not sure, combined with all other filters.

#### Scenario: Holidays this year
- **WHEN** the user selects "This year" and the bucket Holidays
- **THEN** only this year's transactions in Holidays are shown, and the totals cover only these

## MODIFIED Requirements

### Requirement: Show totals
The system SHALL show total spending, total refunds, and spending after refunds for all transactions that match the filters, not only those visible on screen. Transactions in the bucket Not spending SHALL NOT count.

#### Scenario: Purchase and refund
- **WHEN** the matching transactions are a card payment of 80.00 €, a card refund of 30.00 € and a share purchase of 500.00 €
- **THEN** spending is 80,00 €, refunds are 30,00 € and spending after refunds is 50,00 €

#### Scenario: Not spending
- **WHEN** the matching transactions are a card payment of 80.00 € and a transfer of 500.00 € in Not spending
- **THEN** spending is 80,00 €
