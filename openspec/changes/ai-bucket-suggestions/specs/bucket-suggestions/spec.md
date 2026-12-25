# Spec Delta

## MODIFIED Requirements

### Requirement: Assign the most likely bucket
The system SHALL assign the first suggestion when its confidence is at least 50%. Otherwise it SHALL assign the bucket of an AI guess if there is one, and General expenses if there is none.

#### Scenario: Confident suggestion
- **WHEN** a supermarket payment is imported and Groceries has a confidence of 80%
- **THEN** it is assigned to Groceries

#### Scenario: Unsure
- **WHEN** the first suggestion has a confidence below 50% and there is no AI guess
- **THEN** the transaction is assigned to General expenses and marked Not sure
- **AND** its three suggestions are still shown
