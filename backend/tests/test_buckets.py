import time

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.model import Suggestion
from app.starter import DEFAULT_BUCKETS
from tests.helpers import export, row


@pytest.fixture
def api(client, upload):
    class Api:
        def add(self, *rows):
            return upload(export(*rows)).json()

        def buckets(self):
            return {b["name"]: b for b in client.get("/api/buckets").json()}

        def items(self, **query):
            """Transactions by name, or by id where names repeat."""
            return client.get("/api/transactions", params=query | {"limit": 500}).json()["items"]

        def item(self, name):
            return next(i for i in self.items() if i["name"] == name)

        def details(self, name):
            return client.get(f"/api/transactions/{self.item(name)['id']}").json()

        def choose(self, id, bucket, **options):
            bucket_id = bucket and self.buckets()[bucket]["id"]
            return client.put(f"/api/transactions/{id}/bucket", json={"bucket_id": bucket_id} | options)

    return Api()


# Scenario: buckets / First start with buckets
def test_default_buckets_match_the_starter_examples(api, default_buckets):
    assert {b["starter_key"]: b["name"] for b in default_buckets if b["starter_key"]} == DEFAULT_BUCKETS
    names = list(api.buckets())
    assert len(names) == 14
    assert names[-2:] == ["General expenses", "Not spending"]


# Scenario: bucket-suggestions / First import
# Scenario: bucket-suggestions / Unsure
def test_import_sorts_spending_and_refunds_only(api):
    result = api.add(
        row(transaction_id="1", name="Trattoria", mcc_code="5812"),
        row(transaction_id="2", name="Trattoria", mcc_code="5812", amount="5"),
        row(transaction_id="3", name="Max Example", type="TRANSFER_OUTBOUND"),
        row(transaction_id="4", name="Fund", category="TRADING", type="BUY"),
        row(transaction_id="5", name="Salary", type="TRANSFER_INBOUND", amount="5"),
    )
    assert result["sorting"] == {"sorted": 2, "unsure": 1}
    found = {(i["name"], i["label"]): (i["bucket"], i["bucket_source"]) for i in api.items()}
    assert found == {
        ("Trattoria", "spending"): ("Eating out", "model"),
        ("Trattoria", "refund"): ("Eating out", "model"),
        ("Max Example", "spending"): ("General expenses", "unsure"),
        ("Fund", "investing"): (None, None),
        ("Salary", "money_in"): (None, None),
    }
    assert len(api.details("Max Example")["suggestions"]) == 3
    assert [i["name"] for i in api.items(unsure=True)] == ["Max Example"]


# Scenario: bucket-suggestions / Just below the limit
@pytest.mark.parametrize("confidence, bucket, source, shown", [
    (0.496, "Gifts", "model", 0.5),
    (0.494, "General expenses", "unsure", 0.49),
])  # fmt: skip
def test_confidence_is_rounded_before_the_limit(api, monkeypatch, confidence, bucket, source, shown):
    gifts = api.buckets()["Gifts"]["id"]
    monkeypatch.setattr(
        "app.sorting.BucketModel.suggest", lambda self, payments: [[Suggestion(gifts, confidence)] for _ in payments]
    )
    api.add(row(name="Shop"))
    assert (api.item("Shop")["bucket"], api.item("Shop")["bucket_source"]) == (bucket, source)
    assert api.details("Shop")["suggestions"][0]["confidence"] == shown


# Scenario: buckets / Correct a bucket
# Scenario: bucket-suggestions / Same shop
def test_a_choice_teaches_the_model_and_stays(api):
    api.add(*(row(transaction_id=str(n), name="Kaufhaus", mcc_code="5311") for n in range(4)))
    ids = [i["id"] for i in api.items()]
    assert {i["bucket"] for i in api.items()} == {"Shopping"}

    assert api.choose(ids[0], "Leisure").json() == {"chosen": 1, "moved": 3}
    assert {i["bucket"] for i in api.items()} == {"Leisure"}
    assert api.add(row(transaction_id="new", name="Kaufhaus", mcc_code="5311"))["sorting"]["sorted"] == 1
    assert {i["bucket"] for i in api.items()} == {"Leisure"}

    api.choose(ids[1], "Gifts")
    for id in ids[2:]:
        api.choose(id, "Groceries")
    by_id = {i["id"]: (i["bucket"], i["bucket_source"]) for i in api.items()}
    assert by_id[ids[0]] == ("Leisure", "user")
    assert by_id[ids[1]] == ("Gifts", "user")


# Scenario: buckets / Return to the suggestion
def test_undo_returns_the_decision_to_the_model(api):
    api.add(row(name="Trattoria", mcc_code="5812"))
    id = api.item("Trattoria")["id"]
    api.choose(id, "Gifts")
    assert api.choose(id, None).status_code == 200
    assert (api.item("Trattoria")["bucket"], api.item("Trattoria")["bucket_source"]) == ("Eating out", "model")


# Scenario: buckets / Several payments to one shop
# Scenario: buckets / Shop name written differently
def test_whole_shop_leaves_earlier_choices(api):
    api.add(*(row(transaction_id=str(n), name="Allerlei" if n % 2 else "ALLERLEI ") for n in range(9)),
            row(transaction_id="x", name="Allerlei Nord"))  # fmt: skip
    ids = [i["id"] for i in api.items() if i["name"] != "Allerlei Nord"]
    api.choose(ids[1], "Gifts")
    api.choose(ids[2], "Holidays")
    assert api.details("Allerlei")["undecided_in_shop"] in (6, 7)
    assert api.choose(ids[0], "Leisure", whole_shop=True).json()["chosen"] == 7
    found = {i["id"]: (i["bucket"], i["bucket_source"]) for i in api.items()}
    assert found[ids[1]] == ("Gifts", "user")
    assert found[ids[2]] == ("Holidays", "user")
    assert all(found[id] == ("Leisure", "user") for id in [ids[0], *ids[3:]])
    assert api.item("Allerlei Nord")["bucket_source"] != "user"


# Scenario: buckets / Payments without a name
def test_transactions_without_a_name_are_not_one_shop(api):
    api.add(row(transaction_id="1", name="", description="a"), row(transaction_id="2", name="", description="b"))
    assert api.choose(api.items()[0]["id"], "Gifts", whole_shop=True).json()["chosen"] == 1


# Scenario: bucket-suggestions / Known own account
# Scenario: bucket-suggestions / Similar recipient
# Scenario: buckets / Transfer to an own account
# Scenario: transaction-list / Not spending
def test_not_spending_is_only_assigned_to_known_recipients(api, client):
    transfer = {"type": "TRANSFER_OUTBOUND", "description": "Transfer", "amount": "-500.00"}
    api.add(row(transaction_id="1", name="Own Savings", **transfer), row(transaction_id="2", name="Shop", amount="-80.00"))
    api.choose(api.item("Own Savings")["id"], "Not spending")
    assert client.get("/api/transactions").json()["totals"]["spending"] == "80.00"

    api.add(row(transaction_id="3", name="Own  savings", **transfer), row(transaction_id="4", name="Own Savings B", **transfer))
    assert api.item("Own  savings")["bucket"] == "Not spending"
    similar = api.details("Own Savings B")
    assert similar["bucket_source"] == "unsure"
    assert similar["suggestions"][0]["bucket_id"] == api.buckets()["Not spending"]["id"]


def test_choice_is_refused_where_it_makes_no_sense(api, client):
    api.add(row(name="Fund", category="TRADING", type="BUY"), row(transaction_id="2", name="Shop"))
    assert api.choose(api.item("Fund")["id"], "Gifts").status_code == 400
    assert api.choose(999, "Gifts").status_code == 404
    assert client.put(f"/api/transactions/{api.item('Shop')['id']}/bucket", json={"bucket_id": 999}).status_code == 404


# Scenario: buckets / Add a bucket
# Scenario: buckets / Name already exists
def test_add_and_rename(api, client):
    assert client.post("/api/buckets", json={"name": "  Pets "}).status_code == 201
    pets = api.buckets()["Pets"]["id"]
    for name in ("groceries", "", "x" * 41):
        assert client.post("/api/buckets", json={"name": name}).status_code == 400
        assert client.patch(f"/api/buckets/{pets}", json={"name": name}).status_code == 400
    assert client.patch(f"/api/buckets/{pets}", json={"name": "PETS"}).status_code == 200
    assert "PETS" in api.buckets()


# Scenario: buckets / Rename a bucket
def test_renamed_bucket_keeps_transactions_and_what_was_learned(api, client):
    api.add(row(transaction_id="1", name="Kaufhaus", mcc_code="5311"))
    api.choose(api.item("Kaufhaus")["id"], "Leisure")
    assert client.patch(f"/api/buckets/{api.buckets()['Leisure']['id']}", json={"name": "Hobbies"}).status_code == 200
    api.add(row(transaction_id="2", name="Kaufhaus", mcc_code="5311"))
    assert sorted((i["bucket"], i["bucket_source"]) for i in api.items()) == [("Hobbies", "model"), ("Hobbies", "user")]


# Scenario: buckets / Rename a bucket
def test_renamed_default_bucket_keeps_its_knowledge(api, client):
    client.patch(f"/api/buckets/{api.buckets()['Eating out']['id']}", json={"name": "Restaurants"})
    api.add(row(name="Trattoria", mcc_code="5812"))
    assert api.item("Trattoria")["bucket"] == "Restaurants"


# Scenario: buckets / Delete a bucket with transactions
def test_delete_sorts_again(api, client):
    api.add(*(row(transaction_id=str(n), name=f"Trattoria {n}", mcc_code="5812") for n in range(3)))
    api.choose(api.item("Trattoria 0")["id"], "Eating out")
    bucket = api.buckets()["Eating out"]
    assert (bucket["transactions"], bucket["chosen"]) == (3, 1)
    assert client.delete(f"/api/buckets/{bucket['id']}").status_code == 200
    assert "Eating out" not in api.buckets()
    for n in range(3):
        details = api.details(f"Trattoria {n}")
        assert details["bucket_id"] and details["bucket_source"] != "user"
        assert bucket["id"] not in [s["bucket_id"] for s in details["suggestions"]]


def test_fixed_buckets_cannot_change(api, client):
    for name in ("General expenses", "Not spending"):
        url = f"/api/buckets/{api.buckets()[name]['id']}"
        assert client.patch(url, json={"name": "Other"}).status_code == 400
        assert client.delete(url).status_code == 400


def test_every_normal_bucket_can_be_deleted(api, client):
    api.add(row(name="Shop"))
    for bucket in api.buckets().values():
        if bucket["kind"] == "normal":
            assert client.delete(f"/api/buckets/{bucket['id']}").status_code == 200
    assert api.item("Shop")["bucket"] == "General expenses"
    assert api.details("Shop")["suggestions"] == []


# Scenario: transaction-list / Holidays this year
def test_filter_by_bucket_covers_totals(api, client):
    api.add(
        row(transaction_id="1", name="Hotel", mcc_code="7011", amount="-300.00"),
        row(transaction_id="2", name="Trattoria", mcc_code="5812"),
        row(transaction_id="3", name="Last year's hotel", mcc_code="7011", date="2025-07-01"),
    )
    query = {"bucket": api.buckets()["Holidays"]["id"], "date_from": "2026-01-01", "date_to": "2026-12-31"}
    body = client.get("/api/transactions", params=query).json()
    assert [i["name"] for i in body["items"]] == ["Hotel"]
    assert body["totals"]["spending"] == "300.00"


# Scenario: buckets / Transactions stored before this feature
def test_start_sorts_transactions_from_before_buckets(api, engine):
    source = row(name="Trattoria", mcc_code="5812")
    api.add(source)
    with engine.begin() as connection:
        connection.execute(text("UPDATE transactions SET bucket_id = NULL, bucket_source = NULL, suggestions = NULL"))
    from app.main import app

    with TestClient(app):
        details = api.details("Trattoria")
    assert api.item("Trattoria")["bucket"] == "Eating out"
    assert details["raw"] == source


# Scenario: bucket-suggestions / Choice with a large history
def test_choice_is_fast_with_10000_transactions(api):
    codes = ["5411", "5812", "5311", "4111", "7011", "5912", "5999", ""]
    api.add(*(row(transaction_id=str(n), name=f"Shop {n % 700}", mcc_code=codes[n % 8]) for n in range(10_000)))
    id = api.items()[0]["id"]
    start = time.perf_counter()
    assert api.choose(id, "Gifts").status_code == 200
    seconds = time.perf_counter() - start
    print(f"choice with 10,000 transactions: {seconds:.2f} s")
    assert seconds < 3
