# Spec Delta

## MODIFIED Requirements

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
