# Roadmap

Status: step 1 is being built.

Each step is its own OpenSpec change, approved before it is built, and leaves a usable app.

| Step | Feature | What you can do afterwards |
|---|---|---|
| 1 | **Import Trade Republic CSV** (`import-trade-republic-csv`) | Start the app, load an export and see your transactions |
| 2 | **Buckets** | Sort transactions into default buckets, add your own, and assign all payments to one merchant at once |
| 3 | **Year budgets and dashboard** | See what you spent on what this year and where you are over budget |
| 4 | **Smart categorization** | Get bucket suggestions that learn from your corrections |
| 5 | **Refund matching** | Have returned purchases cancel out in the right bucket and month |

Buckets come before the model because your first manual choices are what it learns from.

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

**Step 2, Buckets.** Draft defaults: Groceries, Eating out, Housing, Utilities and internet, Transport, Health, Insurance, Shopping, Leisure, Subscriptions, Holidays, Gifts, and General expenses. Transfers to your own accounts can be marked as not spending.

**Step 4, Smart categorization.**
- Each transaction shows its three most likely buckets, each with a confidence score. The first is assigned.
- Below a confidence threshold, the transaction goes to General expenses and still shows the three suggestions.
- Assumption: "confidence intervals" means a percentage for each suggested bucket, not a statistical range.
- Correcting a bucket teaches the model. It never changes a bucket you set yourself.
- The model is small and trains on your PC. Before it has enough of your corrections, it starts from the merchant category code that card payments carry.

**Step 5, Refund matching.**
- According to a third-party description of the export, card refunds arrive without a merchant name. Matching must therefore rely on amount, date and description, and will sometimes be uncertain.
- Clear matches are linked automatically. Uncertain ones are suggested for you to confirm. Partial refunds are supported.
- Until step 5, refunds are recognized and labelled but not linked to the purchase.
