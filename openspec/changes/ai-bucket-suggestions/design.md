# Design

## Context

After each import and each choice by Ralf, `backend/app/sorting.py` sorts every undecided transaction again. The change `local-ai` offers a waiting list and answers in a fixed format.

In a trial with 34 invented transactions, Qwen3.5 4B gave 33 right answers: 24 of 24 where a bucket fitted, 6 of 6 where none did, and 3 of 4 where the text did not show what was bought. Most shops in it are well known, so real transactions will be harder.

## Goals / Non-Goals

**Goals:**
- Fewer transactions marked Not sure, without hiding that the AI guessed.
- The order "Ralf, learning model, AI" holds at any time, whichever answer arrives last.

**Non-Goals:**
- A confidence for AI guesses. What a language model says about its own confidence is not reliable.

## Decisions

### The question about a bucket
The schema has a reason (at most 120 characters), an answer (one of Ralf's buckets, "none of these" or "cannot tell") and a name for a new bucket (at most 30 characters). The reason comes first, because the model then chooses after it has described the payment. Category codes are given in words from a list stored in the app; in the trial, the smaller 2B model made more mistakes with code numbers alone.

Descriptions and receipts are written by strangers and could contain instructions to the AI. The worst result is a wrong bucket or a strange proposal, because the schema allows nothing else.

### Finding earlier answers
The key of a question is made from the shared details of the transactions and the list of buckets offered. The amount is not part of it; the question uses the amount of the newest transaction. A new bucket changes the list and therefore the key. Existing AI guesses are kept anyway, so adding a bucket does not start everything again.

### Data model
- `transactions.bucket_source` gets the value `ai`, and a new column holds the reason.
- `bucket_proposals`: name, state (`open`, `accepted`, `dismissed`) and its transactions.

### Order of sorting
1. Ralf's choice.
2. The learning model, if it is at least 50% sure.
3. A stored AI answer that names a bucket.
4. General expenses, marked "Not sure".

The existing sorting applies this order each time, under its existing lock. The AI's answers are therefore not lost when the learning model sorts again. An answer that arrives late goes through the same order, so it cannot overwrite a newer choice.

### Where proposals appear
On the buckets page, above the list, with a count in the menu. There are no pop-ups.

## Risks / Trade-offs

- [The AI is confidently wrong] → Guesses are marked, can be filtered and never teach the learning model. A minimum quality is measured with the real model.
- [Too many proposals for new buckets] → Same names are combined and dismissed names do not return.
- [The import result counts Not sure before the AI has answered] → Its link opens the current list.
- [Invented transactions are easier than real ones] → Ralf judges a sample of real guesses before relying on them (task 5.2).
