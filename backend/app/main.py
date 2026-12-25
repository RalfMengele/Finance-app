from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import date
from decimal import Decimal
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Request, UploadFile
from fastapi.responses import JSONResponse
from sqlalchemy import case, func, or_, select
from sqlalchemy.exc import InterfaceError, OperationalError

from app.buckets import router as buckets_router
from app.buckets import undecided_in_shop
from app.db import engine
from app.importer import store
from app.labels import Label
from app.models import buckets, transactions
from app.parser import MAX_BYTES, UnsuitableFile, parse_file
from app.sorting import lock, sort_transactions


@asynccontextmanager
async def sort_at_start(_: FastAPI) -> AsyncIterator[None]:
    """Covers transactions from before buckets existed, and better starter examples after an update."""
    with engine.begin() as connection:
        lock(connection)
        sort_transactions(connection)
    yield


app = FastAPI(title="Finance App", docs_url=None, redoc_url=None, openapi_url=None, lifespan=sort_at_start)
app.include_router(buckets_router)
t = transactions.c


@app.exception_handler(OperationalError)
@app.exception_handler(InterfaceError)
def database_unavailable(request: Request, error: Exception) -> JSONResponse:
    if request.url.path == "/api/imports":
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
    bucket: int | None = None,
    unsure: bool = False,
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
    if bucket is not None:
        conditions.append(t.bucket_id == bucket)
    if unsure:
        conditions.append(t.bucket_source == "unsure")
    if text := search.replace("\x00", "").strip():
        conditions.append(
            or_(t.name.icontains(text, autoescape=True), t.description.icontains(text, autoescape=True))
        )

    def total_of(wanted: Label):
        counts = (t.label == wanted.value) & buckets.c.kind.is_distinct_from("not_spending")
        return func.coalesce(func.sum(case((counts, t.total))), 0)

    with_buckets = transactions.outerjoin(buckets, t.bucket_id == buckets.c.id)

    with engine.connect() as connection:
        stored = connection.execute(select(func.count()).select_from(transactions)).scalar_one()
        count, spent, refunds = connection.execute(
            select(func.count(), total_of(Label.SPENDING), total_of(Label.REFUND))
            .select_from(with_buckets)
            .where(*conditions)
        ).one()
        items = connection.execute(
            select(
                t.id, t.date, t.name, t.description, t.type, t.label, t.total,
                buckets.c.name.label("bucket"), t.bucket_source, t.suggestions,
            )
            .select_from(with_buckets)
            .where(*conditions)
            .order_by(t.date.desc(), t.occurred_at.desc().nulls_last(), t.id.desc())
            .limit(limit)
            .offset(offset)
        ).all()  # fmt: skip
        spending = -Decimal(spent)
        return {
            "stored": stored,
            "matching": count,
            "totals": {
                "spending": plain(spending),
                "refunds": plain(refunds),
                "after_refunds": plain(spending - refunds),
            },
            "items": [
                {
                    "id": item.id,
                    "date": item.date,
                    "name": item.name,
                    "description": item.description,
                    "type": item.type,
                    "label": item.label,
                    "total": plain(item.total),
                    "bucket": item.bucket,
                    "bucket_source": item.bucket_source,
                    # How sure the model is about the bucket it assigned.
                    "confidence": item.suggestions[0]["confidence"] if item.bucket_source == "model" else None,
                }
                for item in items
            ],
        }


@app.get("/api/transactions/{id}")
def transaction_details(id: int) -> dict:
    with engine.connect() as connection:
        found = connection.execute(
            select(
                t.id, t.date, t.name, t.description, t.type, t.label, t.total, t.raw,
                t.bucket_id, t.bucket_source, t.suggestions,
            ).where(t.id == id)
        ).mappings().first()  # fmt: skip
        if not found:
            raise HTTPException(404, "This transaction does not exist.")
        others = len(undecided_in_shop(connection, id, found["name"])) if found["bucket_id"] else 0
    return dict(found) | {"total": plain(found["total"]), "undecided_in_shop": others}


def plain(value: Decimal | int) -> str:
    """Amounts leave the API as text, so no step turns them into floating point."""
    return format(Decimal(value), "f")
