# Finance App

Tracks personal spending from Trade Republic exports. It runs entirely on your PC and makes no internet connections.

[Start](#start) · [Your data](#your-data) · [Architecture](#architecture) · [Spec-driven development](#spec-driven-development) · [Tests](#tests)

## Start

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/), and it must be running. In this folder:

```powershell
docker compose up -d --build
```

Then open <http://localhost:8420>. The first start needs internet to download the building blocks and takes a few minutes. Later starts work offline without `--build`.

The app starts again by itself whenever Docker Desktop starts, until you stop it:

```powershell
docker compose down
```

## Your data

Transactions are stored in the Docker volume `finance-app_db-data` on this PC and stay there when you stop, update or rebuild the app.

**`docker compose down -v` deletes them**, and so does removing the volume in Docker Desktop. Keep your exports: importing them again restores the transactions, but not your buckets and the choices you made.

Put real exports in `private/`. Git ignores that folder.

## Architecture

### Containers

```mermaid
flowchart LR
    browser["Browser"]
    subgraph docker["Docker on your PC"]
        frontend["<b>frontend</b><br/>nginx, React"]
        backend["<b>backend</b><br/>FastAPI, scikit-learn"]
        db[("<b>db</b><br/>PostgreSQL")]
        frontend -->|"/api"| backend
        backend -->|SQL| db
    end
    browser -->|"localhost:8420"| frontend
```

- **Reachable only from this PC:** the port is bound to `127.0.0.1`, and nginx rejects API requests from other websites.
- **No internet:** `backend` and `db` are on an internal Docker network. `frontend` removes its internet route at start, or does not start.

### Import

```mermaid
flowchart TD
    csv["CSV export"] --> parse["Read rows<br/><code>parser.py</code>"]
    parse --> label["Label by type and sign<br/><code>labels.py</code>"]
    label --> known{"Transaction ID<br/>already stored?"}
    known -->|no| save["Store<br/><code>importer.py</code>"]
    save --> sort["Sort spending and refunds into buckets<br/><code>sorting.py</code>, <code>model.py</code>"]
    known -->|"yes, same values"| skip["Skip"]
    known -->|"yes, other values"| report["Report, keep stored version"]
    parse -->|unreadable row| unread["Report, do not store"]
```

An import is one database transaction: if it fails, nothing is stored.

### Learning model

A logistic regression suggests three buckets with a confidence, based on shop name, description, merchant category code, payment type and amount.

| Situation | Bucket |
| --- | --- |
| You chose one | Your choice, never overwritten |
| Best suggestion is at least 50% sure | That suggestion |
| Otherwise | General expenses, marked as unsure |

It assigns "Not spending" only to recipients you have put there before. It starts with built-in examples (`starter.py`) and retrains after each import with new transactions, each choice, each deleted bucket and each app start.

### Data model

```mermaid
erDiagram
    imports ||--o{ transactions : adds
    buckets |o--o{ transactions : groups
    imports {
        bigint id PK
        text file_name
        timestamptz imported_at
    }
    transactions {
        bigint id PK
        text transaction_id UK "from Trade Republic"
        date date
        numeric total "exact decimal"
        text label "spending, refund, money_in, investing, needs_review"
        bigint bucket_id FK "spending and refunds only"
        text bucket_source "user, model, unsure"
        json suggestions "top 3 with confidence"
        json raw "original CSV row"
    }
    buckets {
        bigint id PK
        text name
        text kind "normal, general, not_spending"
    }
```

Main columns only. The full tables are in [models.py](backend/app/models.py).

## Spec-driven development

The spec is agreed before any code is written, and the code is checked against it. We use [OpenSpec](https://github.com/Fission-AI/OpenSpec), with Claude writing the specs and the code.

```mermaid
flowchart LR
    spec["Write spec"] --> review(["Ralf approves<br/>the spec"])
    review --> build["Write code<br/>and tests"]
    build --> check(["Ralf approves<br/>the result"])
    check --> archive["Archive spec,<br/>merge to main"]
```

Each feature is one change in `openspec/changes/<name>/`, on a branch with the same name:

| File | Content |
| --- | --- |
| `proposal.md` | Why, what, and what is out of scope |
| `specs/*/spec.md` | Requirements, each with testable scenarios |
| `design.md` | Technical decisions |
| `tasks.md` | Implementation steps |

- **Source of truth:** [openspec/specs](openspec/specs) describes what the app does today. Archiving a change updates it.
- **Gaps in a spec:** Claude makes a sensible assumption, continues and reports it. An approved spec changes only when Ralf agrees.
- **Done means:** all tests pass, and Claude has walked through the spec scenarios in a real browser.

Working rules: [CLAUDE.md](CLAUDE.md). Status and road map: [project-management.md](openspec/project-management.md).

## Tests

These need [Node.js](https://nodejs.org) as well as Docker. They use invented data in separate containers and never touch your transactions.

```powershell
node scripts/test.mjs
```

Runs the backend, frontend and browser tests. Add `pytest`, `vitest` or `playwright` to run only that part.

```powershell
node scripts/check-setup.mjs
```

Checks that no container can reach the internet, that only this PC can open the app, and that data survives a rebuild.

```powershell
node scripts/describe-export.mjs private/Transaktionsexport.csv
```

Prints the columns and transaction types of an export, without names, amounts or IBANs. Useful when Trade Republic changes the format.
