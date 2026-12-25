# Tasks

Within each task, write the tests first. Tests use invented data and a fake AI with fixed answers, except where the real model is named.

The scenarios `local-hosting / First start` and `local-hosting / Database is still starting` are unchanged and keep their existing tests.

## 1. Container

- [ ] 1.1 Build the `ai` image and measure the 34 invented transactions of the trial on Ralf's PC; record the time per question and the memory, and stop for a decision by Ralf above 30 seconds per question
- [ ] 1.2 Add the container, its network and its limits to `compose.yaml`; verify with the real model in `scripts/check-setup.mjs`:
  - `local-ai / Normal start`
  - `local-ai / PC is offline`: the containers have no route to the internet, and a question is answered
  - `local-ai / AI container tries to connect out`
  - `local-ai / Access from the PC`
  - `local-ai / Nothing to do`: with a shorter idle time
  - `local-ai / Question after a pause`

## 2. Asking questions

- [ ] 2.1 Add `ask` with the format check, one repetition and the time limit; verify with tests in `backend/tests/test_ai.py`:
  - `local-ai / Usable answer`: `test_answer_fits_the_format`
  - `local-ai / Answer without the right format`: `test_wrong_format_is_asked_once_more`
  - `local-ai / Answer takes too long`: `test_slow_answer_is_cancelled`, with a shorter limit
- [ ] 2.2 Add the waiting list by migration and the worker; verify that stored transactions keep all values, and with tests in `backend/tests/test_ai_jobs.py`:
  - `local-ai / App is ready before the AI`: `test_import_while_the_ai_starts`
  - `local-ai / Import with many questions`: `test_import_does_not_wait_for_answers`
  - `local-ai / Restart with waiting questions`: `test_waiting_questions_survive_a_restart`
  - `local-ai / More important question`: `test_higher_priority_is_asked_next`
  - `local-ai / AI container fails`: `test_app_works_and_continues_after_a_failure`
  - `local-ai / Switched off`: `test_no_questions_when_switched_off`

## 3. Screen

- [ ] 3.1 Show the state with the switch and "Try it"; verify with Playwright tests in `e2e/tests/ai.spec.ts`:
  - `local-ai / Progress`: `shows how many questions are left`
  - `local-ai / Successful try`: `try it shows an answer and the time`
  - `local-ai / Try without the AI`: `try it says that the AI is not available`

## 4. Check the whole app

- [ ] 4.1 Change "Three Docker containers" to four in `CLAUDE.md`, and add the container, the download size and the memory to the README
- [ ] 4.2 Run all tests and the setup check, and walk through the scenarios in a browser
- [ ] 4.3 Update the running app; verify that the number of transactions and Ralf's choices are unchanged
