# Finance App

Tracks personal spending from Trade Republic exports. It runs entirely on your PC and makes no internet connections.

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

## Tests

These need [Node.js](https://nodejs.org) as well as Docker. They use invented data in separate containers and never touch your transactions.

```powershell
node scripts/test.mjs
```

Runs the backend, frontend and browser tests. Add `pytest`, `vitest` or `playwright` to run only that part. It also fails if a scenario in the specs has no test, or if the tests run less than 80% of the backend or frontend code. To check only the scenarios:

```powershell
node scripts/check-scenarios.mjs
```

```powershell
node scripts/check-setup.mjs
```

Checks that no container can reach the internet, that only this PC can open the app, and that data survives a rebuild.

```powershell
node scripts/describe-export.mjs private/Transaktionsexport.csv
```

Prints the columns and transaction types of an export, without names, amounts or IBANs. Useful when Trade Republic changes the format.

## Checks on GitHub

`.github/workflows/checks.yml` runs the tests and the setup check for every pull request and every change to `main`. SonarQube Cloud then shows the coverage and looks for bugs and security problems.

## How we work

See [CLAUDE.md](CLAUDE.md) for the working rules and [openspec/project-management.md](openspec/project-management.md) for the status and what comes next.
