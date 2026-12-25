# Spec Delta

## MODIFIED Requirements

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
