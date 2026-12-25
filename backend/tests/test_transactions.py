from tests.helpers import export, row


def names(response):
    return [item["name"] for item in response.json()["items"]]


def test_newest_first(client, upload):
    upload(
        export(
            row(transaction_id="1", name="old", date="2026-01-01"),
            row(transaction_id="2", name="late", datetime="2026-03-05T20:00:00Z"),
            row(transaction_id="3", name="early", datetime="2026-03-05T08:00:00Z"),
        )
    )
    assert names(client.get("/api/transactions")) == ["late", "early", "old"]


# Scenario: transaction-list / Combined filters
def test_combined_filters(client, upload):
    upload(
        export(
            row(transaction_id="1", name="Super MARKET", date="2026-03-01"),
            row(transaction_id="2", name="", description="Market hall", date="2026-03-31"),
            row(transaction_id="3", name="Market", date="2026-04-01"),
            row(transaction_id="4", name="Market", date="2026-03-10", amount="5"),
            row(transaction_id="5", name="Bakery", date="2026-03-10"),
        )
    )
    query = {"date_from": "2026-03-01", "date_to": "2026-03-31", "label": "spending", "search": "market"}
    assert names(client.get("/api/transactions", params=query)) == ["", "Super MARKET"]


def test_search_handles_umlauts_and_wildcards(client, upload):
    upload(export(row(transaction_id="1", name="BÄCKEREI"), row(transaction_id="2", name="100% Bio")))
    assert names(client.get("/api/transactions", params={"search": "bäckerei"})) == ["BÄCKEREI"]
    assert names(client.get("/api/transactions", params={"search": "%"})) == ["100% Bio"]


# Scenario: transaction-list / Purchase and refund
def test_purchase_and_refund_totals(client, upload):
    upload(
        export(
            row(transaction_id="1", amount="-80.00"),
            row(transaction_id="2", amount="30.00"),
            row(transaction_id="3", category="TRADING", type="BUY", amount="-500.00"),
            row(transaction_id="4", type="SOMETHING_NEW", amount="-7.00"),
        )
    )
    # Totals cover everything that matches, not only the returned page.
    body = client.get("/api/transactions", params={"limit": 1}).json()
    assert body["totals"] == {"spending": "80.00", "refunds": "30.00", "after_refunds": "50.00"}
    assert (len(body["items"]), body["matching"], body["stored"]) == (1, 4, 4)


def test_paging_returns_every_row_once(client, upload):
    upload(export(*(row(transaction_id=str(n), name=str(n)) for n in range(7))))
    pages = [names(client.get("/api/transactions", params={"limit": 3, "offset": o})) for o in (0, 3, 6)]
    assert sorted(sum(pages, [])) == [str(n) for n in range(7)]


# Scenario: transaction-list / Open a foreign card payment
def test_details_show_all_original_values(client, upload):
    source = row(amount="-53.06", fee="-1.00", original_amount="-999246.70", original_currency="IDR",
                 fx_rate="0.000053", mcc_code="6011")  # fmt: skip
    upload(export(source))
    id = client.get("/api/transactions").json()["items"][0]["id"]
    assert client.get(f"/api/transactions/{id}").json()["raw"] == source
    assert client.get("/api/transactions/999").status_code == 404


def test_empty_database(client):
    body = client.get("/api/transactions").json()
    assert body["stored"] == 0
    assert body["totals"]["after_refunds"] == "0"


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}
