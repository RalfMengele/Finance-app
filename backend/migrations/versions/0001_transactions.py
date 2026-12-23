"""Imports and transactions"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.create_table(
        "imports",
        sa.Column("id", sa.BigInteger, sa.Identity(), primary_key=True),
        sa.Column("file_name", sa.Text, nullable=False),
        sa.Column("imported_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("added", sa.Integer, nullable=False),
        sa.Column("already_imported", sa.Integer, nullable=False),
        sa.Column("conflicts", sa.Integer, nullable=False),
        sa.Column("not_imported", sa.Integer, nullable=False),
    )
    op.create_table(
        "transactions",
        sa.Column("id", sa.BigInteger, sa.Identity(), primary_key=True),
        sa.Column("import_id", sa.BigInteger, sa.ForeignKey("imports.id"), nullable=False),
        sa.Column("transaction_id", sa.Text, nullable=False, unique=True),
        sa.Column("date", sa.Date, nullable=False),
        sa.Column("occurred_at", sa.DateTime(timezone=True)),
        sa.Column("category", sa.Text, nullable=False),
        sa.Column("type", sa.Text, nullable=False),
        sa.Column("name", sa.Text, nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("amount", sa.Numeric),
        sa.Column("fee", sa.Numeric),
        sa.Column("tax", sa.Numeric),
        sa.Column("total", sa.Numeric, nullable=False),
        sa.Column("label", sa.Text, nullable=False),
        sa.Column("raw", sa.JSON, nullable=False),
        sa.CheckConstraint(
            "label IN ('spending', 'refund', 'money_in', 'investing', 'needs_review')", name="known_label"
        ),
    )
    op.create_index("transactions_newest", "transactions", [sa.text("date DESC"), sa.text("id DESC")])


def downgrade() -> None:
    op.drop_table("transactions")
    op.drop_table("imports")
