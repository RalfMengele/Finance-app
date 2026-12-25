# Spec Delta

## Purpose

Shows in one tab, per tax year, what may be deductible, what the user confirmed and what is still missing.

## ADDED Requirements

### Requirement: Tax tab
The app SHALL have a Tax tab with a choice of year, the lists "Please check", "Confirmed" by category, "Removed by AI" and "Not deductible", and the open questions of the AI first.

#### Scenario: Open the tab
- **WHEN** 2026 has 2 AI questions, 7 other open suggestions and 12 confirmed payments in 3 categories
- **THEN** the tab shows the 2 questions first, then the 7 suggestions, then the 3 categories with their totals

#### Scenario: Find it from a transaction
- **WHEN** the user opens a transaction that is suggested as Donations
- **THEN** its details show the tax category, its status and the AI's comment

### Requirement: Totals and limits
The system SHALL show for each category the total that counts, the limit of that year and what is above it. Only confirmed payments SHALL count.

#### Scenario: Craftsmen
- **WHEN** craftsman payments with a labour cost of 2,000.00 € are confirmed for 2026
- **THEN** the tab shows a tax reduction of 400,00 € out of at most 1.200,00 €

#### Scenario: Above the limit
- **WHEN** the confirmed labour cost for craftsmen in 2026 is 7,000.00 €
- **THEN** the tab shows 1.200,00 € and that 1.000,00 € of labour cost have no effect

#### Scenario: Suggestions do not count
- **WHEN** a donation of 50.00 € is suggested but not confirmed
- **THEN** the total of Donations does not include it

#### Scenario: Phone and internet
- **WHEN** 12 monthly bills of 45.00 € are confirmed for 2026 without an own share
- **THEN** 108,00 € count

### Requirement: Home office and commuting
The system SHALL let the user enter home office days, office days and the one-way distance for each year, and SHALL add the resulting amounts to Work expenses.

#### Scenario: Both in one year
- **WHEN** the user enters 100 home office days, and 110 office days with 15 km for 2026
- **THEN** Work expenses include 600,00 € for home office and 627,00 € for commuting

#### Scenario: Home office limit
- **WHEN** the user enters 230 home office days
- **THEN** 1.260,00 € are included

#### Scenario: Too many days
- **WHEN** home office days and office days add up to more than the days of the year
- **THEN** the app does not save them and says why

### Requirement: Show whether it makes a difference
The system SHALL show for Work expenses how far the total is below or above the allowance of that year, with union dues separately, and for Health costs the reasonable burden if the income is known.

#### Scenario: Below the allowance
- **WHEN** Work expenses for 2026 are 900.00 €
- **THEN** the tab says that they have no effect yet and that 330,00 € are missing to the allowance of 1.230,00 €

#### Scenario: Above the allowance
- **WHEN** Work expenses for 2026 are 1,500.00 € and union dues are 384.00 €
- **THEN** the tab shows 270,00 € above the allowance and 384,00 € union dues in addition

#### Scenario: Health costs with income
- **WHEN** the profile has an income of 50,000.00 € and no children, and health costs of 600.00 € are confirmed
- **THEN** the tab shows a reasonable burden of 2.846,60 € and that the costs have no effect

#### Scenario: Health costs without income
- **WHEN** the profile has no income
- **THEN** the tab says that health costs count only above a share of the income, and offers to enter it

### Requirement: Export for the tax return
The system SHALL export the confirmed payments of a year as a CSV file that German Excel opens correctly, grouped by the form of the tax return, with date, payee, category, amount that counts and receipt state.

#### Scenario: Export with a gap
- **WHEN** the user exports 2026 and 2 of 12 confirmed payments have no receipt
- **THEN** the app first says that 2 receipts are missing
- **AND** the file contains all 12 payments, with those 2 marked

#### Scenario: Content of the file
- **WHEN** the export is opened in German Excel
- **THEN** umlauts are correct and amounts are recognized as numbers
