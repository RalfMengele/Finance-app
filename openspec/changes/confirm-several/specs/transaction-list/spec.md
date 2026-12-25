# Spec Delta

## ADDED Requirements

### Requirement: Select transactions
The system SHALL let the user select single Spending and Refund transactions in the list, all that are on screen, or all that match the filters. It SHALL show how many are selected and what can be done with them.

#### Scenario: Select single transactions
- **WHEN** the user ticks 3 transactions
- **THEN** the app shows "3 selected" with the actions Confirm, Choose bucket, Let the app decide and Clear selection
- **AND** no transaction was opened by ticking it

#### Scenario: Select all matching transactions
- **WHEN** 250 Spending transactions match the filters, 100 of them are on screen, and the user ticks the box in the table header
- **THEN** the 100 on screen are selected and the app offers to select all 250
- **AND** after accepting, an action applies to all 250

#### Scenario: Transactions without a bucket
- **WHEN** the list shows a Money in or Investing transaction
- **THEN** it cannot be selected, and "select all" leaves it out

#### Scenario: Filter changes
- **WHEN** 3 transactions are selected and the user changes a filter
- **THEN** nothing is selected

#### Scenario: Load more
- **WHEN** 3 transactions are selected and the user selects "Show more"
- **THEN** the same 3 are still selected

#### Scenario: Only the keyboard
- **WHEN** the user moves to a transaction's box with the Tab key and presses Space
- **THEN** the transaction is selected

## MODIFIED Requirements

### Requirement: Show buckets in the list
The system SHALL show each transaction's bucket in the list, and whether the user confirmed it, the model assigned it with which confidence, or the model is not sure. A bucket chosen by the user SHALL count as confirmed.

#### Scenario: Three kinds of assignment
- **WHEN** the list has a transaction chosen by the user, one assigned by the model with 87% and one the model is unsure about
- **THEN** they are marked "Confirmed", "87 %" and "Not sure"
