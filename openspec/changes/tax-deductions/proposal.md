# Proposal

## Why

Ralf wants every expense that may be deductible in Germany to be found automatically and shown in its own tab. The bank export alone cannot tell a work monitor from a games console. Receipts from Gmail and a review by the local AI close part of that gap.

## What Changes

- Add tax rules for each year, stored with the app: categories, limits, exclusions, a short rule in plain language and the official law text.
- Suggest a tax category for each payment that may be deductible, using the shop, the description and the linked receipts. The suggestions learn from Ralf's decisions.
- Let the local AI review the suggestions. It can comment, change them, ask questions and remove them. Every change can be undone.
- Add a Tax tab for each year with open suggestions, confirmed totals, limits and missing receipts, and an export.
- Add a tax profile and fields for home office days and commuting, which are not in the bank data.

Only Ralf confirms an expense. The app collects and adds up; it does not calculate the income tax or replace tax advice.

**Out of scope:** installing and running the local AI (own feature, see "Impact"), fetching receipts (change `gmail-receipts`), self-employment, joint tax returns, rental income, energy renovation of an own home (§ 35c), spreading expensive equipment over several years automatically, linking refunds to purchases, and sending anything to the tax office.

## Assumptions to confirm

1. **Years:** rules for 2025 and 2026 are included at the start. The rules for 2027 are added once the pending tax reform is decided. Years without rules show no suggestions.
2. **A payment counts in the year it was paid.**
3. **Better one suggestion too many:** a payment is suggested when a tax category has a confidence of at least 30%, compared with 50% for buckets.
4. **The AI changes only what Ralf has not decided.** For decided payments it may only comment. It never confirms.
5. **The AI reads the short rules, not the full law.** In trials with a small model, short rules led to 23 of 24 and 12 of 12 right answers, and the raw law text to 7 of 12. Ralf can open the law text from every comment.
6. **The AI also looks at close calls,** payments with a confidence of 10 to 29%, so that it can add what the rules missed. Looking at every payment would take too long on the PC.
7. **Commuting** counts days in the office and the one-way distance, entered once per year.

## Capabilities

### New Capabilities
- `tax-rules`: the yearly rules, limits and law texts
- `tax-suggestions`: the tax profile, finding deductible payments, and the user's decisions
- `tax-ai-review`: what the local AI may do with suggestions
- `tax-overview`: the Tax tab, its totals and the export

### Modified Capabilities

None.

## Impact

- **Needs `gmail-receipts` first,** for items and stored invoices. Without a receipt, suggestions rely on the shop and description.
- **Needs the feature "Local LLM set up" first,** which has no spec yet. This change only needs a local service that answers a question in a fixed format, whichever way it is hosted. If the AI is missing or switched off, everything except the review works.
- Adds a `tax` folder with the rules and law texts, and tables for the profile, suggestions and comments.
