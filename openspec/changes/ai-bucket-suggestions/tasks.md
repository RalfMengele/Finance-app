# Tasks

Within each task, write the tests first. All data in tests is invented, and a fake AI with fixed answers replaces the real one, except in task 1.2.

**Before starting:** `local-ai` is merged. If `tests-from-specs` is merged, take its sentence on rounding and its scenario "Just below the limit" over into the changed requirement "Assign the most likely bucket", because archiving replaces the whole requirement.

The scenarios `bucket-suggestions / Confident suggestion` and `bucket-suggestions / Unsure` keep their existing tests.

## 1. The question

- [ ] 1.1 Build the question and read the answer; verify with tests in `backend/tests/test_ai_question.py`:
  - `ai-bucket-suggestions / Category code in words`: `test_category_code_in_words`
  - `ai-bucket-suggestions / Bucket added by the user`: `test_new_bucket_is_offered`
- [ ] 1.2 Measure the real model with at least 60 invented transactions; if it misses a value, improve the instructions, and stop for a decision by Ralf if that is not enough
  - `ai-bucket-suggestions / Measure the real model`: see "Manual checks"

## 2. Sorting

- [ ] 2.1 Add the new values by migration; verify that stored transactions keep their buckets and Ralf's choices
- [ ] 2.2 Ask about unsure transactions and share answers; verify with tests in `backend/tests/test_ai_sorting.py`:
  - `ai-bucket-suggestions / After an import`: `test_asks_only_about_unsure_transactions`
  - `ai-bucket-suggestions / Several payments to one shop`: `test_one_question_for_one_shop`
  - `ai-bucket-suggestions / Same shop in a later import`: `test_earlier_answer_is_used_again`
  - `ai-bucket-suggestions / Transactions from before this feature`: `test_asks_about_stored_transactions`
- [ ] 2.3 Apply answers in the order Ralf, learning model, AI; verify with tests in the same file:
  - `ai-bucket-suggestions / AI cannot tell`: `test_cannot_tell_stays_unsure`
  - `ai-bucket-suggestions / User decides while the AI is thinking`: `test_late_answer_keeps_the_users_choice`
  - `ai-bucket-suggestions / Learning model becomes sure`: `test_sure_model_replaces_the_guess`
  - `ai-bucket-suggestions / Learning model stays unsure`: `test_guess_survives_sorting_again`
  - `ai-bucket-suggestions / AI guess does not teach`: `test_guess_does_not_teach`
  - `ai-bucket-suggestions / User accepts an AI guess`: `test_accepted_guess_teaches`
- [ ] 2.4 Ask again after changes; verify with tests in the same file:
  - `ai-bucket-suggestions / New bucket`: `test_asks_again_after_a_new_bucket`
  - `ai-bucket-suggestions / Bucket deleted`: `test_asks_again_after_a_deleted_bucket`
  - `ai-bucket-suggestions / Receipt arrives later`: `test_asks_again_with_receipt_items`. Only if `gmail-receipts` is merged; otherwise this scenario moves to that change

## 3. New buckets

- [ ] 3.1 Collect and decide on proposals; verify with tests in `backend/tests/test_bucket_proposals.py`:
  - `ai-bucket-suggestions / Accept under another name`: `test_accept_under_another_name`
  - `ai-bucket-suggestions / Use an existing bucket instead`: `test_use_an_existing_bucket`
  - `ai-bucket-suggestions / Dismiss a proposal`: `test_dismissed_name_does_not_return`
  - `ai-bucket-suggestions / Name of an existing bucket`: `test_existing_name_becomes_a_guess`

## 4. Screens

- [ ] 4.1 Mark and filter AI guesses and show the reason; verify with Playwright tests in `e2e/tests/ai-buckets.spec.ts`:
  - `ai-bucket-suggestions / Bucket fits`: `an AI guess shows its bucket and reason`
  - `ai-bucket-suggestions / Find AI guesses`: `filter by AI guess`
- [ ] 4.2 Show proposals on the buckets page; verify with Playwright tests in the same file:
  - `ai-bucket-suggestions / No bucket fits`: `one proposal for the same name`
  - `ai-bucket-suggestions / Accept a proposal`: `accept a proposal for the ticked transactions`

## 5. Check the whole app

- [ ] 5.1 Run all tests, and walk through the scenarios in a browser with invented data and the real AI
- [ ] 5.2 Update the running app; verify that Ralf's choices are unchanged and look only at counts per bucket. Then Ralf judges a sample of AI guesses

## Manual checks

- `ai-bucket-suggestions / Measure the real model`: run `scripts/measure-ai.mjs` before each release that changes the model or the instructions. It takes about ten minutes, which is too long for the normal test run.
