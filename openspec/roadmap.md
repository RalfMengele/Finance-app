# Roadmap

Status: step 1 is done, step 2 is being built.

Each step is its own OpenSpec change, approved before it is built, and leaves a usable app.

| Step | Feature | What you can do afterwards |
|---|---|---|
| 1 | **Import Trade Republic CSV** (`import-trade-republic-csv`) | Start the app, load an export and see your transactions |
| 2 | **Buckets that learn** (`spending-buckets`) | Get a bucket suggestion for each transaction, correct it and add your own buckets. The model learns from your corrections |
| 3 | **Year budgets and dashboard** | See what you spent on what this year and where you are over budget |
| 4 | **Refund matching** | Have returned purchases cancel out in the right bucket and month |

Ralf moved the learning model ahead of budgets on 2026-12-25.

## Budgeting model: a year plan with two kinds of bucket

Every bucket gets a budget for the year. How it is judged depends on how the spending behaves.

| | Steady bucket | Flexible bucket |
|---|---|---|
| For | Groceries, eating out, transport | Holidays, gifts, insurance, electronics |
| Budget available | One twelfth more each month; what you don't use carries over | The whole year's amount from January |
| Over budget when | Spending so far is above the months' budget so far | Spending so far is above the whole year's budget |

**Holiday example:** the budget is €2,400 for the year. You book a €1,500 trip in February and spend nothing in March. The bucket shows €900 left and is not over budget. It turns red only when the year's total passes €2,400.

**Groceries example:** the budget is €4,800 for the year, or €400 a month. By the end of March €1,200 is available. If you have spent €1,290, the bucket is €90 over, even if March itself was cheap.

**Alternatives considered**

- *Fixed monthly budgets:* the February booking would look like a large overspend, which is the problem to avoid.
- *Sinking funds (the YNAB approach):* you set aside €200 a month for holidays. This works well when you save first and book later. A booking in February would still show as overspent, because only €400 would be set aside by then.
- *One yearly total for every bucket:* handles holidays, but you would notice overspending on groceries only late in the year.

To settle in step 3: whether anything left over, or overspent, moves into the next year. The draft assumption is that each year starts fresh.

## Notes for later steps

**Step 4, Refund matching.**
- In a real export, 32 of 33 card refunds carried the shop name. Matching uses shop name, amount and date. The rest can only be matched by amount and date, and will sometimes be uncertain.
- Clear matches are linked automatically. Uncertain ones are suggested for you to confirm. Partial refunds are supported.
- Until step 4, refunds are recognized and labelled but not linked to the purchase.
