# Status quo
- App: http://localhost:8420 ([how to start](../README.md))
- Your turn:
  - [ ] Review tests from specs and approve the merge
  - [ ] Review the [Gmail and tax concept](https://claude.ai/artifact/8ZXqcLrr78tEcj712PUj9G) and answer its questions
  - [ ] Confirm the road map order

# Done (specs)

**CSV import** ([spec](specs/transaction-import/spec.md))  
Loads a Trade Republic export and stores each transaction only once. Every transaction gets a label: Spending, Refund, Money in, Investing or Needs review.

**Transaction list** ([spec](specs/transaction-list/spec.md))  
Shows all transactions, with search and filters by date and label. Totals show spending, refunds and what is left after refunds.

**Local and offline** ([spec](specs/local-hosting/spec.md))  
The app runs only on your PC and makes no internet connections. Your data survives restarts and updates.

**Buckets and learning model** ([buckets](specs/buckets/spec.md), [suggestions](specs/bucket-suggestions/spec.md))  
Sorts each transaction into a bucket and shows the three best matches with confidence. It learns when you correct a bucket.

# Road map

**Checks on GitHub** (branch `github-checks`)  
GitHub runs all tests before a merge. It fails if they cover less than 80% of the code.

**Tests from specs** (branch `tests-from-specs`, [spec](changes/tests-from-specs/proposal.md))  
Every scenario in a spec has a test that names it. The test run fails if one is missing.

**Budgets and dashboard** ([idea](https://github.com/RalfMengele/Finance-app/blob/db7657391f8ca6a9496881a5db49a0f7a01fbc15/openspec/roadmap.md))  
Gives each bucket a budget for the year and shows where you are over. Uneven costs such as holidays can use the whole year's budget at any time.

**Connection to Gmail API** ([concept](https://claude.ai/artifact/8ZXqcLrr78tEcj712PUj9G))  
A separate helper on your PC fetches receipts when you import a CSV. The app itself stays offline.

**ML categorization with Gmail data** ([concept](https://claude.ai/artifact/8ZXqcLrr78tEcj712PUj9G))  
The learning model also uses what you bought, not only the shop name. It still works when there is no receipt.

**Local LLM set up** ([concept](https://claude.ai/artifact/L3DNCyFToCY2b8SivLM3qP))  
Runs a small AI model on your PC that starts with the app. It needs no internet once installed.

**Local LLM for low confidence categorizations** ([concept](https://claude.ai/artifact/L3DNCyFToCY2b8SivLM3qP))  
Looks at transactions the learning model is unsure about. It suggests a bucket, or a new one if none fits.

**Local LLM for tax deductible spending** ([concept](https://claude.ai/artifact/8ZXqcLrr78tEcj712PUj9G))  
Flags expenses you may be able to deduct and shows them in their own tab. The AI reviews and comments on them, and only you confirm.

**Refund matching** ([idea](https://github.com/RalfMengele/Finance-app/blob/db7657391f8ca6a9496881a5db49a0f7a01fbc15/openspec/roadmap.md))  
Links a refund to its purchase so both cancel out in the right bucket. Unclear matches are left for you to confirm.

**SonarQube**  
Shows test coverage and finds bugs and security problems in every pull request. It is free for public repositories and needs an account.
