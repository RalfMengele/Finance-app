from decimal import Decimal

import pytest

from app.labels import label_for


# Scenario: transaction-import / Card payment
# Scenario: transaction-import / Card payment of zero
# Scenario: transaction-import / Card fee
# Scenario: transaction-import / Card refund
# Scenario: transaction-import / Transfer or direct debit
# Scenario: transaction-import / Deposit or interest on cash
# Scenario: transaction-import / Investment activity
# Scenario: transaction-import / New type from Trade Republic
@pytest.mark.parametrize(
    "category, type_, asset_class, amount, expected",
    [
        ("CASH", "CARD_TRANSACTION", "", "-5", "spending"),
        ("CASH", "CARD_TRANSACTION_INTERNATIONAL", "", "-5", "spending"),
        ("CASH", "CARD_TRANSACTION", "", "5", "refund"),
        ("CASH", "CARD_TRANSACTION_INTERNATIONAL", "", "5", "refund"),
        ("CASH", "CARD_TRANSACTION", "", "0", "spending"),
        ("CASH", "CARD_ORDERING_FEE", "", "-5", "spending"),
        ("CASH", "TRANSFER_OUTBOUND", "", "-5", "spending"),
        ("CASH", "TRANSFER_INBOUND", "", "5", "money_in"),
        ("CASH", "TRANSFER_DIRECT_DEBIT_INBOUND", "", "-5", "spending"),
        ("CASH", "TRANSFER_INSTANT_INBOUND", "", "-5", "spending"),
        ("CASH", "CUSTOMER_INPAYMENT", "", "50.50", "money_in"),
        ("CASH", "INTEREST_PAYMENT", "", "2.41", "money_in"),
        ("CASH", "INTEREST_PAYMENT", "BOND", "2.41", "investing"),
        ("CASH", "DIVIDEND", "STOCK", "3", "investing"),
        ("CASH", "DIVIDEND", "STOCK", "-3", "investing"),
        ("CASH", "DISTRIBUTION", "FUND", "3", "investing"),
        ("CASH", "FINAL_MATURITY", "BOND", "100", "investing"),
        ("CASH", "LIQUIDATION_PROCEEDS", "SYNTHETIC", "1", "investing"),
        ("CASH", "PRIVATE_MARKET_BUY", "PRIVATE_FUND", "-100", "investing"),
        ("CASH", "BENEFITS_SAVEBACK", "", "1", "investing"),
        ("CASH", "TAX_OPTIMIZATION", "", "-1", "investing"),
        ("TRADING", "BUY", "FUND", "-100", "investing"),
        ("TRADING", "SOMETHING_NEW", "FUND", "-100", "investing"),
        ("DELIVERY", "FREE_RECEIPT", "CRYPTO", None, "investing"),
        ("CORPORATE_ACTION", "SPIN_OFF", "STOCK", None, "investing"),
        ("CASH", "SOMETHING_NEW", "", "-5", "needs_review"),
        ("SOMETHING_NEW", "BUY", "", "-5", "needs_review"),
    ],
)
def test_label(category, type_, asset_class, amount, expected):
    assert label_for(category, type_, asset_class, None if amount is None else Decimal(amount)) == expected
