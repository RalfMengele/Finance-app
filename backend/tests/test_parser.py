from decimal import Decimal

import pytest

from app.parser import MAX_BYTES, UnsuitableFile, parse_file
from tests.helpers import COLUMNS, export, row


def parse(*rows, **options):
    return parse_file(export(*rows, **options).encode())


# Scenario: transaction-import / Columns in a different order
def test_columns_in_another_order_and_extra_columns():
    columns = [*reversed(COLUMNS), "something_new"]
    parsed = parse(row(something_new="x"), columns=columns)
    assert parsed.rows[0].name == "Test Shop"
    assert parsed.rows[0].raw["something_new"] == "x"


def test_only_required_columns():
    columns = ["date", "category", "type", "amount", "currency", "transaction_id"]
    parsed = parse(row(), columns=columns)
    assert parsed.rows[0].total == Decimal("-10")


def test_byte_order_mark_and_line_endings():
    parsed = parse_file(b"\xef\xbb\xbf" + export(row(), lineterminator="\n").encode())
    assert len(parsed.rows) == 1


# Scenario: transaction-import / Required column is missing
# Scenario: transaction-import / File was saved again by Excel
# Scenario: transaction-import / File has no transactions
@pytest.mark.parametrize(
    "content, message",
    [
        (b"", "empty"),
        (export().encode(), "no transactions"),
        (export(row(), columns=[c for c in COLUMNS if c != "amount"]).encode(), "Missing column: amount"),
        (export(row(), delimiter=";").encode(), "original file from Trade Republic"),
        (b"hello", "Missing columns"),
        ("Datum;Größe".encode("latin-1"), "UTF-8"),
        (export(row()).encode() + b'"2026', "damaged"),
        (b"x" * (MAX_BYTES + 1), "20 MB"),
    ],
)
def test_unsuitable_files(content, message):
    with pytest.raises(UnsuitableFile, match=message):
        parse_file(content)


# Scenario: transaction-import / One unreadable amount
@pytest.mark.parametrize(
    "values, reason",
    [
        ({"amount": "abc"}, "Amount cannot be read: abc"),
        ({"amount": "1.234,56"}, "Amount cannot be read"),
        ({"amount": "NaN"}, "Amount cannot be read"),
        ({"amount": ""}, "Amount is missing"),
        ({"fee": "x"}, "Fee cannot be read"),
        ({"tax": "x"}, "Tax cannot be read"),
        ({"date": ""}, "Date is missing"),
        ({"date": "31.12.2026"}, "Date cannot be read"),
        ({"date": "2026-02-30"}, "Date cannot be read"),
        ({"currency": "USD"}, "Currency is USD"),
        ({"transaction_id": " "}, "Transaction id is missing"),
        ({"name": "a\x00b"}, "unreadable characters"),
    ],
)
def test_invalid_row_is_reported_and_others_are_kept(values, reason):
    parsed = parse(row(), row(**values), row(transaction_id="id-3"))
    assert [r.line for r in parsed.rows] == [2, 4]
    assert parsed.errors[0]["line"] == 3
    assert reason in parsed.errors[0]["reason"]


def test_row_with_missing_cells():
    parsed = parse_file(export(row()).encode() + b'"2026-03-05"\r\n')
    assert parsed.errors == [{"line": 3, "reason": "Has 1 values instead of 23"}]


def test_line_number_after_a_line_break_inside_a_value():
    parsed = parse(row(description="two\nlines"), row(amount="abc"))
    assert parsed.errors[0]["line"] == 4


# Scenario: transaction-import / Foreign card payment
def test_foreign_payment_total_includes_the_fee():
    parsed = parse(row(amount="-53.060000", fee="-1.00", original_amount="-999246.70", original_currency="IDR"))
    assert parsed.rows[0].amount == Decimal("-53.060000")
    assert parsed.rows[0].total == Decimal("-54.06")


# Scenario: transaction-import / Interest with tax withheld
def test_interest_total_subtracts_tax():
    parsed = parse(row(type="INTEREST_PAYMENT", amount="2.41", tax="-0.47"))
    assert parsed.rows[0].total == Decimal("1.94")


def test_securities_movement_without_money():
    parsed = parse(row(category="DELIVERY", type="FREE_RECEIPT", amount="", currency=""))
    assert parsed.errors == []
    assert parsed.rows[0].total == 0
