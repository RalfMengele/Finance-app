# Spec Delta

## MODIFIED Requirements

### Requirement: Filter by bucket
The system SHALL let the user filter the list by one bucket or by Not sure, combined with all other filters. A link from another page that carries a period SHALL show the transactions of that period. Any other link to a bucket or to Not sure SHALL show the transactions of all years.

#### Scenario: Holidays this year
- **WHEN** the user selects "This year" and the bucket Holidays
- **THEN** only this year's transactions in Holidays are shown, and the totals cover only these

#### Scenario: Open a bucket from another page
- **WHEN** the user follows the link to Holidays on the buckets page, or the link to Not sure after an import
- **THEN** the list shows these transactions from all years

#### Scenario: Link with a period
- **WHEN** the Spending tab shows March 2026 and the user follows its link to the Not sure transactions
- **THEN** the list shows only Not sure transactions from 01.03.2026 to 31.03.2026
