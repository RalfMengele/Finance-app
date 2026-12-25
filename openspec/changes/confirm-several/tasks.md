# Tasks

Tests are written first and name the scenario they cover. All data in tests is invented.

## 1. Backend

- [ ] 1.1 Add the endpoint for the three actions; verify with tests in `backend/tests/test_several.py`:
  - `buckets / Confirm a selection`: `test_confirm_keeps_each_bucket`
  - `buckets / Confirmed buckets stay`: `test_confirmed_bucket_stays`
  - `buckets / Selection with Not sure`: `test_unsure_is_not_confirmed`
  - `buckets / Already confirmed`: `test_already_confirmed_is_not_counted`
  - `buckets / Bucket changed in the meantime`: `test_changed_bucket_is_not_confirmed`
  - `buckets / Not sure transactions`: `test_choose_for_unsure`
  - `buckets / Earlier choice in the selection`: `test_choose_replaces_earlier_choice`
  - `buckets / Undo a confirmation`: `test_release_several`
  - `buckets / Other transactions follow`: `test_others_follow_a_selection`
  - `buckets / Saving fails`: `test_nothing_is_saved_when_one_is_missing`
- [ ] 1.2 Return every matching transaction for "select all"; verify with a test that Money in and Investing are left out:
  - `transaction-list / Transactions without a bucket`: `test_select_all_leaves_out_others`
- [ ] 1.3 Measure a large selection; verify with a test in `backend/tests/test_several.py`:
  - `buckets / Large selection`: `test_confirming_1000_is_fast`

## 2. Screen

- [ ] 2.1 Add the boxes, the header box and "select all"; verify with Playwright tests in `e2e/tests/several.spec.ts`:
  - `transaction-list / Select single transactions`: `ticking selects without opening`
  - `transaction-list / Select all matching transactions`: `select all covers rows not on screen`
  - `transaction-list / Transactions without a bucket`: `money in and investing cannot be selected`
  - `transaction-list / Filter changes`: `a filter clears the selection`
  - `transaction-list / Load more`: `show more keeps the selection`
  - `transaction-list / Only the keyboard`: `selecting works by keyboard`
- [ ] 2.2 Add the actions and their messages; verify with Playwright tests in `e2e/tests/several.spec.ts` for the visible results of:
  - `buckets / Confirm a selection`, `Selection with Not sure`, `Bucket changed in the meantime`, `Saving fails`
  - `buckets / Not sure transactions`, `Other transactions follow`
  - `buckets / Undo a confirmation`, `Cancel`
- [ ] 2.3 Show "Confirmed" in the list and in the transaction view; verify with a Playwright test:
  - `transaction-list / Three kinds of assignment`: `the list tells the three kinds apart`

## 3. Check the whole app

- [ ] 3.1 Run all tests and the setup check, and walk through the scenarios in a browser with invented data
- [ ] 3.2 Update the running app; verify that Ralf's earlier choices are unchanged and look only at counts per bucket
