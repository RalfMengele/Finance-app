# Tasks

## 1. Check the format and set up the containers

- [x] 1.1 Write a script that prints only the column names and the count of each category, type, asset class and amount sign in an export. Run it on Ralf's export in `private/`; verify that the columns match the spec, and list any differences or unknown types for Ralf
- [x] 1.2 Create the frontend, backend and database containers with pinned versions, health checks and a data volume; verify that one command starts all three and the page loads at the local address
- [x] 1.3 Set up the two networks, local-only port and Content Security Policy; verify with a script that no container can reach an internet address and that only `127.0.0.1` is bound
- [x] 1.4 Write README instructions for building, starting, stopping and data storage; verify by following them from a clean checkout
- [x] 1.5 Set up pytest, Vitest and Playwright with a separate test database; verify that one command runs all three and leaves the normal app's data unchanged

## 2. Import

- [x] 2.1 Create an invented CSV fixture covering every label, a foreign payment, a refund, an unknown type and invalid rows; verify that Git tracks it and that it contains no real data
- [x] 2.2 Add the database tables by migration; verify that a test stores and reads back exact decimal values
- [x] 2.3 Implement file checks and row parsing; verify with tests for each rejection and invalid-row scenario
- [x] 2.4 Implement totals and labels; verify with a test for each label scenario and both total scenarios
- [x] 2.5 Implement duplicate and conflict detection and the all-or-nothing save; verify with tests for overlapping exports, changed rows, repeated rows and a database failure
- [x] 2.6 Add the upload endpoint and result counts; verify with a test that the counts add up to the rows in the file

## 3. Transaction list

- [x] 3.1 Add the list endpoint with filters, search, paging and totals; verify with tests for combined filters and the purchase-and-refund total
- [x] 3.2 Build the import screen with its result, conflicts and errors; verify with Playwright tests for a valid, a mixed and a rejected file
- [x] 3.3 Build the transaction list with filters, totals, details and empty states; verify with Vitest tests for formatting and missing names, and Playwright tests for filters, details and empty states

## 4. Check the whole app

- [x] 4.1 Run the main flow as a Playwright test: start, import, filter, import an overlapping file, rebuild; verify that the data is complete and has no duplicates
- [x] 4.2 Load 10,000 invented transactions; verify that the list, search and filters respond within one second
- [x] 4.3 Record the browser's requests during the main flow; verify that all go to the local address
- [x] 4.4 Import Ralf's real export with Ralf; verify that the counts add up and review any Needs review rows
