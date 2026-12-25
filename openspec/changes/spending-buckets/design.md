# Design

## Context

The backend is Python with FastAPI and PostgreSQL (see the archived change `import-trade-republic-csv`). The import stores all original columns, including the merchant category code (MCC) that most card payments carry. In the real export, transfers and direct debits have no MCC, so the model also needs names and descriptions.

## Goals / Non-Goals

**Goals:**
- One model for the first day and for later, so that behavior does not jump at some number of corrections.
- A single correction has a visible effect.

**Non-Goals:**
- Storing receipts. The Gmail change decides how receipt text is stored; only the model's input is prepared here.
- A setting for the threshold.

## Decisions

### Logistic regression on text, MCC, type and amount
scikit-learn's logistic regression is trained on:
- letter sequences and words from the name, description and receipt text, so that similar names help each other
- the exact shop name, so that one correction is enough for that shop
- the MCC, the transaction type, whether it is a refund, and the rough size of the amount

It gives a probability for each bucket, which is the confidence shown. Naive Bayes was considered, but its probabilities are usually far too extreme to be shown as a confidence. A large language model is too heavy for this step and would be a separate, unapproved feature.

### Starter examples instead of rules
General knowledge is written as invented training examples: "MCC 5411 is Groceries", "Miete is Housing". They are trained together with the user's choices, which weigh several times more. The user's choices therefore gradually override them. Each default bucket has a fixed key, so renaming it keeps its starter examples. The starter examples of a deleted bucket are left out.

### Train from the database every time
Training takes a fraction of a second at this size. The model is trained again for each import, choice and bucket change, and is not saved as a file. This rules out a model that does not match the data. The new bucket, the training and the re-sorting happen in one database transaction, protected by the same lock as an import.

### Data model
- `buckets`: name, `kind` (normal, general, not_spending) and `starter_key`.
- `transactions` gets `bucket_id`, `bucket_source` (`user`, `model` or `unsure`) and `suggestions` (up to three bucket ids with confidence).

The user's choices are the training data; there is no separate table for them.

### Sort stored transactions at start
The backend sorts all undecided transactions when it starts. This covers transactions from before this feature and improvements to the starter examples in later versions.

## Risks / Trade-offs

- [The confidence is an estimate and can be off, especially early] → A test measures accuracy and confidence on invented data. The app marks unsure transactions so they are easy to check.
- [A correction can move other transactions in a way Ralf does not expect] → The app says how many moved, and Ralf's own choices never move.
- [Shops such as Amazon sell everything] → Different choices for one shop lower the confidence, so these payments go to Not sure. Receipts are meant to solve this later.
- [scikit-learn makes the backend image larger] → Accepted; it is downloaded once.
