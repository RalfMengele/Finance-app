# Spec Delta

## Purpose

Shows how much money went into each bucket and what share that is, for any month or year.

## ADDED Requirements

### Requirement: Choose a month, a year or all years
The system SHALL show the tab "Spending" for one month, one year or all years. It SHALL offer every year from the first to the last with a Spending or Refund transaction, and SHALL open with the last of them.

#### Scenario: Open the tab
- **WHEN** there is spending from November 2025 to March 2026 and the user opens the tab
- **THEN** the whole year 2026 is shown, and 2025 and "All years" can be chosen

#### Scenario: New year without spending
- **WHEN** today is 2 January 2027 and the last spending was in December 2026
- **THEN** the tab opens with 2026

#### Scenario: Choose a month
- **WHEN** the user chooses 2026 and then March
- **THEN** all figures cover 1 to 31 March 2026

#### Scenario: Month without spending
- **WHEN** the user chooses a month without any Spending or Refund transaction
- **THEN** the tab says "No spending in August 2026" and another period can still be chosen

#### Scenario: Reload
- **WHEN** March 2026 is shown and the user reloads the page
- **THEN** March 2026 is shown again

#### Scenario: Nothing imported yet
- **WHEN** no transactions are stored
- **THEN** the tab says so and links to the import

### Requirement: Show amount and share per bucket
The system SHALL list every bucket that has transactions in the period, with its spending after refunds and its share in percent with one decimal, largest amount first. The share SHALL be the bucket's part of all buckets with a positive amount.

#### Scenario: Three buckets
- **WHEN** a month has 600.00 € in Housing, 300.00 € in Groceries and 100.00 € in Transport
- **THEN** the list shows Housing 600,00 € and 60,0 %, Groceries 300,00 € and 30,0 %, and Transport 100,00 € and 10,0 %, in this order

#### Scenario: Refund in a bucket
- **WHEN** Shopping has a payment of 80.00 € in March and a refund of 30.00 € in April
- **THEN** Shopping shows 80,00 € in March, -30,00 € in April and 50,00 € for the year

#### Scenario: More refunds than spending
- **WHEN** a month has 200.00 € in Groceries and only a refund of 30.00 € in Shopping
- **THEN** Groceries shows 100,0 %
- **AND** Shopping is last with -30,00 € and "refunded" instead of a share

#### Scenario: Very small share
- **WHEN** a bucket's share is above zero but rounds to 0.0%
- **THEN** it shows "< 0,1 %"

### Requirement: Same totals as the transaction list
The system SHALL show spending, refunds and spending after refunds for the period, equal to the totals of the transaction list for the same dates.

#### Scenario: Compare with the list
- **WHEN** March 2026 has payments of 1000.00 € and refunds of 42.75 €
- **THEN** both the tab and the list filtered to March show 1.000,00 €, 42,75 € and 957,25 €

### Requirement: Say what is not counted
The system SHALL leave Not spending and transactions labelled Needs review out of all amounts and shares, and SHALL say below the buckets what was left out. It SHALL show how many transactions in General expenses are marked Not sure.

#### Scenario: Not spending in the period
- **WHEN** a month has 100.00 € in Groceries and a transfer of 500.00 € in Not spending
- **THEN** Groceries has 100,0 % and spending is 100,00 €
- **AND** the tab says that 500,00 € in Not spending is not counted

#### Scenario: Needs review in the period
- **WHEN** 2 transactions of the period need review
- **THEN** the tab says that these 2 are not counted, with a link that lists them

#### Scenario: Not sure in the period
- **WHEN** General expenses has 10 transactions in the period and 6 of them are marked Not sure
- **THEN** all 10 count in its amount
- **AND** its row shows "6 not sure" with a link that lists these 6

### Requirement: Compare months and years
The system SHALL show a table with one row per bucket, one column per month of the chosen year and the year's total. For all years, it SHALL have one column per year and the total. The last row SHALL be the sum of each column. The table SHALL show euros or, by the same rule as the bucket list, percent.

#### Scenario: Months of a year
- **WHEN** 2026 is chosen, and Groceries has 300.00 € in January, nothing in February and 250.00 € in March
- **THEN** its row shows 300,00, "–" and 250,00 for these months and 550,00 for the year

#### Scenario: All years
- **WHEN** the user chooses "All years" and there is spending in 2025 and 2026
- **THEN** the table has the columns 2025, 2026 and Total

#### Scenario: Show percent
- **WHEN** the user switches the table to percent, and March has 300.00 € in Groceries and 100.00 € in Transport
- **THEN** the March column shows 75,0 % and 25,0 %

#### Scenario: Open a month from the table
- **WHEN** the user selects the heading "Mar" in the table for 2026
- **THEN** the tab shows March 2026, and March is marked in the table

### Requirement: Open the transactions behind an amount
The system SHALL open the transaction list with the same bucket and period when the user selects a bucket.

#### Scenario: Bucket in a month
- **WHEN** March 2026 is shown and the user selects Groceries
- **THEN** the list shows only Groceries from 01.03.2026 to 31.03.2026
- **AND** its spending after refunds equals the amount in the tab

#### Scenario: Go back
- **WHEN** the user then goes back in the browser
- **THEN** the tab shows March 2026 again

### Requirement: Stay fast
The system SHALL show the tab, or another period, within one second with 10,000 stored transactions.

#### Scenario: Spending with a large history
- **WHEN** 10,000 transactions over five years are stored and the user chooses "All years"
- **THEN** the figures appear within one second
