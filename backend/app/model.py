"""Suggests buckets. Knows nothing about the database, so it can be tested and measured alone."""

import re
from collections import Counter
from collections.abc import Hashable, Iterable, Sequence
from dataclasses import dataclass
from decimal import Decimal
from math import log10

import numpy as np
from scipy.sparse import hstack
from sklearn.feature_extraction import DictVectorizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

from app.starter import MCC_RANGES, MCCS, WORDS

SUGGESTIONS = 3
WORD_WEIGHT = 1.5  # starter words matter most for payments that have no category code
CHOICE_WEIGHT = 6.0
REPEATS_THAT_COUNT = 4  # further equal choices for one shop add nothing new
SMOOTHING = 1 / 12  # higher makes the model less sure of its examples


@dataclass(frozen=True)
class Payment:
    name: str = ""
    description: str = ""
    mcc: str = ""
    type: str = ""
    total: Decimal = Decimal(0)
    receipt: str = ""  # item names from a receipt, once there is a source for them


@dataclass(frozen=True)
class Suggestion:
    bucket: Hashable
    confidence: float


def shop_key(name: str) -> str:
    """Payments with the same key belong to the same shop."""
    return " ".join(name.casefold().split())


def words(text: str) -> str:
    """Drops digits and punctuation, which differ from payment to payment."""
    return " ".join(re.findall(r"[^\W\d_]+", text.casefold()))


def text_of(payment: Payment) -> str:
    parts = dict.fromkeys(words(part) for part in (payment.name, payment.description))
    return " ".join(part for part in parts if part)


def facts_of(payment: Payment) -> dict[str, float]:
    facts = {}
    if payment.mcc:
        facts[f"mcc {payment.mcc}"] = 1.5
        facts[f"mcc group {payment.mcc[:2]}"] = 0.3
    if shop := shop_key(payment.name):
        facts[f"shop {shop}"] = 1.5
    if payment.type and not payment.type.startswith("CARD_TRANSACTION"):
        facts[f"type {payment.type}"] = 0.3
    if payment.total:
        facts[f"size {round(2 * log10(abs(payment.total)))}"] = 0.2
    return facts


def starter_examples(keys: Iterable[str]) -> list[tuple[Payment, str]]:
    examples = []
    for key in keys:
        codes = MCCS[key].split() + [str(code) for codes in MCC_RANGES.get(key, []) for code in codes[::25]]
        examples += [(Payment(mcc=code), key) for code in codes]
        examples += [(Payment(name=word), key) for word in WORDS[key].split(", ")]
    return examples


class BucketModel:
    def __init__(self, starters: dict[str, Hashable], choices: Sequence[tuple[Payment, Hashable]]):
        """starters maps starter keys to buckets; choices are the user's own decisions."""
        self._ranges = [
            (codes, starters[key]) for key, ranges in MCC_RANGES.items() if key in starters for codes in ranges
        ]
        examples = [(payment, starters[key]) for payment, key in starter_examples(starters)]
        repeats = Counter((shop_key(payment.name) or payment, bucket) for payment, bucket in choices)
        weights = [1.0 if payment.mcc else WORD_WEIGHT for payment, _ in examples] + [
            CHOICE_WEIGHT * min(1.0, REPEATS_THAT_COUNT / repeats[shop_key(payment.name) or payment, bucket])
            for payment, bucket in choices
        ]
        examples += choices

        self._buckets = list(dict.fromkeys(bucket for _, bucket in examples))
        self._classifier = None
        if len(self._buckets) < 2:
            return
        position = {bucket: n for n, bucket in enumerate(self._buckets)}
        self._letters = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True)
        self._words = TfidfVectorizer(token_pattern=r"\S+")
        self._receipts = TfidfVectorizer(token_pattern=r"\S+")
        self._facts = DictVectorizer()
        payments = [payment for payment, _ in examples]
        self._letters.fit(map(text_of, payments))
        self._words.fit(map(text_of, payments))
        # The extra word keeps the vocabulary from being empty while there are no receipts.
        self._receipts.fit([words(payment.receipt) for payment in payments] + ["receipt"])
        self._facts.fit(map(facts_of, payments))
        self._classifier = LogisticRegression(alpha=SMOOTHING, max_iter=300)
        self._classifier.fit(
            self._features(payments), [position[bucket] for _, bucket in examples], sample_weight=weights
        )

    def _features(self, payments: Sequence[Payment]):
        texts = [text_of(payment) for payment in payments]
        return hstack(
            [
                self._letters.transform(texts),
                self._words.transform(texts),
                self._receipts.transform([words(payment.receipt) for payment in payments]),
                self._facts.transform([facts_of(payment) for payment in payments]),
            ],
            format="csr",
        )

    def _known_code(self, payment: Payment) -> Payment:
        """Airline and hotel codes come in hundreds; examples exist for only some of them."""
        if payment.mcc.isdecimal():
            for codes, _ in self._ranges:
                if int(payment.mcc) in codes:
                    nearest = codes[(int(payment.mcc) - codes.start) // 25 * 25]
                    return Payment(payment.name, payment.description, str(nearest), payment.type,
                                   payment.total, payment.receipt)  # fmt: skip
        return payment

    def suggest(self, payments: Sequence[Payment]) -> list[list[Suggestion]]:
        if not payments:
            return []
        if self._classifier is None:
            return [[Suggestion(bucket, 1.0) for bucket in self._buckets] for _ in payments]
        chances = self._classifier.predict_proba(self._features([self._known_code(p) for p in payments]))
        best = np.argsort(-chances, axis=1, kind="stable")[:, :SUGGESTIONS]
        return [
            [Suggestion(self._buckets[n], float(row[n])) for n in order]
            for row, order in zip(chances, best, strict=True)
        ]
