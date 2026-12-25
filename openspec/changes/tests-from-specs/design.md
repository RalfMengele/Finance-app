# Design

## Decisions

**A comment above the test names the scenario,** for example `# Scenario: buckets / Add a bucket`. One test can cover several scenarios, and one scenario can have several tests. Putting the scenario into the test's name was the alternative, but it allows only one scenario per test.

**The check reads files and needs no packages.** It covers the finished specs and the changes being built, and it also reports names that no longer match a scenario. A comment counts only directly above a test, so a skipped or deleted test does not count.

**Manual checks need a reason in writing.** If a scenario cannot be tested automatically, it is listed in `openspec/manual-checks.md` as `- <spec> / <scenario>: what to do`. The file does not exist while no scenario needs it.

## Limits

The check proves that a test claims to cover a scenario, not that it does so well. Comparing the two stays part of the review before a change is archived.
