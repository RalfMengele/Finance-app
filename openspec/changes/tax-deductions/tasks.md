# Tasks

Each scenario gets a test that is written first and named after it, as described under "Testing" in `CLAUDE.md`. The file named with each task holds those tests. All payments and receipts in tests are invented, and a fake AI with fixed answers replaces the local AI.

**Before starting:** `gmail-receipts` and the local AI set-up are merged.

## 1. Rules

- [ ] 1.1 Write the rules for 2025 and 2026 with source and check date for each value, and add the law texts; Ralf reviews the short rules
- [ ] 1.2 Load and check the files; tests for `tax-rules` in `backend/tests/test_tax_rules.py`

## 2. Suggestions and decisions

- [ ] 2.1 Add the tables by migration; verify that stored transactions keep all values
- [ ] 2.2 Add the profile, the model and the exclusions; tests for "Tax profile", "Suggest deductible payments" and "Learn from decisions" in `backend/tests/test_tax_suggestions.py`
- [ ] 2.3 Add decisions, amounts and receipt states; tests for "The user decides", "Set the amount that counts" and "Track receipts" in `backend/tests/test_tax_decisions.py`
- [ ] 2.4 Check payments again when receipt links change; test for `tax-suggestions / Receipt arrives later` in `backend/tests/test_tax_suggestions.py`

## 3. AI review

- [ ] 3.1 Add the queue, the fixed answer format and the checks; tests for `tax-ai-review` in `backend/tests/test_tax_ai_review.py`
- [ ] 3.2 Run the review with the real local AI on at least 40 invented payments; record the accuracy and time per payment, and stop for a decision by Ralf below 85% right answers

## 4. Totals and export

- [ ] 4.1 Calculate totals, limits, home office and commuting; tests for these scenarios of `tax-overview` in `backend/tests/test_tax_totals.py`
- [ ] 4.2 Add the export; tests for "Export for the tax return" in `backend/tests/test_tax_export.py`

## 5. Screens

- [ ] 5.1 Add the Tax tab with the profile, lists, totals and yearly entries; tests for the visible results of `tax-overview` in `e2e/tests/tax.spec.ts`
- [ ] 5.2 Show AI comments, questions, undo and the law text; tests for `tax-rules / Open the law from a suggestion`, `tax-ai-review / Restore a removed suggestion` and `Work or private` in `e2e/tests/tax.spec.ts`
- [ ] 5.3 Show the tax category in the transaction details; test for `tax-overview / Find it from a transaction` in `e2e/tests/tax.spec.ts`

## 6. Check the whole app

- [ ] 6.1 Run all tests and the setup check, and walk through the scenarios in a browser with invented data
- [ ] 6.2 With Ralf, judge a sample of AI reviews on real payments before relying on them

## Manual checks

- `tax-overview / Content of the file` once in German Excel, because the test run has no Excel. The automated test checks the encoding, separator and number format.
