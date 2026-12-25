# Spec Delta

## Purpose

Uses the local AI for transactions the learning model is not sure about, and proposes new buckets when none fits, while the user keeps the last word.

## ADDED Requirements

### Requirement: Ask the AI about unsure transactions
The system SHALL ask the AI about each Spending or Refund transaction that the learning model has marked Not sure, and SHALL NOT ask it about others. These questions SHALL have priority over other questions to the AI. Transactions with the same shop, description, category code, payment type and receipt items SHALL share one question.

#### Scenario: After an import
- **WHEN** an import adds 20 transactions and the learning model is not sure about 3 of them, each from a different shop
- **THEN** the AI is asked 3 questions without another action

#### Scenario: Several payments to one shop
- **WHEN** 10 unsure transactions differ only in date and amount
- **THEN** the AI is asked once and its answer applies to all 10

#### Scenario: Same shop in a later import
- **WHEN** the AI has answered for a shop and a later import adds an unsure transaction with the same details
- **THEN** the earlier answer applies without another question

#### Scenario: Transactions from before this feature
- **WHEN** the app starts with this feature for the first time and stored transactions are marked Not sure
- **THEN** the AI is asked about them without another import

### Requirement: Give the AI what it needs
The system SHALL give the AI the shop name, the description, the meaning of the category code in words, the payment type, the amount, linked receipt items if there are any, and the user's current buckets. It SHALL NOT offer General expenses or Not spending as an answer.

#### Scenario: Category code in words
- **WHEN** an unsure card payment has the category code 5995
- **THEN** the question says "pet shops" and not only the number

#### Scenario: Bucket added by the user
- **WHEN** the user has added the bucket Pets
- **THEN** the next question offers Pets as an answer

### Requirement: Move transactions that fit a bucket
When the AI names one of the user's buckets, the system SHALL assign the transaction to it, mark it as "AI guess" instead of "Not sure", and show the AI's reason of at most one sentence. It SHALL NOT show a confidence for an AI guess.

#### Scenario: Bucket fits
- **WHEN** the AI answers Eating out for an unsure payment to "Lieferdienst Nord"
- **THEN** the payment is in Eating out, marked "AI guess"
- **AND** opening it shows the reason and the three suggestions of the learning model

#### Scenario: AI cannot tell
- **WHEN** the AI answers that it cannot tell what a payment was for
- **THEN** the payment stays in General expenses and is marked "Not sure"

#### Scenario: Find AI guesses
- **WHEN** the user filters the list by "AI guess"
- **THEN** only transactions sorted by the AI are shown

### Requirement: The user and the learning model come first
The AI SHALL NOT change a bucket the user chose. When the learning model has a confidence of at least 50% for a transaction, its bucket SHALL replace the AI guess. An AI guess SHALL NOT teach the learning model until the user chooses its bucket.

#### Scenario: User decides while the AI is thinking
- **WHEN** the user chooses Gifts for a payment while the AI is working on it, and the AI then answers Shopping
- **THEN** the payment stays in Gifts

#### Scenario: Learning model becomes sure
- **WHEN** a payment is an AI guess for Leisure, and the user's choices make the learning model 80% sure of Health and care
- **THEN** the payment is in Health and care and no longer marked "AI guess"

#### Scenario: Learning model stays unsure
- **WHEN** the learning model sorts again and is still not sure about a payment with an AI guess
- **THEN** the payment keeps its AI guess

#### Scenario: AI guess does not teach
- **WHEN** the AI has sorted 5 payments to a shop into Leisure and the user has chosen nothing
- **THEN** the suggestions of the learning model are the same as before

#### Scenario: User accepts an AI guess
- **WHEN** the user chooses the bucket that the AI guessed
- **THEN** the payment counts as the user's choice and teaches the learning model

### Requirement: Propose a new bucket
When the AI answers that no bucket fits, the transaction SHALL stay in General expenses, marked "Not sure", and the system SHALL show a proposal with a short bucket name. Proposals with the same name, regardless of upper or lower case, SHALL be shown as one, with the number of transactions and their total. The system SHALL NOT create a bucket without the user.

#### Scenario: No bucket fits
- **WHEN** the AI proposes "Pets" for 2 payments to a pet shop and "pets" for 1 payment to a vet
- **THEN** the app shows one proposal "Pets" with 3 transactions and their total
- **AND** no bucket Pets exists yet

#### Scenario: Accept a proposal
- **WHEN** the user unticks 1 of 3 transactions and accepts the proposal "Pets"
- **THEN** the bucket Pets exists, and the 2 ticked transactions are in it as the user's choice
- **AND** the learning model learns from them

#### Scenario: Accept under another name
- **WHEN** the user changes the name from "Pets" to "Dog" before accepting
- **THEN** the bucket is created as Dog

#### Scenario: Use an existing bucket instead
- **WHEN** the user selects Leisure for the proposal "Hobbies"
- **THEN** its ticked transactions move to Leisure as the user's choice, and no bucket is created

#### Scenario: Dismiss a proposal
- **WHEN** the user dismisses the proposal "Pets"
- **THEN** it disappears, its transactions stay in General expenses, and the name is not proposed again

#### Scenario: Name of an existing bucket
- **WHEN** the AI proposes the new bucket "groceries" and Groceries exists
- **THEN** the answer counts as an AI guess for Groceries

### Requirement: Ask again when something changed
The system SHALL ask the AI again about undecided, unsure transactions when a bucket is added, when the bucket of an AI guess is deleted, and when a receipt is linked or removed. For an added bucket it SHALL ask only about transactions without an AI guess.

#### Scenario: New bucket
- **WHEN** the user adds Education and 4 unsure transactions with different shops have no AI guess
- **THEN** the AI is asked about these 4 again, with Education as a possible answer

#### Scenario: Bucket deleted
- **WHEN** the user deletes a bucket that holds an AI guess
- **THEN** the transaction goes to General expenses, marked "Not sure", and the AI is asked about it again

#### Scenario: Receipt arrives later
- **WHEN** a receipt is linked to a transaction that the AI could not sort
- **THEN** the AI is asked about it again with the receipt items

### Requirement: Good enough to move transactions
The AI SHALL be measured with at least 60 invented transactions before it may move real ones: at least 85% right answers overall, and at most 5% of all transactions moved to a wrong bucket. Payments that do not show what was bought SHALL be part of the measurement.

#### Scenario: Measure the real model
- **WHEN** the real model sorts the invented transactions
- **THEN** both values are reached
