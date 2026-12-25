"""Puts transactions into buckets: the user's choice first, then the model's, then General expenses."""

import json
from decimal import Decimal

from sqlalchemy import Connection, func, select, text

from app.labels import Label
from app.model import BucketModel, Payment, shop_key
from app.models import buckets, transactions

THRESHOLD = 0.5
WITH_BUCKET = (Label.SPENDING.value, Label.REFUND.value)
WRITE_LOCK = 8420

t = transactions.c


def lock(connection: Connection) -> None:
    """Lets only one import, choice or bucket change run at a time, until its database transaction ends."""
    connection.execute(select(func.pg_advisory_xact_lock(WRITE_LOCK)))


def sort_transactions(connection: Connection) -> set[int]:
    """Trains the model, sorts everything the user has not decided on, and returns what moved."""
    known = connection.execute(select(buckets)).mappings().all()
    general = next(b["id"] for b in known if b["kind"] == "general")
    not_spending = next(b["id"] for b in known if b["kind"] == "not_spending")
    starters = {b["starter_key"]: b["id"] for b in known if b["starter_key"]}

    rows = connection.execute(
        select(
            t.id, t.name, t.description, t.type, t.total, t.bucket_id, t.bucket_source, t.suggestions,
            t.raw["mcc_code"].as_string().label("mcc"),
        )
        .where(t.label.in_(WITH_BUCKET))
        .order_by(t.id)
    ).all()  # fmt: skip
    payments = [Payment(r.name, r.description, (r.mcc or "").strip(), r.type, Decimal(r.total)) for r in rows]
    choices = [(p, r.bucket_id) for p, r in zip(payments, rows, strict=True) if r.bucket_source == "user"]
    own_accounts = {shop_key(p.name) for p, bucket in choices if bucket == not_spending} - {""}

    changes, moved = [], set()
    suggestions = BucketModel(starters, choices).suggest(payments)
    for row, payment, suggested in zip(rows, payments, suggestions, strict=True):
        # Rounded first, so that the confidence shown and the decision always agree.
        ranked = [{"bucket_id": s.bucket, "confidence": round(s.confidence, 2)} for s in suggested]
        bucket, source = row.bucket_id, row.bucket_source
        if source != "user":
            bucket, source = general, "unsure"
            if ranked and ranked[0]["confidence"] >= THRESHOLD:
                best = ranked[0]["bucket_id"]
                if best != not_spending or shop_key(payment.name) in own_accounts:
                    bucket, source = best, "model"
        if (bucket, source, ranked) != (row.bucket_id, row.bucket_source, row.suggestions):
            changes.append({"id": row.id, "bucket_id": bucket, "bucket_source": source, "suggestions": ranked})
        if row.bucket_id is not None and bucket != row.bucket_id:
            moved.add(row.id)

    if changes:
        connection.execute(
            text(
                "UPDATE transactions SET bucket_id = r.bucket_id, bucket_source = r.bucket_source, "
                "suggestions = r.suggestions FROM json_to_recordset(CAST(:changes AS json)) "
                "AS r(id bigint, bucket_id bigint, bucket_source text, suggestions json) "
                "WHERE transactions.id = r.id"
            ),
            {"changes": json.dumps(changes)},
        )
    return moved
