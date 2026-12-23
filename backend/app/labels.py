"""Decides what kind of transaction a row is. New Trade Republic types are added here."""

from decimal import Decimal
from enum import StrEnum


class Label(StrEnum):
    SPENDING = "spending"
    REFUND = "refund"
    MONEY_IN = "money_in"
    INVESTING = "investing"
    NEEDS_REVIEW = "needs_review"


INVESTING_CATEGORIES = {"TRADING", "DELIVERY", "CORPORATE_ACTION"}
INVESTING_CASH_TYPES = {
    "BENEFITS_SAVEBACK",
    "DISTRIBUTION",
    "DIVIDEND",
    "FINAL_MATURITY",
    "LIQUIDATION_DIVIDEND",
    "LIQUIDATION_PROCEEDS",
    "PRIVATE_MARKET_BUY",
    "TAX_OPTIMIZATION",
}


def label_for(category: str, type_: str, asset_class: str, amount: Decimal | None) -> Label:
    if category in INVESTING_CATEGORIES:
        return Label.INVESTING
    if category != "CASH" or amount is None:
        return Label.NEEDS_REVIEW

    if type_.startswith("CARD_TRANSACTION"):
        return Label.REFUND if amount > 0 else Label.SPENDING
    if type_ == "CARD_ORDERING_FEE":
        return Label.SPENDING
    if type_.startswith("TRANSFER_"):
        # The sign decides: "INBOUND" direct debits take money out.
        return Label.SPENDING if amount < 0 else Label.MONEY_IN
    if type_ == "CUSTOMER_INPAYMENT":
        return Label.MONEY_IN
    if type_ == "INTEREST_PAYMENT":
        return Label.INVESTING if asset_class else Label.MONEY_IN
    if type_ in INVESTING_CASH_TYPES:
        return Label.INVESTING
    return Label.NEEDS_REVIEW
