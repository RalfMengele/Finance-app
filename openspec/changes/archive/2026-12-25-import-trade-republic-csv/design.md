# Design

## Context

The repository has no code yet. See proposal.md for the motivation and specs/ for the required behavior. The PC runs Windows 11 with Docker Desktop; Python is not installed on it, so backend tests run in containers.

## Goals / Non-Goals

**Goals:**
- A small base that steps 2 to 5 of the roadmap can extend without restructuring.
- Offline behavior enforced by the setup, not only by careful coding.

**Non-Goals:**
- A general import framework for several banks.
- Tables or fields for buckets, budgets or the model. Later changes add them by migration.

## Decisions

### Python backend with FastAPI
The categorization model in step 4 will use scikit-learn, so a Python backend can train and run it directly. A Node backend was considered, but it would need a second service for the model.

### PostgreSQL database
It has an exact decimal type and runs as its own container, as Ralf asked. SQLite would be simpler but is a file inside the backend, not a separate container. Schema changes use Alembic migrations, which run when the backend starts.

### React and TypeScript frontend, served by nginx
The dashboard in step 3 needs interactive charts. nginx serves the built files and forwards `/api` to the backend, so the browser talks to one address only. Server-rendered pages were considered, but they suit the dashboard and quick relabelling less well.

### Two Docker networks
- `internal` connects all three containers and is marked `internal: true`, which blocks outside access. The backend and database are only on this network.
- `edge` holds only the frontend, because Docker does not publish ports from an internal network. Its port is bound to `127.0.0.1`. Turning off IP masquerading did not stop outbound connections on Docker Desktop, so the container removes its default route when it starts, before it gives up administrator rights. If that fails, it does not start.
- nginx sends a Content Security Policy that allows only the app's own address. Fonts and scripts are bundled.

`scripts/check-setup.mjs` tests the outbound block on all containers.

nginx also refuses requests that another website sends through the browser, and requests for any host name other than `localhost` and `127.0.0.1`.

### Data model
- `imports`: file name, time and the four result counts.
- `transactions`: `transaction_id` (unique), the date, category, type, name, description, amount, fee, tax, total, label, a reference to the import, and `raw`, a JSON copy of all original columns as text. Amounts use `NUMERIC`.

The uploaded file itself is not kept. `raw` allows labels to be recalculated later without another upload.

### Import flow
1. Check the size, encoding and header.
2. Parse every row with Python's `csv` and `Decimal`, and collect row errors.
3. Compare ids with the database and with earlier rows of the same file.
4. Insert new rows and the import record in one database transaction.

A repeated row inside a file is treated like one that is already stored. A changed row is detected by comparing the original columns that both exports contain, with numbers compared by value, so `-5.0` equals `-5.00`.

### Labels from one table
One backend module maps category, type, asset class and amount sign to a label. Anything not in it becomes Needs review. This makes new Trade Republic types a small change.

### Tests at three levels
pytest covers the backend, including tests against a real PostgreSQL test database. Vitest covers frontend logic such as formatting. Playwright tests cover the main flows in a browser. Tests run as a separate Docker Compose project with its own data volume, so they cannot touch real transactions.

## Risks / Trade-offs

- [The CSV layout comes from unofficial notes] → Task 1.1 checks a real export first. Columns are found by name, and unknown types are shown, not dropped.
- [Trade Republic changes the format] → Missing columns produce a clear message and nothing is stored.
- [The outbound block on the frontend container does not work on Docker Desktop] → Task 1.3 tests it early. If it fails, the implementation needs another way to block it, and the end report says so.
- [Transfers to own accounts inflate spending] → Known limit until step 2, stated in the proposal.
- [Data exists only in a Docker volume on one PC] → The README says that deleting the volume deletes the data. The original exports can be imported again.
