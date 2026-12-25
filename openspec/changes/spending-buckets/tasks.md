# Tasks

## 1. Model

- [ ] 1.1 Add scikit-learn and the starter examples; verify with a test that every starter example belongs to a default bucket and that no MCC is listed twice for one bucket
- [ ] 1.2 Implement features, training and the top three suggestions with confidence; verify with tests for first import, same shop, similar name, mixed shop and receipt text
- [ ] 1.3 Measure accuracy and confidence on invented transactions before and after corrections; verify with a test that sets minimum values

## 2. Buckets and sorting

- [ ] 2.1 Add the buckets table, default buckets and transaction columns by migration; verify that stored transactions from before keep all values and get a bucket at start
- [ ] 2.2 Implement sorting with threshold, General expenses and the Not spending rule, and run it at import; verify with tests for each scenario
- [ ] 2.3 Add endpoints to list, add, rename and delete buckets; verify with tests for duplicates, fixed buckets and deleting with choices
- [ ] 2.4 Add the endpoint to choose a bucket, for one transaction or a whole shop, and to undo it; verify with tests that the user's choices never move
- [ ] 2.5 Add bucket filters and leave Not spending out of the totals; verify with tests

## 3. Screens

- [ ] 3.1 Show bucket, confidence and Not sure in the list, with the bucket filter; verify with Playwright tests
- [ ] 3.2 Add the bucket choice with three suggestions, all buckets, whole shop and undo to the transaction dialog; verify with Playwright tests
- [ ] 3.3 Add the buckets page; verify with Playwright tests for add, rename, duplicate and delete
- [ ] 3.4 Show the sorting result after an import with a link to Not sure; verify with a Playwright test

## 4. Check the whole app

- [ ] 4.1 Verify that a choice is confirmed within three seconds with 10,000 transactions
- [ ] 4.2 Run all tests and the setup check, and walk through the scenarios in a browser with invented data
- [ ] 4.3 Update the running app; verify that all stored transactions are still there and look only at counts per bucket
