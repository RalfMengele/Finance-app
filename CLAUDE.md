# Finance App

A personal finance app that tracks Ralf's spending against budgets. It runs entirely on Ralf's PC.

## How we work together

- Specs come first. Write app code only for an OpenSpec change that Ralf has approved.
- **When something comes up during implementation that the approved spec does not cover, or where it makes sense to diverge from it (an edge case, for example), make a good assumption and keep going.** List each one in the end report so the specs can be updated:
  - what the spec says, or that it says nothing
  - what was built instead, and why
  - the spec change you suggest
- **One branch per feature.** Each OpenSpec change gets its own branch, named after the change. It holds the spec, the code and the archive step, and is merged into `main` once Ralf approves the result.
- Do not change an approved spec to match a divergence until Ralf agrees.
- **`openspec/project-management.md` is Ralf's overview.** Each feature has its name, a link and a description of two short sentences. Keep it current:
  - Planned: listed under "Road map" with a link to its concept, if there is one. No spec yet.
  - Next up: create the branch and write the spec there, in `openspec/changes/`. Add the branch name to the road map entry. Ralf reviews the spec before any code is written.
  - Done: once Ralf approves the result, archive the change on the branch so its spec moves to `openspec/specs/`, move the entry to "Done (specs)", then merge into `main`.

## Project rules

- **Local only.** The running app makes no connections to the internet: no cloud services, analytics, web fonts or CDN files. Downloading packages while building the containers is fine.
- **Three Docker containers:** frontend, backend and database. The app is reachable only from this PC.
- **Real bank data never enters Git.** Real exports go in `private/`, which Git ignores. Tests use invented data only.
- **Look at as little real data as possible.** When checking a real export, print column names and transaction types, not names, amounts or IBANs.
- **Never lose or guess money silently.** Anything the app cannot interpret is shown to the user. Store amounts as exact decimals, never as floating point.
- **The user has the last word.** A bucket Ralf picked is never overwritten by the model.
- Design for a PC browser. Phone layouts are not needed.

## Testing

- **Every feature has unit tests.** Backend features also have tests against a real test database.
- **Every frontend feature has Playwright tests** that are saved in the repository and cover its main flows.
- Before a feature is reported as done, all tests pass and Claude has walked through its spec scenarios in a real browser. The end report includes the results.
- Tests and browser checks use a separate database with invented data, never Ralf's real one.
