"""Reads a Trade Republic export. Knows the file format, not the database."""

import csv
import io
import re
from dataclasses import dataclass, field
from datetime import date, datetime
from decimal import Decimal

from app.labels import Label, label_for

MAX_BYTES = 20 * 1024 * 1024
REQUIRED = ("date", "category", "type", "amount", "currency", "transaction_id")
NUMBER = re.compile(r"[+-]?\d{1,15}(\.\d{1,15})?")
ISO_DATE = re.compile(r"\d{4}-\d{2}-\d{2}")


class UnsuitableFile(Exception):
    """The file is not a usable export. The message is shown to the user."""


class InvalidRow(Exception):
    pass


@dataclass
class Row:
    line: int
    transaction_id: str
    date: date
    occurred_at: datetime | None
    category: str
    type: str
    name: str
    description: str
    amount: Decimal | None
    fee: Decimal | None
    tax: Decimal | None
    total: Decimal
    label: Label
    raw: dict[str, str]


@dataclass
class ParsedFile:
    rows: list[Row] = field(default_factory=list)
    errors: list[dict] = field(default_factory=list)


def parse_number(value: str) -> Decimal | None:
    value = value.strip()
    if not value:
        return None
    if not NUMBER.fullmatch(value):
        raise ValueError(value)
    return Decimal(value)


def parse_datetime(value: str) -> datetime | None:
    """Used only for ordering, so an unreadable time does not make a row invalid."""
    try:
        parsed = datetime.fromisoformat(value.strip())
    except ValueError:
        return None
    return parsed if parsed.tzinfo else None


def parse_file(content: bytes) -> ParsedFile:
    if len(content) > MAX_BYTES:
        raise UnsuitableFile("The file is larger than 20 MB.")
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise UnsuitableFile("The file is not UTF-8 text. Use the original CSV file from Trade Republic.") from None

    first_line = text.split("\n", 1)[0]
    if first_line.count(";") > first_line.count(","):
        raise UnsuitableFile(
            "The file uses semicolons instead of commas, probably because it was saved again in Excel. "
            "Use the original file from Trade Republic."
        )

    reader = csv.reader(io.StringIO(text, newline=""), strict=True)
    parsed = ParsedFile()
    try:
        header = [name.strip() for name in next(reader, [])]
        check_header(header)
        while True:
            line = reader.line_num + 1
            cells = next(reader, None)
            if cells is None:
                break
            if not cells:  # blank line
                continue
            try:
                parsed.rows.append(parse_row(line, header, cells))
            except InvalidRow as error:
                parsed.errors.append({"line": line, "reason": str(error)})
    except csv.Error:
        raise UnsuitableFile(
            f"The file is damaged near line {reader.line_num}. Export it from Trade Republic again."
        ) from None
    if not parsed.rows and not parsed.errors:
        raise UnsuitableFile("The file contains no transactions.")
    return parsed


def check_header(header: list[str]) -> None:
    if not any(header):
        raise UnsuitableFile("The file is empty.")
    missing = [name for name in REQUIRED if name not in header]
    if missing:
        columns = "column" if len(missing) == 1 else "columns"
        raise UnsuitableFile(
            f"This does not look like a Trade Republic transaction export. Missing {columns}: {', '.join(missing)}."
        )
    if len(set(header)) != len(header):
        raise UnsuitableFile("The file has two columns with the same name.")


def parse_row(line: int, header: list[str], cells: list[str]) -> Row:
    if len(cells) != len(header):
        raise InvalidRow(f"Has {len(cells)} values instead of {len(header)}")
    if any("\x00" in cell for cell in cells):
        raise InvalidRow("Contains unreadable characters")

    raw = dict(zip(header, cells))
    value = {name: cell.strip() for name, cell in raw.items()}

    if not value["transaction_id"]:
        raise InvalidRow("Transaction id is missing")
    if not value["date"]:
        raise InvalidRow("Date is missing")
    try:
        if not ISO_DATE.fullmatch(value["date"]):
            raise ValueError
        day = date.fromisoformat(value["date"])
    except ValueError:
        raise InvalidRow(f"Date cannot be read: {value['date'][:40]}") from None

    numbers = {}
    for name in ("amount", "fee", "tax"):
        try:
            numbers[name] = parse_number(value.get(name, ""))
        except ValueError:
            raise InvalidRow(f"{name.capitalize()} cannot be read: {value[name][:40]}") from None
    if numbers["amount"] is None and value["category"] == "CASH":
        raise InvalidRow("Amount is missing")
    if value["currency"] not in ("", "EUR"):
        raise InvalidRow(f"Currency is {value['currency'][:10]}, not EUR")

    return Row(
        line=line,
        transaction_id=value["transaction_id"],
        date=day,
        occurred_at=parse_datetime(value.get("datetime", "")),
        category=value["category"],
        type=value["type"],
        name=value.get("name", ""),
        description=value.get("description", ""),
        **numbers,
        total=sum((n for n in numbers.values() if n is not None), Decimal(0)),
        label=label_for(value["category"], value["type"], value.get("asset_class", ""), numbers["amount"]),
        raw=raw,
    )
