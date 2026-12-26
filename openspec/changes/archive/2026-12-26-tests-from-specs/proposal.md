# Proposal

## Why

OpenSpec writes testable scenarios, but nothing makes sure that each one gets a test. Ralf cannot see whether a scenario was missed.

## What Changes

- Every test names the scenarios it covers. A script lists scenarios without a test, and the test run fails if there are any.
- The rules for planning and building a change say that each scenario gets a test, and that the test is written first.
- Scenarios that had no test, or only part of one, get one.
- Three things the app already does are added to the specs.

**Out of scope:** new app features. The app itself does not change.

## Assumptions to confirm

These three describe what the app does today. Ralf can drop or change any of them.

1. **Confidence is rounded before the 50% limit applies,** so 49.6% counts as 50%.
2. **"Same shop" ignores capital letters and extra spaces.** Payments without a name are never treated as one shop.
3. **Links to "Not sure" or to a bucket show all years,** not only the current one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `bucket-suggestions`: rounding before the limit
- `buckets`: what counts as the same shop
- `transaction-list`: the period shown after following a link to a bucket

## Impact

Adds `scripts/check-scenarios.mjs`, which `scripts/test.mjs` runs first. Changes tests, `CLAUDE.md`, `README.md` and `openspec/config.yaml`.
