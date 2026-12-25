# Tasks

Tests are written first and name the scenario they cover. All data in tests is invented.

## 1. Backend

- [ ] 1.1 Add the endpoint with years, totals, buckets and shares; verify with tests in `backend/tests/test_spending.py`:
  - `spending-overview / Three buckets`: `test_amount_and_share`
  - `spending-overview / Refund in a bucket`: `test_refund_counts_when_it_arrives`
  - `spending-overview / More refunds than spending`: `test_negative_bucket_has_no_share`
  - `spending-overview / Compare with the list`: `test_same_totals_as_the_list`
- [ ] 1.2 Return what is not counted and how many are not sure; verify with tests in the same file:
  - `spending-overview / Not spending in the period`: `test_not_spending_is_left_out`
  - `spending-overview / Needs review in the period`: `test_needs_review_is_left_out`
  - `spending-overview / Not sure in the period`: `test_unsure_counts_in_general_expenses`
- [ ] 1.3 Return the table; verify with tests in the same file:
  - `spending-overview / Months of a year`: `test_table_by_month`
  - `spending-overview / All years`: `test_table_by_year`
- [ ] 1.4 Measure a large history; verify with a test in the same file:
  - `spending-overview / Spending with a large history`: `test_large_history_is_fast`

## 2. Screen

- [ ] 2.1 Format shares; verify with a test in `frontend/src/format.test.ts`:
  - `spending-overview / Very small share`: `a tiny share is not shown as zero`
- [ ] 2.2 Add the tab with the period choice; verify with Playwright tests in `e2e/tests/spending.spec.ts`:
  - `spending-overview / Open the tab`: `opens with the latest year`
  - `spending-overview / New year without spending`: `opens with the old year in January`
  - `spending-overview / Choose a month`: `a month limits all figures`
  - `spending-overview / Month without spending`: `an empty month says so`
  - `spending-overview / Reload`: `reloading keeps the period`
  - `spending-overview / Nothing imported yet`: `without data the tab links to the import`
- [ ] 2.3 Add the bucket list and the table; verify with Playwright tests in the same file:
  - `spending-overview / Show percent`: `the table switches to percent`
  - `spending-overview / Open a month from the table`: `a month heading opens the month`
  - the visible results of `Three buckets`, `More refunds than spending`, `Not spending in the period` and `All years`
- [ ] 2.4 Let links to the list carry a period; verify with Playwright tests in the same file:
  - `spending-overview / Bucket in a month`: `a bucket opens its transactions`
  - `spending-overview / Go back`: `going back keeps the month`
  - `transaction-list / Link with a period`: `a link with a period shows only that period`
  - `transaction-list / Open a bucket from another page`: `a link without a period shows all years` (the branch `tests-from-specs` has a test for this scenario; keep that one if it is merged first)
  - `transaction-list / Holidays this year`: the existing test stays
  - the links of `Needs review in the period` and `Not sure in the period`

## 3. Check the whole app

- [ ] 3.1 Run all tests and the setup check, and walk through the scenarios in a browser with invented data
- [ ] 3.2 Update the running app; verify that it starts and that no transaction or bucket has changed, looking only at counts
