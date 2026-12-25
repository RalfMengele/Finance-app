# Spec Delta

## Purpose

Keeps the German tax rules the app relies on in one place per year, with their sources, and available offline.

## ADDED Requirements

### Requirement: Rules for each tax year
The system SHALL keep separate rules for each tax year and use those of the year in which a payment was made. It SHALL include rules for 2025 and 2026.

#### Scenario: Limit differs between years
- **WHEN** a party donation of 2,000.00 € is confirmed once in 2025 and once in 2026
- **THEN** 2025 shows a tax reduction of 825,00 € and 2026 shows 1.000,00 €

#### Scenario: Payment at the turn of the year
- **WHEN** an invoice of 30 December 2025 is paid on 2 January 2026
- **THEN** the payment is listed in the tax year 2026

#### Scenario: Year without rules
- **WHEN** the user opens a tax year that has no rules
- **THEN** the app says that rules for this year are missing and suggests nothing

### Requirement: Exclusions always apply
The system SHALL NOT suggest payments that the rules of the year exclude, whatever the model or the AI proposes.

#### Scenario: Contents insurance
- **WHEN** a direct debit has the description "Hausratversicherung" and the model or the AI proposes Insurance
- **THEN** it is not suggested

#### Scenario: Sports club
- **WHEN** a payment has the description "Mitgliedsbeitrag Sportverein" and the model or the AI proposes Donations
- **THEN** it is not suggested

### Requirement: Read the law offline
The system SHALL let the user open the short rule and the official text of its section for every category, without an internet connection, with the date of that version and its source.

#### Scenario: Open the law from a suggestion
- **WHEN** the PC is offline and the user selects "§ 35a" on a craftsman payment from 2026
- **THEN** the short rule and the text of § 35a for 2026 are shown with the date of the version
