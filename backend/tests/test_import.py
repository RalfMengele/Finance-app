from decimal import Decimal

from sqlalchemy import event, func, select, text

from app.models import imports, transactions
from tests.helpers import COLUMNS, FIXTURE, export, row


def stored(engine) -> int:
    with engine.connect() as connection:
        return connection.execute(select(func.count()).select_from(transactions)).scalar_one()


# Scenario: transaction-import / New type from Trade Republic
# Scenario: transaction-import / One unreadable amount
def test_fixture_counts_add_up(upload, engine):
    result = upload(FIXTURE.read_bytes()).json()
    assert result["counts"] == {"added": 20, "already_imported": 0, "conflicts": 0, "not_imported": 2}
    assert result["rows"] == 22
    assert result["unknown_types"] == [{"category": "CASH", "type": "SOMETHING_NEW", "rows": 1}]
    assert stored(engine) == 20


# Scenario: transaction-import / Mixed file
def test_mixed_file(upload):
    known = [row(transaction_id=f"known-{n}") for n in range(38)]
    upload(export(*known))
    changed = known[0] | {"amount": "-11"}
    new = [row(transaction_id=f"new-{n}") for n in range(60)]
    invalid = [row(transaction_id=f"bad-{n}", amount="abc") for n in range(2)]
    result = upload(export(changed, *known[1:], *new, *invalid)).json()
    assert result["counts"] == {"added": 60, "already_imported": 37, "conflicts": 1, "not_imported": 2}
    assert result["rows"] == 100


# Scenario: transaction-import / Foreign card payment
def test_exact_values_and_column_order_are_kept(upload, engine):
    source = row(amount="-0.100000", fee="-0.20", tax="0.0000001")
    upload(export(source))
    with engine.connect() as connection:
        found = connection.execute(select(transactions)).mappings().one()
    assert str(found["amount"]) == "-0.100000"
    assert found["total"] == Decimal("-0.2999999")
    assert found["raw"] == source
    assert list(found["raw"]) == COLUMNS


# Scenario: transaction-import / Securities movement without money
def test_securities_movement_is_stored_with_a_zero_total(upload, client):
    upload(export(row(category="DELIVERY", type="FREE_RECEIPT", amount="", currency="")))
    (item,) = client.get("/api/transactions").json()["items"]
    assert Decimal(item["total"]) == 0


# Scenario: transaction-import / Overlapping exports
def test_overlapping_exports(upload, engine):
    january, march, april = (row(transaction_id=i) for i in ("jan", "mar", "apr"))
    upload(export(january, march))
    result = upload(export(january, march, april)).json()
    assert result["counts"] == {"added": 1, "already_imported": 2, "conflicts": 0, "not_imported": 0}
    assert stored(engine) == 3


# Scenario: transaction-import / Known transaction has changed
def test_changed_row_is_a_conflict_and_keeps_the_stored_values(upload, client):
    upload(export(row()))
    result = upload(export(row(amount="-12.50"))).json()
    assert result["counts"]["conflicts"] == 1
    assert result["conflicts"][0]["line"] == 2
    assert result["conflicts"][0]["differences"] == [{"column": "amount", "stored": "-10.000000", "new": "-12.50"}]
    assert client.get("/api/transactions").json()["items"][0]["total"] == "-10.000000"


def test_same_value_written_differently_is_not_a_conflict(upload):
    upload(export(row()))
    result = upload(export(row(amount="-10.0", datetime="2026-03-05T10:00:00Z"))).json()
    assert result["counts"]["already_imported"] == 1


def test_repeated_rows_inside_one_file(upload):
    result = upload(export(row(), row(), row(name="Other"))).json()
    assert result["counts"] == {"added": 1, "already_imported": 1, "conflicts": 1, "not_imported": 0}


# Scenario: transaction-import / File was saved again by Excel
def test_rejected_file_stores_nothing(upload, engine):
    response = upload(export(row(), delimiter=";"))
    assert response.status_code == 400
    assert "Trade Republic" in response.json()["detail"]
    assert stored(engine) == 0


# Scenario: transaction-import / Database stops during an import
def test_database_failure_during_import_stores_nothing(upload, engine):
    killed = []

    def kill_connection(connection, cursor, statement, *_):
        if statement.startswith("INSERT INTO transactions") and not killed:
            killed.append(True)
            pid = connection.connection.driver_connection.info.backend_pid
            with engine.connect() as other:
                other.execute(text("SELECT pg_terminate_backend(:pid)"), {"pid": pid})

    event.listen(engine, "after_cursor_execute", kill_connection)
    try:
        response = upload(export(row(), row(transaction_id="id-2")))
    finally:
        event.remove(engine, "after_cursor_execute", kill_connection)

    assert killed
    assert response.status_code == 503
    assert "Try again" in response.json()["detail"]
    assert stored(engine) == 0
    with engine.connect() as connection:
        assert connection.execute(select(func.count()).select_from(imports)).scalar_one() == 0
    assert upload(export(row(), row(transaction_id="id-2"))).json()["counts"]["added"] == 2
