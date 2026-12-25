# Design

## Context

Transactions have a shop name, description, merchant category code (MCC) and, after `gmail-receipts`, linked receipts with items and text. `bucket-suggestions` already has a model that learns from Ralf's choices. The concept with the legal sources is linked in `openspec/project-management.md`.

## Goals / Non-Goals

**Goals:**
- Ralf can see why something was suggested and which rule applies.
- Law and arithmetic never depend on what a language model says.
- New tax years need new files, not new code.

**Non-Goals:**
- A tax return, or a statement on how much tax Ralf gets back.

## Decisions

### Rules as one file per year
`tax/2026/rules.yaml` holds, for each category: the section of the law, limits, MCCs and words that point to it, exclusions, the short rule for the AI, the form of the tax return, a source link and the date it was checked. `tax/2026/law/` holds the matching sections of the Income Tax Act as text with the date of that version. Laws are free of copyright (§ 5 UrhG).

Categories and the main 2026 values, checked on 23 December 2026:

| Category | Section | Limit |
|---|---|---|
| Work expenses | § 9 | count above the €1,230 allowance (§ 9a) |
| Phone and internet | § 9 | 20% of the bill, at most €20 a month, without own records |
| Union dues | §§ 9, 9a | in addition to the €1,230 |
| Household services | § 35a | 20% of labour cost, at most €4,000 |
| Craftsmen | § 35a | 20% of labour cost, at most €1,200 |
| Donations | § 10b | at most 20% of income |
| Party donations | § 34g | 50%, at most €1,650 |
| Childcare | § 10 | 80%, at most €4,800 per child |
| Health costs | § 33 | the part above the reasonable burden |
| Insurance | § 10 | €1,900 shared with health insurance |

Not paid from the account: home office days (€6, at most €1,260) and commuting (€0.38 per km one way for each office day, at most €4,500 without an own car). The 2025 values and all exclusions are checked again when the files are written.

### Suggestions with the existing kind of model
The tax model works like the bucket model: starter examples come from the rules file, and Ralf's decisions weigh more. It is separate, because a tax category is independent of the bucket. Receipt text is used from the start. Exclusions from the rules file are applied after the model and always win.

### The AI proposes, normal code decides what is allowed
The backend sends one payment at a time with its receipt items, the current suggestion, the profile and the short rules of that year. The answer must fit a fixed format: one of the allowed actions, a category from the list, a section from the rules file, and a comment of up to 300 characters. The backend then checks the answer against the rules in `tax-ai-review` and ignores anything else.

Emails are written by strangers, so receipt text could contain instructions to the AI. The fixed format, the checks and the fact that only Ralf confirms limit what these can do.

Reviews run in the background, one at a time, and start after matching receipts so that a payment is not reviewed twice.

### Data model
- `tax_profile` and `tax_year_entries`: profile, home office days, office days, distance.
- `tax_items`: transaction, year, category, status, source (`rules`, `ai`, `user`), counted amount, receipt state.
- `tax_events`: every change and comment with its author and the earlier value. "Undo" uses this.

## Risks / Trade-offs

- [The law or a limit in a rules file is wrong or out of date] → Each value has a source and a check date, which the tab shows. New years are added on purpose, never assumed from the year before.
- [A small AI model makes confident mistakes] → In the trial it called contents insurance deductible against the rule it was given. Exclusions and limits are therefore code, and AI changes are marked and can be undone.
- [Too many suggestions are annoying] → Decisions apply to a whole shop with one click, and the model learns from rejections.
- [Trial results come from invented payments] → Before the review is switched on, run it on Ralf's PC and let Ralf judge a sample.
