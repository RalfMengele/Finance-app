# Spec Delta

## MODIFIED Requirements

### Requirement: Filter by bucket
The system SHALL let the user filter the list by one bucket or by Not sure, combined with all other filters. A link from another page to a bucket or to Not sure SHALL show the transactions of all years.

#### Scenario: Holidays this year
- **WHEN** the user selects "This year" and the bucket Holidays
- **THEN** only this year's transactions in Holidays are shown, and the totals cover only these

#### Scenario: Open a bucket from another page
- **WHEN** the user follows the link to Holidays on the buckets page, or the link to Not sure after an import
- **THEN** the list shows these transactions from all years
