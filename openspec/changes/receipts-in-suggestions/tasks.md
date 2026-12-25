# Tasks

Build after `gmail-receipts` is merged. Within each task, write the tests first. All data in tests is invented.

The scenarios First import, Payment without a category code, Similar shop name, Feedback after a choice and Choice with a large history are unchanged and keep their existing tests.

## 1. Model

- [ ] 1.1 Weigh items above the shop, learn each choice with and without its receipt, and use the starter words for items; verify with tests in `backend/tests/test_model.py`:
  - `bucket-suggestions / Receipt changes the suggestion`: `test_receipt_text_changes_the_suggestion` (exists)
  - `bucket-suggestions / Known word in an item name`: `test_starter_words_count_for_items`
  - `bucket-suggestions / Similar item in another shop`: `test_similar_item_in_another_shop`
  - `bucket-suggestions / Different item from the same marketplace`: `test_one_choice_does_not_decide_for_a_marketplace`
  - `bucket-suggestions / One marketplace, different items`: `test_items_separate_one_marketplace`
  - `bucket-suggestions / Unfamiliar item in a specialist shop`: `test_specialist_shop_keeps_its_bucket`
- [ ] 1.2 Extend the existing tests for a shop's next payment without a receipt to choices that have receipts; verify that they pass:
  - `bucket-suggestions / Same shop`: `test_one_choice_is_enough_for_the_same_shop`
  - `bucket-suggestions / One shop, different buckets`: `test_shop_with_different_choices_is_uncertain`
- [ ] 1.3 Measure the sorting with and without receipts; verify with tests that set minimum values:
  - `bucket-suggestions / Marketplace orders with and without receipts`: `test_quality_of_marketplace_orders`
  - `bucket-suggestions / Payments without receipts`: `test_quality_over_an_invented_year` (exists)

## 2. Receipts in the sorting

- [ ] 2.1 Choose the item text from the linked receipts; verify with tests in `backend/tests/test_receipt_items.py`, including equal prices and different currencies:
  - `bucket-suggestions / Mixed order with prices`: `test_most_expensive_item_decides`
  - `bucket-suggestions / Price missing`: `test_all_items_count_when_a_price_is_missing`
  - `bucket-suggestions / Confirmation with prices and shipping mail without`: `test_receipt_with_prices_wins`
- [ ] 2.2 Pass the item text to the model, store the items used with the suggestions, and sort when receipt links change; verify with tests against the test database in `backend/tests/test_receipt_sorting.py`:
  - `bucket-suggestions / Receipt not linked`: `test_unlinked_receipt_is_ignored`
  - `bucket-suggestions / Receipt without item names`: `test_receipt_without_items_is_ignored`
  - `bucket-suggestions / Receipt arrives after the import`: `test_late_receipt_sorts_an_unsure_payment`
  - `bucket-suggestions / Late receipt for a chosen bucket`: `test_late_receipt_keeps_the_users_choice`
  - `bucket-suggestions / Receipt arrives after the choice`: `test_late_receipt_teaches_the_item`
  - `bucket-suggestions / Wrong receipt removed`: `test_removing_a_receipt_restores_the_suggestions`
  - `bucket-suggestions / Gmail not available`: `test_import_without_receipts`
- [ ] 2.3 Verify the time for one choice with receipts:
  - `bucket-suggestions / Large history with receipts`: `test_choice_is_fast_with_many_receipts`

## 3. Screen

- [ ] 3.1 Show the items used next to the suggestions in the transaction view; verify with Playwright tests in `e2e/tests/receipts-in-suggestions.spec.ts`:
  - `bucket-suggestions / View the item behind a suggestion`: `suggestions name the item they are based on`
  - `bucket-suggestions / No receipt`: `suggestions without a receipt mention no item`

## 4. Check the whole app

- [ ] 4.1 Run all tests and the setup check, and walk through the scenarios in a browser with invented receipts
- [ ] 4.2 Update the running app; verify that Ralf's choices are unchanged and look only at counts per bucket
