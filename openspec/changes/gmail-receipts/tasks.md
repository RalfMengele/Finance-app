# Tasks

Each scenario gets a test that is written first and named after it, as described under "Testing" in `CLAUDE.md`. The file named with each task holds those tests. All emails in tests are invented, and a fake Google server on the PC replaces Google.

## 1. Check with real emails first

- [ ] 1.1 With Ralf, create the Google project, the label and the filter; verify that the helper can list labelled emails
- [ ] 1.2 Count how many labelled emails contain an amount, items or a PDF, printing only counts; adjust the matching rules if the assumptions do not hold

## 2. Helper

- [ ] 2.1 Connect, protect the key, disconnect; tests for the first three requirements of `gmail-connection` in `gmail-helper/tests/connect.test.mjs`
- [ ] 2.2 Fetch labelled emails into the shared folder; tests for "Fetch only labelled emails" and "Contact Google only" in `gmail-helper/tests/fetch.test.mjs`
- [ ] 2.3 Wait for requests and start with Windows; tests for `gmail-connection / Nothing asked`, `Helper starts later` and `Connection is lost during a fetch` in `gmail-helper/tests/watch.test.mjs`

## 3. Receipts in the backend

- [ ] 3.1 Add the tables by migration; verify that stored transactions keep all values
- [ ] 3.2 Read emails and PDF files; tests for "Store emails as receipts" in `backend/tests/test_receipts.py`
- [ ] 3.3 Match, and keep the user's decisions; tests for "Link clear matches", "Ask about unclear matches" and "The user decides on links" in `backend/tests/test_receipt_matching.py`
- [ ] 3.4 Ask the helper after an import and read its status; tests for `gmail-connection / Import starts a fetch`, `Content of the request` and `Helper is not running` in `backend/tests/test_receipt_fetch.py`
- [ ] 3.5 Raise "receipt links changed" once per batch; verify with a test that names the affected transactions
- [ ] 3.6 Delete receipts; test for `receipts / Delete a private email` in `backend/tests/test_receipts.py`

## 4. Screens

- [ ] 4.1 Add the Receipts page with the connection state and the three lists; tests for "Show the state of the connection" and `receipts / Result of a fetch` in `e2e/tests/receipts.spec.ts`
- [ ] 4.2 Show receipts in the transaction list and details; tests for `receipts / Open a transaction with a receipt` and `Email with a picture and a script` in `e2e/tests/receipts.spec.ts`

## 5. Check the whole app

- [ ] 5.1 Update `scripts/check-setup.mjs` and its test run; verify that `local-hosting` still holds with the shared folder
- [ ] 5.2 Add the exception to `CLAUDE.md`, and the Google setup and the commands to `README.md`
- [ ] 5.3 Run all tests and walk through the scenarios in a browser with invented data

## Manual checks

- `gmail-connection / Successful sign-in` with the real Google page, because Google does not allow automated sign-ins. The automated test uses the fake server.
