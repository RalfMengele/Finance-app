# Design

## Context

The app runs as three containers without a route to the internet. Ralf's PC has an AMD Ryzen 7 7730U processor with 8 cores, 32 GB of memory and an AMD graphics chip, which Docker on Windows cannot pass to containers. The concept with the comparison of hosting options is at https://claude.ai/artifact/L3DNCyFToCY2b8SivLM3qP.

Trial on four cores of a rented server with 34 invented transactions:

| Model | Right | Time per question | Peak memory |
|---|---|---|---|
| Qwen3.5 2B | 25 | 3 s | 2.9 GB |
| Qwen3.5 4B | 33 | 7 s | 5.8 GB |
| Qwen3.5 9B | 31 | 13 s | 10.8 GB |

Not measured yet: the speed on Ralf's PC.

## Goals / Non-Goals

**Goals:**
- One way to ask the AI for all features.
- The AI is an addition: without it, the app works as before.

**Non-Goals:**
- Live answers while Ralf waits.
- Swapping models in the app. The model is set in the container's build file.

## Decisions

### llama.cpp in its own container
The container `ai` uses the official llama.cpp server image, pinned to one version. Ollama was the main alternative; it runs the same engine and adds management of several models, which the app does not need. Running the AI on Windows could use the graphics chip, but needs an opening from the closed network. If the speed test fails, this is the fallback, to be decided by Ralf.

The container is attached only to a new internal network that it shares with the backend. It has no published port, and its web page is turned off.

### Model file inside the image
The build downloads `Qwen3.5-4B-Q4_K_M.gguf` (2.7 GB, Apache 2.0) and checks its SHA-256 `00fe7986ff5f6b463e62455821146049db6f9313603938a70800d1fb69ef11a4`. The build fails if the file differs. The server runs with `--offline`.

### Settings of the server
Thinking is off (`--reasoning off`): a choice from a list does not need it, and writing out thoughts would take much longer. One question at a time (`-np 1`), a context of 8,192 tokens, temperature 0, and `--sleep-idle-seconds 300` to free memory. In the trial, memory fell from 5.8 GB to 0.24 GB, and a short question after that took under 3 seconds, including loading the model again. Limits for cores and memory are set in the Compose file; the number of threads follows the cores the container gets.

### A question is instructions, data and a JSON schema
`backend/app/ai.py` offers one function: `ask(instructions, data, schema)`. It uses llama.cpp's OpenAI-style interface with `response_format`, so the engine can only write text that fits the schema. The backend still checks the answer, because a cut-off answer can be incomplete.

Instructions come first and the transaction last, so that the engine can reuse the part it has already read.

### Waiting list in the database
`ai_jobs` holds the kind of question, a key chosen by the feature, the priority, the question, the state, the number of attempts and the answer. One worker in the backend takes the next question by priority, then age. A question with a known key is not asked again; the feature gets the stored answer. A question that was in progress during a restart is asked again.

The worker waits while the AI is not available and does not count that as an attempt.

### Tests use a fake AI
In the test setup, a small server with fixed answers takes the place of the `ai` container. Only the setup check and the speed test use the real model, because the image is about 3 GB and answers take seconds.

## Risks / Trade-offs

- [Ralf's PC is much slower than the trial] → Measured first (task 1.1). Above 30 seconds per question, stop and let Ralf decide about the fallback.
- [6 GB of memory is a lot next to other programs] → Only while working, limited to 8 GB, and the AI can be switched off.
- [The download location of the model disappears] → The checksum identifies the file, so any other source can be used. An image that is already built keeps working.
