# Spec Delta

## ADDED Requirements

### Requirement: Confirm several transactions
The system SHALL let the user confirm all selected transactions in one step. Each one SHALL keep its current bucket as the user's choice. Transactions marked Not sure SHALL NOT be confirmed this way.

#### Scenario: Confirm a selection
- **WHEN** the user selects 3 transactions that the app put into Groceries and 2 that it put into Transport, and confirms them
- **THEN** all 5 are shown as Confirmed in the same buckets as before
- **AND** the app says that 5 transactions were confirmed

#### Scenario: Confirmed buckets stay
- **WHEN** the user has confirmed a payment to "Kaufhaus" in Shopping and later chooses Gifts for another payment to "Kaufhaus"
- **THEN** the confirmed payment stays in Shopping

#### Scenario: Selection with Not sure
- **WHEN** the user confirms a selection of 4 sorted transactions and 2 marked Not sure
- **THEN** the 4 are confirmed and the 2 stay Not sure
- **AND** the app says that 2 need a bucket first, and only these 2 are still selected

#### Scenario: Already confirmed
- **WHEN** the user confirms a selection of 2 sorted transactions and 1 that is already confirmed
- **THEN** all 3 are Confirmed, and the app says that 2 transactions were confirmed

#### Scenario: Bucket changed in the meantime
- **WHEN** the list shows a transaction in Shopping, it moves to Gifts in another window, and the user confirms it in the first window
- **THEN** it is not confirmed
- **AND** the app says that 1 transaction has changed, and shows its current bucket

### Requirement: Choose a bucket for several transactions
The system SHALL let the user put all selected transactions into one bucket as the user's choice, including those marked Not sure and those with an earlier choice.

#### Scenario: Not sure transactions
- **WHEN** the user selects 3 transactions marked Not sure and chooses Housing
- **THEN** all 3 are in Housing and Confirmed

#### Scenario: Earlier choice in the selection
- **WHEN** the user selects one transaction confirmed in Gifts and one that the app put into Shopping, and chooses Leisure
- **THEN** both are in Leisure and Confirmed

### Requirement: Let the app decide for several transactions
The system SHALL let the user remove their choice from all selected transactions, after saying how many choices are lost and asking first.

#### Scenario: Undo a confirmation
- **WHEN** the user selects 5 confirmed transactions and lets the app decide
- **THEN** the app first says that 5 choices will be lost
- **AND** after the user agrees, none of the 5 is Confirmed and the model no longer learns from them

#### Scenario: Cancel
- **WHEN** the user cancels that question
- **THEN** nothing changes and the 5 transactions are still selected

### Requirement: Learn from a selection in one step
The system SHALL learn from all transactions of a selection together and sort the undecided ones again before it reports the result. It SHALL say how many other transactions moved. If saving fails, none of the selection SHALL be changed.

#### Scenario: Other transactions follow
- **WHEN** the user puts 2 selected payments to "Allerlei" into Leisure, and 3 undecided payments to "Allerlei" move to Leisure because of that
- **THEN** the app says that 2 transactions were saved in Leisure and that it also moved 3 others

#### Scenario: Large selection
- **WHEN** 10,000 transactions are stored and the user confirms 1,000 of them
- **THEN** the result and the updated list appear within three seconds

#### Scenario: Saving fails
- **WHEN** a selection includes a transaction that no longer exists
- **THEN** no transaction is changed, and the app says so and keeps the selection
