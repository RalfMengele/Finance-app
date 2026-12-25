# Design

## Context

`backend/app/model.py` already accepts receipt text, but nothing supplies it. The change `gmail-receipts` stores receipts with their items (name, and price where found) and links them to payments. It raises one event, "receipt links changed", after each batch and after each change by Ralf.

A trial with today's model and invented orders showed three problems:

| Case | Today's model | With the decisions below |
|---|---|---|
| One choice of Pets for dog food, then coffee from the same marketplace | Pets, 92% | Pets, 29%: Not sure |
| "Lebensmittel Paket" from a marketplace, no choices yet | Shopping, 92% | Groceries, 92% |
| Four different items chosen as Pets in one shop, then an unfamiliar item | not tried | Pets, 56% |

After 15 choices at one marketplace, 11 of 15 new orders went to the right bucket with receipts and none to a wrong one. Without receipts, none could be sorted. The data and the wording were invented for the trial, so real orders will do worse.

## Goals / Non-Goals

**Goals:**
- One model for payments with and without receipts.
- No change for payments without a receipt.

**Non-Goals:**
- Reading or matching receipts.
- Understanding that two different words mean similar things, such as "Napf" and "Hundefutter". That is a job for the local AI.

## Decisions

### Shop signals count half when there are items
For a payment with item names, the shop name, description and category code get weight 0.5, and the item words get weight 2. In the trial, 0.3 made specialist shops unsure about new items, and 0.6 let one choice decide for the whole marketplace. The final values are set with the tests.

### Each choice with a receipt is learned twice
Once with its items, and once as if it had no receipt. Without the second example, a choice would teach little about later payments to the same shop that have no receipt.

### Starter words also count as item words
The words in `backend/app/starter.py` are added as examples for item names too. Otherwise items mean nothing to the model until Ralf's first choices.

### Choosing the item
A function outside the model turns the linked receipts into the text it reads:
1. If at least one receipt has a price for every item and all these prices are in the same currency, use the most expensive item of these receipts. Two items with the same highest price are both used.
2. Otherwise, use the item names of all linked receipts, each name once.
3. Without item names, the payment counts as having no receipt.

The items used are stored with the suggestions, so that the transaction view shows what the model really read.

### Sorting after receipt changes
The backend handles the event by running the existing sorting once, in one database transaction and under the same lock as an import. Everything is sorted again, not only the affected payments, because a receipt on a payment Ralf decided on also changes what the model learned.

## Risks / Trade-offs

- [The most expensive item may not describe the order] → The transaction view shows the item, and Ralf can choose another bucket.
- [Applying a choice to a whole marketplace teaches the model wrong items] → Unchanged from today: the app shows how many payments are affected first.
- [An unfamiliar item at a marketplace ends up in Not sure more often than today] → Intended: today's confidence is wrong there.
- [Learning each choice twice takes longer] → Training and sorting took about half a second in the trial with 10,000 payments, 3,000 receipts and 1,000 choices. A test keeps the three-second limit.
- [The import result counts Not sure before receipts arrive] → Its link opens the current list.
