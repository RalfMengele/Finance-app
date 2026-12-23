import csv
import io
from pathlib import Path

FIXTURE = Path(__file__).parent / "fixtures" / "export.csv"
COLUMNS = (
    "datetime,date,account_type,category,type,asset_class,name,symbol,shares,price,amount,fee,tax,currency,"
    "original_amount,original_currency,fx_rate,description,transaction_id,counterparty_name,counterparty_iban,"
    "payment_reference,mcc_code"
).split(",")


def row(**values) -> dict:
    defaults = {
        "datetime": "2026-03-05T10:00:00.000000Z",
        "date": "2026-03-05",
        "account_type": "DEFAULT",
        "category": "CASH",
        "type": "CARD_TRANSACTION",
        "name": "Test Shop",
        "amount": "-10.000000",
        "currency": "EUR",
        "transaction_id": "id-1",
    }
    return dict.fromkeys(COLUMNS, "") | defaults | values


def export(*rows: dict, columns=COLUMNS, **options) -> str:
    out = io.StringIO()
    writer = csv.DictWriter(out, columns, quoting=csv.QUOTE_ALL, extrasaction="ignore", **options)
    writer.writeheader()
    writer.writerows(rows)
    return out.getvalue()
