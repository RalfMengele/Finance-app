"""Stores a parsed export: all new rows in one database transaction, or nothing."""

from collections import Counter

from sqlalchemy import Engine, func, insert, select

from app.labels import Label
from app.models import imports, transactions
from app.parser import ParsedFile, Row, parse_datetime, parse_number
from app.sorting import lock, sort_transactions

NUMERIC_COLUMNS = {"shares", "price", "amount", "fee", "tax", "original_amount", "fx_rate"}
ROW_FIELDS = (
    "transaction_id", "date", "occurred_at", "category", "type", "name", "description",
    "amount", "fee", "tax", "total", "raw",
)  # fmt: skip


def comparable(column: str, value: str):
    """Makes -5.0 equal to -5.00, and two notations of the same moment equal."""
    value = value.strip()
    if column in NUMERIC_COLUMNS:
        try:
            return parse_number(value)
        except ValueError:
            return value
    if column == "datetime":
        return parse_datetime(value) or value
    return value


def differences(stored: dict[str, str], new: dict[str, str]) -> list[dict]:
    return [
        {"column": column, "stored": stored[column], "new": new[column]}
        for column in new
        if column in stored and comparable(column, stored[column]) != comparable(column, new[column])
    ]


def store(engine: Engine, file_name: str, parsed: ParsedFile) -> dict:
    with engine.begin() as connection:
        # Two imports at the same time would otherwise both see a row as new.
        lock(connection)

        ids = [row.transaction_id for row in parsed.rows]
        known: dict[str, dict] = dict(
            connection.execute(
                select(transactions.c.transaction_id, transactions.c.raw).where(
                    transactions.c.transaction_id == func.any(ids)
                )
            ).all()
        )

        new_rows: list[Row] = []
        conflicts: list[dict] = []
        already_imported = 0
        for row in parsed.rows:
            stored = known.get(row.transaction_id)
            if stored is None:
                known[row.transaction_id] = row.raw
                new_rows.append(row)
            elif changed := differences(stored, row.raw):
                conflicts.append(
                    {
                        "line": row.line,
                        "date": row.date.isoformat(),
                        "name": row.name or row.description or row.type,
                        "differences": changed,
                    }
                )
            else:
                already_imported += 1

        counts = {
            "added": len(new_rows),
            "already_imported": already_imported,
            "conflicts": len(conflicts),
            "not_imported": len(parsed.errors),
        }
        import_id = connection.execute(
            insert(imports).values(file_name=file_name, **counts).returning(imports.c.id)
        ).scalar_one()
        if new_rows:
            connection.execute(
                insert(transactions),
                [
                    {"import_id": import_id, "label": row.label.value} | {f: getattr(row, f) for f in ROW_FIELDS}
                    for row in new_rows
                ],
            )
            sort_transactions(connection)
        added = transactions.c.import_id == import_id
        sources = dict(
            connection.execute(
                select(transactions.c.bucket_source, func.count()).where(added).group_by(transactions.c.bucket_source)
            ).all()
        )

    unknown = Counter((row.category, row.type) for row in new_rows if row.label is Label.NEEDS_REVIEW)
    return {
        "file_name": file_name,
        "rows": sum(counts.values()),
        "counts": counts,
        "sorting": {"sorted": sources.get("model", 0), "unsure": sources.get("unsure", 0)},
        "conflicts": conflicts,
        "errors": parsed.errors,
        "unknown_types": [
            {"category": category, "type": type_, "rows": rows} for (category, type_), rows in unknown.most_common()
        ],
    }
