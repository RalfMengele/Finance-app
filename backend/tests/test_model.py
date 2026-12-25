from collections import Counter
from decimal import Decimal

import pytest

from app.model import BucketModel, Payment
from app.starter import DEFAULT_BUCKETS, MCC_RANGES, MCCS, WORDS

STARTERS = {key: key for key in DEFAULT_BUCKETS}
CARD = "CARD_TRANSACTION"
DEBIT = "TRANSFER_DIRECT_DEBIT_INBOUND"
TRANSFER = "TRANSFER_INSTANT_OUTBOUND"


def card(name, mcc="5999", total="-20", receipt=""):
    return Payment(name, name, mcc, CARD, Decimal(total), receipt)


def first(model, payment):
    return model.suggest([payment])[0][0]


def test_starter_examples_belong_to_default_buckets():
    assert set(MCCS) == set(WORDS) == set(DEFAULT_BUCKETS)
    assert set(MCC_RANGES) <= set(DEFAULT_BUCKETS)
    codes = Counter(code for listed in MCCS.values() for code in listed.split())
    assert [code for code, times in codes.items() if times > 1] == []


# Scenario: bucket-suggestions / First import
# Scenario: bucket-suggestions / Payment without a category code
# Scenario: bucket-suggestions / Confident suggestion
@pytest.mark.parametrize(
    "payment, bucket",
    [
        (card("Trattoria Roma", "5812"), "eating_out"),
        (card("Unknown Market", "5411"), "groceries"),
        (card("Some Airline", "3047"), "holidays"),
        (card("Some Hotel", "3777"), "holidays"),
        (Payment("A. Example", "Miete", "", DEBIT, Decimal("-900")), "housing"),
        (Payment("Stadtwerke Beispielstadt", "Abschlag 03", "", DEBIT, Decimal("-90")), "utilities"),
    ],
)
def test_useful_before_the_first_choice(payment, bucket):
    suggestion = first(BucketModel(STARTERS, []), payment)
    assert suggestion.bucket == bucket
    assert suggestion.confidence >= 0.5


def test_an_unknown_payment_gets_a_low_confidence():
    transfer = Payment("Max Example", "Outgoing transfer", "", TRANSFER, Decimal("-50"))
    assert first(BucketModel(STARTERS, []), transfer).confidence < 0.5


# Scenario: bucket-suggestions / View suggestions
def test_three_different_suggestions_in_order():
    suggestions = BucketModel(STARTERS, []).suggest([card("Shop")])[0]
    confidences = [s.confidence for s in suggestions]
    assert len({s.bucket for s in suggestions}) == 3
    assert confidences == sorted(confidences, reverse=True)
    assert 0 < sum(confidences) <= 1


# Scenario: bucket-suggestions / Same shop
def test_one_choice_is_enough_for_the_same_shop():
    model = BucketModel(STARTERS, [(card("Kaufhaus Nord", "5311"), "leisure")])
    assert first(model, card("KAUFHAUS  NORD", "5311", "-95")).bucket == "leisure"
    assert first(model, card("KAUFHAUS  NORD", "5311", "-95")).confidence >= 0.5
    assert first(model, card("Warenhaus West", "5311")).bucket == "shopping"


# Scenario: bucket-suggestions / Similar shop name
def test_similar_shop_name_and_new_bucket():
    model = BucketModel(STARTERS, [(card("Tierwelt Nord"), "pets")] * 3)
    assert first(model, card("Tierwelt Süd")).bucket == "pets"
    assert first(model, card("Schraubenhandel")).confidence < 0.5


# Scenario: bucket-suggestions / One shop, different buckets
@pytest.mark.parametrize("times", [1, 5])
def test_shop_with_different_choices_is_uncertain(times):
    model = BucketModel(STARTERS, [(card("Allerlei"), "gifts"), (card("Allerlei"), "leisure")] * times)
    suggestions = model.suggest([card("Allerlei")])[0]
    assert {s.bucket for s in suggestions[:2]} == {"gifts", "leisure"}
    assert suggestions[0].confidence <= 0.7


# Scenario: bucket-suggestions / Receipt changes the suggestion
def test_receipt_text_changes_the_suggestion():
    model = BucketModel(STARTERS, [(card(f"Shop {n}", receipt="Dog food 2 kg"), "pets") for n in "ABC"])

    def pets(payment):
        return next((s.confidence for s in model.suggest([payment])[0] if s.bucket == "pets"), 0)

    assert pets(card("Online Shop", "5942", receipt="dog food")) > pets(card("Online Shop", "5942"))


# Scenario: bucket-suggestions / Fewer than three buckets known to the model
def test_few_or_no_buckets():
    payment = card("Shop")
    assert BucketModel({}, []).suggest([payment]) == [[]]
    assert [s.bucket for s in BucketModel({}, [(payment, "a")]).suggest([payment])[0]] == ["a"]
    assert len(BucketModel({}, [(payment, "a"), (card("Other"), "b")]).suggest([payment])[0]) == 2
    assert BucketModel(STARTERS, []).suggest([]) == []


# An invented year: (name, description, MCC, type, amount, right bucket, payments per month).
# Many right answers differ from what the code alone suggests, as they do in real life.
HOUSEHOLD = [
    ("REWE SAGT DANKE {n}", "", "5411", CARD, 34, "groceries", 5),
    ("Backstube Example", "", "5462", CARD, 6, "groceries", 3),
    ("Drogerie Example {n}", "", "5912", CARD, 18, "health", 2),
    ("Hofladen Example", "", "5999", CARD, 22, "groceries", 1),
    ("Pizzeria Example", "", "5812", CARD, 41, "eating_out", 2),
    ("SumUp *Kaffeewagen", "", "5814", CARD, 5, "eating_out", 3),
    ("Kantine Example {n}", "", "5811", CARD, 8, "eating_out", 4),
    ("Example Vermieter", "Miete Wohnung 12", "", TRANSFER, 950, "housing", 1),
    ("Stadtwerke Example", "Abschlag {n}", "", DEBIT, 95, "utilities", 1),
    ("Netzwelt GmbH", "Rechnung {n}", "", DEBIT, 39, "utilities", 1),
    ("DB Vertrieb GmbH", "", "4112", CARD, 49, "transport", 1),
    ("Tankstelle Example", "", "5541", CARD, 62, "transport", 1),
    ("Example Versicherung AG", "Beitrag {n}", "", DEBIT, 28, "insurance", 1),
    ("Muster Leben a.G.", "Vertrag {n}", "", DEBIT, 55, "insurance", 1),
    ("Modehaus Example", "", "5651", CARD, 70, "shopping", 1),
    ("Marktplatz Online", "", "5942", CARD, 27, "shopping", 3),
    ("Streaming Example", "", "4899", CARD, 13, "subscriptions", 1),
    ("PAYPAL *MUSICAPP", "", "5735", CARD, 11, "subscriptions", 1),
    ("Boulderhalle Example", "", "7997", CARD, 14, "leisure", 2),
    ("Sportfreunde Example", "Trainingsgebühr", "", DEBIT, 25, "leisure", 1),
    ("Tierbedarf Example", "", "5995", CARD, 31, "pets", 1),
    ("Blumenladen Example", "", "5992", CARD, 24, "gifts", 1),
    ("Reiseportal Example", "", "4722", CARD, 480, "holidays", 1),
    ("Mia Example", "Geschenk zusammen", "", TRANSFER, 20, "gifts", 1),
]


def test_quality_over_an_invented_year(capsys):
    choices, by_month = [], []
    for month in range(1, 7):
        payments = [
            (Payment(name.format(n=100 * month + k), (text or name).format(n=month), mcc, type_,
                     -Decimal(amount) * (10 + (month * 3 + k) % 5) / 10), right)
            for name, text, mcc, type_, amount, right, times in HOUSEHOLD
            for k in range(times)
        ]  # fmt: skip
        suggestions = BucketModel(STARTERS, choices).suggest([payment for payment, _ in payments])
        sure = [(s[0].bucket == right) for s, (_, right) in zip(suggestions, payments) if s[0].confidence >= 0.5]
        in_three = [right in {x.bucket for x in s} for s, (_, right) in zip(suggestions, payments)]
        by_month.append((len(sure) / len(payments), sum(sure) / len(sure), sum(in_three) / len(in_three)))
        # The user corrects what is wrong or unsure, once per shop.
        corrected = set()
        for s, (payment, right) in zip(suggestions, payments):
            wrong = s[0].bucket != right or s[0].confidence < 0.5
            if wrong and payment.name not in corrected:
                corrected.add(payment.name)
                choices.append((payment, right))

    with capsys.disabled():
        for month, (sure, correct, in_three) in enumerate(by_month, 1):
            print(f"\nmonth {month}: sorted {sure:.0%}, of these right {correct:.0%}, right one in top 3 {in_three:.0%}", end="")
    assert by_month[0][0] > 0.7 and by_month[0][1] > 0.85
    assert by_month[-1][0] > 0.95 and by_month[-1][1] > 0.97
