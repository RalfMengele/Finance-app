from datetime import date
from decimal import Decimal
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Request, UploadFile
from fastapi.responses import JSONResponse
from sqlalchemy import case, func, or_, select
from sqlalchemy.exc import InterfaceError, OperationalError

from app.db import engine
from app.importer import store
from app.labels import Label
from app.models import transactions
from app.parser import MAX_BYTES, UnsuitableFile, parse_file

app = FastAPI(title="Finance App", docs_url=None, redoc_url=None, openapi_url=None)
t = transactions.c


@app.exception_handler(OperationalError)
@app.exception_handler(InterfaceError)
def database_unavailable(request: Request, error: Exception) -> JSONResponse:
    if request.method == "POST":
        message = "The import failed because the database is not available. Nothing was stored. Try again."
    else:
        message = "The database is not available. Try again in a moment."
    return JSONResponse({"detail": message}, status_code=503)


@app.get("/api/health")
def health() -> dict:
    with engine.connect() as connection:
        connection.execute(select(1))
    return {"status": "ok"}


@app.post("/api/imports")
def import_file(file: UploadFile) -> dict:
    try:
        parsed = parse_file(file.file.read(MAX_BYTES + 1))
    except UnsuitableFile as error:
        raise HTTPException(400, str(error)) from None
    return store(engine, (file.filename or "export.csv")[:255], parsed)


@app.get("/api/transactions")
def list_transactions(
    date_from: date | None = None,
    date_to: date | None = None,
    label: Label | None = None,
    search: Annotated[str, Query(max_length=200)] = "",
    limit: Annotated[int, Query(ge=1, le=500)] = 100,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> dict:
    conditions = []
    if date_from:
        conditions.append(t.date >= date_from)
    if date_to:
        conditions.append(t.date <= date_to)
    if label:
        conditions.append(t.label == label.value)
    if text := search.replace("\x00", "").strip():
        conditions.append(
            or_(t.name.icontains(text, autoescape=True), t.description.icontains(text, autoescape=True))
        )

    def total_of(wanted: Label):
        return func.coalesce(func.sum(case((t.label == wanted.value, t.total))), 0)

    with engine.connect() as connection:
        stored = connection.execute(select(func.count()).select_from(transactions)).scalar_one()
        count, spent, refunds = connection.execute(
            select(func.count(), total_of(Label.SPENDING), total_of(Label.REFUND)).where(*conditions)
        ).one()
        items = connection.execute(
            select(t.id, t.date, t.name, t.description, t.type, t.label, t.total)
            .where(*conditions)
            .order_by(t.date.desc(), t.occurred_at.desc().nulls_last(), t.id.desc())
            .limit(limit)
            .offset(offset)
        ).mappings()
        spending = -Decimal(spent)
        return {
            "stored": stored,
            "matching": count,
            "totals": {
                "spending": plain(spending),
                "refunds": plain(refunds),
                "after_refunds": plain(spending - refunds),
            },
            "items": [dict(item) | {"total": plain(item["total"])} for item in items],
        }


@app.get("/api/transactions/{id}")
def transaction_details(id: int) -> dict:
    with engine.connect() as connection:
        found = connection.execute(
            select(t.id, t.date, t.name, t.description, t.type, t.label, t.total, t.raw).where(t.id == id)
        ).mappings().first()
    if not found:
        raise HTTPException(404, "This transaction does not exist.")
    return dict(found) | {"total": plain(found["total"])}


def plain(value: Decimal | int) -> str:
    """Amounts leave the API as text, so no step turns them into floating point."""
    return format(Decimal(value), "f")
