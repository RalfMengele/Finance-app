"""Everything the user can do with buckets. Each change sorts the undecided transactions again."""

from typing import Annotated

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, StringConstraints
from sqlalchemy import Connection, delete, func, insert, select, update

from app.db import engine
from app.model import shop_key
from app.models import buckets, transactions
from app.sorting import WITH_BUCKET, lock, sort_transactions

router = APIRouter(prefix="/api")
MAX_NAME = 40
t, b = transactions.c, buckets.c


class BucketName(BaseModel):
    name: Annotated[str, StringConstraints(max_length=1000)]


class Choice(BaseModel):
    bucket_id: int | None  # None returns the decision to the model
    whole_shop: bool = False


@router.get("/buckets")
def list_buckets() -> list[dict]:
    chosen = func.count().filter(t.bucket_source == "user")
    with engine.connect() as connection:
        rows = connection.execute(
            select(b.id, b.name, b.kind, func.count(t.id).label("transactions"), chosen.label("chosen"))
            .outerjoin(transactions, t.bucket_id == b.id)
            .group_by(b.id)
            # Normal buckets by name, then General expenses and Not spending.
            .order_by(b.kind != "normal", b.kind, func.lower(b.name))
        ).mappings()
        return [dict(row) for row in rows]


@router.post("/buckets", status_code=201)
def add_bucket(body: BucketName) -> dict:
    with engine.begin() as connection:
        lock(connection)
        name = checked_name(connection, body.name)
        id = connection.execute(insert(buckets).values(name=name, kind="normal").returning(b.id)).scalar_one()
    return {"id": id}


@router.patch("/buckets/{id}")
def rename_bucket(id: int, body: BucketName) -> dict:
    with engine.begin() as connection:
        lock(connection)
        changeable_bucket(connection, id)
        name = checked_name(connection, body.name, own_id=id)
        connection.execute(update(buckets).where(b.id == id).values(name=name))
    return {"id": id}


@router.delete("/buckets/{id}")
def delete_bucket(id: int) -> dict:
    with engine.begin() as connection:
        lock(connection)
        changeable_bucket(connection, id)
        general = select(b.id).where(b.kind == "general").scalar_subquery()
        connection.execute(
            update(transactions).where(t.bucket_id == id).values(bucket_id=general, bucket_source="unsure")
        )
        connection.execute(delete(buckets).where(b.id == id))
        sort_transactions(connection)
    return {"id": id}


@router.put("/transactions/{id}/bucket")
def choose_bucket(id: int, choice: Choice) -> dict:
    with engine.begin() as connection:
        lock(connection)
        found = connection.execute(select(t.name, t.label).where(t.id == id)).first()
        if not found:
            raise HTTPException(404, "This transaction does not exist.")
        if found.label not in WITH_BUCKET:
            raise HTTPException(400, "Only spending and refunds have a bucket.")

        ids = [id]
        if choice.bucket_id is None:
            values = {"bucket_source": "unsure"}
        else:
            if not connection.execute(select(b.id).where(b.id == choice.bucket_id)).first():
                raise HTTPException(404, "This bucket does not exist any more.")
            values = {"bucket_id": choice.bucket_id, "bucket_source": "user"}
            if choice.whole_shop:
                ids += undecided_in_shop(connection, id, found.name)
        connection.execute(update(transactions).where(t.id == func.any(ids)).values(**values))
        moved = sort_transactions(connection)
    return {"chosen": len(ids), "moved": len(moved - set(ids))}


def undecided_in_shop(connection: Connection, id: int, name: str) -> list[int]:
    """Other transactions of the same shop that the user has not decided on."""
    shop = shop_key(name)
    if not shop:
        return []
    rows = connection.execute(
        select(t.id, t.name).where(t.label.in_(WITH_BUCKET), t.bucket_source != "user", t.id != id)
    )
    return [row.id for row in rows if shop_key(row.name) == shop]


def changeable_bucket(connection: Connection, id: int) -> None:
    found = connection.execute(select(b.name, b.kind).where(b.id == id)).first()
    if not found:
        raise HTTPException(404, "This bucket does not exist any more.")
    if found.kind != "normal":
        raise HTTPException(400, f"{found.name} cannot be renamed or deleted.")


def checked_name(connection: Connection, name: str, own_id: int | None = None) -> str:
    name = " ".join(name.replace("\x00", "").split())
    if not 1 <= len(name) <= MAX_NAME:
        raise HTTPException(400, f"A bucket name needs 1 to {MAX_NAME} characters.")
    for other in connection.execute(select(b.id, b.name)):
        if other.id != own_id and other.name.casefold() == name.casefold():
            raise HTTPException(400, f"The name {other.name} is already used.")
    return name
