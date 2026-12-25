# Tasks

- [x] 1.1 Add the script that compares scenarios with tests; verify with its own tests and by running it on this repository
- [x] 1.2 Run it at the start of the test run; verify that a missing scenario makes the run fail
- [x] 2.1 Name the covered scenarios above all existing tests; verify that the script lists only real gaps
- [x] 2.2 Write tests for scenarios without one, and complete those that cover only part; verify that the script reports none
- [x] 2.3 Add tests for the three spec additions:
  - `bucket-suggestions / Just below the limit`: `test_confidence_is_rounded_before_the_limit`
  - `buckets / Shop name written differently`: `test_whole_shop_leaves_earlier_choices`
  - `buckets / Payments without a name`: `test_transactions_without_a_name_are_not_one_shop`
  - `transaction-list / Open a bucket from another page`: `links to a bucket or to Not sure show all years`
- [x] 3.1 Add the rules to `CLAUDE.md`, `README.md` and `openspec/config.yaml`; verify that OpenSpec accepts the configuration
- [x] 3.2 Run all tests and the setup check
