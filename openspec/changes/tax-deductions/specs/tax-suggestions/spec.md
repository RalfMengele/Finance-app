# Spec Delta

## Purpose

Finds payments that may be deductible, and records what the user decides about them.

## ADDED Requirements

### Requirement: Tax profile
The system SHALL ask for a tax profile before the first suggestions: whether the user works from home, pays for childcare, and rents or owns the home, and optionally the yearly income. The profile SHALL be stored only in the app's database. Categories that the profile rules out SHALL NOT be suggested.

#### Scenario: Category does not apply
- **WHEN** the profile says that there are no children and a payment goes to a nursery
- **THEN** it is not suggested as Childcare

#### Scenario: Profile changes
- **WHEN** the user changes the profile so that Childcare applies
- **THEN** undecided payments are checked again and decided ones stay as they are

#### Scenario: Tax tab without a profile
- **WHEN** the user opens the Tax tab for the first time
- **THEN** the app asks for the profile and shows no suggestions yet

### Requirement: Suggest deductible payments
The system SHALL suggest a tax category for each Spending transaction when a category has a confidence of at least 30%, and SHALL show the reason. The budget bucket SHALL NOT change.

#### Scenario: Charity
- **WHEN** a payment to "Ärzte ohne Grenzen" is imported
- **THEN** it is suggested as Donations with a reason that names the shop

#### Scenario: Receipt decides
- **WHEN** a payment to an online shop has a linked receipt with the item "Bürostuhl ergonomisch"
- **THEN** it is suggested as Work expenses with a reason that names the item

#### Scenario: Ordinary shopping
- **WHEN** a supermarket payment has no receipt
- **THEN** it is not suggested

#### Scenario: Bucket stays
- **WHEN** a payment in the bucket Shopping is suggested as Work expenses
- **THEN** it stays in Shopping

#### Scenario: Receipt arrives later
- **WHEN** an undecided payment gets a linked receipt after the import
- **THEN** its suggestion is checked again with the receipt

#### Scenario: Transactions stored before this feature
- **WHEN** the profile is saved and the app already has transactions from 2025 and 2026
- **THEN** they are checked without another import

### Requirement: The user decides
The system SHALL let the user confirm a suggestion, change its category, reject it, add a payment that was not suggested, and undo a decision. Only the user SHALL confirm. A decision SHALL NOT be changed by the model, the AI or a new import.

#### Scenario: Confirm
- **WHEN** the user confirms a suggestion
- **THEN** it moves from "Please check" to the confirmed payments of its category

#### Scenario: Add a missed payment
- **WHEN** the user marks a payment without a suggestion as Work expenses in its details
- **THEN** it is confirmed in that category

#### Scenario: Decide for a whole shop
- **WHEN** the user rejects a suggestion and applies it to the shop's 5 other undecided payments of that year
- **THEN** all 6 are rejected

### Requirement: Learn from decisions
The system SHALL learn from confirmed and rejected payments and check all undecided payments again after each decision.

#### Scenario: Rejected shop
- **WHEN** the user has rejected 3 payments to an electronics shop without receipts, and another one without a receipt is imported
- **THEN** it is not suggested

#### Scenario: Rejected shop with a clear receipt
- **WHEN** the user has rejected that shop's payments for games, and a new payment has a receipt for "Fachbuch Projektmanagement"
- **THEN** it is suggested as Work expenses

### Requirement: Set the amount that counts
The system SHALL let the user set how much of a payment counts, as an amount or a percentage, and SHALL start with the full payment. For Household services and Craftsmen the user SHALL enter the labour cost before the payment counts.

#### Scenario: Partly used for work
- **WHEN** the user sets a laptop of 800.00 € to 60%
- **THEN** 480,00 € count

#### Scenario: Labour cost is missing
- **WHEN** the user confirms a craftsman payment of 265.00 € without a labour cost
- **THEN** it counts with 0,00 € and is marked "Labour cost missing"

#### Scenario: Part of the money came back
- **WHEN** the user enters that an employer paid back 100.00 € of a 250.00 € course
- **THEN** 150,00 € count

#### Scenario: Expensive equipment
- **WHEN** the user confirms work equipment of 1,500.00 € in 2026
- **THEN** the app says that it is usually spread over several years and asks for the part that counts in 2026

### Requirement: Track receipts
The system SHALL show for each confirmed payment whether a receipt is stored from Gmail, kept elsewhere by the user, or missing.

#### Scenario: Invoice from Gmail
- **WHEN** a confirmed payment has a linked receipt with a PDF
- **THEN** its receipt is shown as stored and can be downloaded

#### Scenario: Paper receipt
- **WHEN** the user marks a missing receipt as "I have it"
- **THEN** it is no longer counted as missing
