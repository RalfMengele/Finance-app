# Proposal

## Why

Two planned features need a language model on Ralf's PC: sorting transactions the learning model is not sure about, and reviewing tax suggestions. This change sets the model up once for both.

## What Changes

- Add a fourth container, `ai`, with llama.cpp and the model Qwen3.5 4B. It starts and stops with the app and has no internet access.
- Give the backend one way to ask it: instructions and data in, an answer in a fixed format out.
- Ask in the background, one question at a time, from a list that survives a restart.
- Show the state of the AI in the app, with a switch to turn it off and a "Try it" button.

After this change the AI runs, but it does not touch any transaction yet.

**Out of scope:** sorting transactions (change `ai-bucket-suggestions`), the tax review (change `tax-deductions`), a chat with the AI, training it, using the graphics chip, and choosing between models in the app.

## Assumptions to confirm

1. **The AI gets half of the PC's processor cores,** so that the PC stays usable. Answers take longer in return.
2. **It may use up to 8 GB of memory while it works,** and frees it after five idle minutes. The PC has 32 GB.
3. **Slowest acceptable speed: 30 seconds per question.** If Ralf's PC is slower, Ralf decides how to continue.

## Capabilities

### New Capabilities
- `local-ai`: running the AI with the app, offline, and asking it questions

### Modified Capabilities
- `local-hosting`: the app has four containers instead of three

## Impact

- The first build downloads about 3 GB more. Running needs no internet.
- The rule "Three Docker containers" in `CLAUDE.md` changes to four.
- `ai-bucket-suggestions` and `tax-deductions` need this change first.
