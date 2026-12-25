"""Buckets. The app sorts stored transactions into them when it starts."""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"

DEFAULTS = [
    ("groceries", "Groceries"),
    ("eating_out", "Eating out"),
    ("housing", "Housing"),
    ("utilities", "Utilities and internet"),
    ("transport", "Transport"),
    ("health", "Health and care"),
    ("insurance", "Insurance"),
    ("shopping", "Shopping"),
    ("leisure", "Leisure"),
    ("subscriptions", "Subscriptions"),
    ("holidays", "Holidays"),
    ("gifts", "Gifts"),
]


def upgrade() -> None:
    buckets = op.create_table(
        "buckets",
        sa.Column("id", sa.BigInteger, sa.Identity(), primary_key=True),
        sa.Column("name", sa.Text, nullable=False),
        sa.Column("kind", sa.Text, nullable=False),
        sa.Column("starter_key", sa.Text, unique=True),
        sa.CheckConstraint("kind IN ('normal', 'general', 'not_spending')", name="known_kind"),
    )
    op.create_index("bucket_name_once", "buckets", [sa.text("lower(name)")], unique=True)
    op.create_index("fixed_bucket_once", "buckets", ["kind"], unique=True, postgresql_where=sa.text("kind <> 'normal'"))
    op.bulk_insert(
        buckets,
        [{"name": name, "kind": "normal", "starter_key": key} for key, name in DEFAULTS]
        + [
            {"name": "General expenses", "kind": "general", "starter_key": None},
            {"name": "Not spending", "kind": "not_spending", "starter_key": None},
        ],
    )
    op.add_column("transactions", sa.Column("bucket_id", sa.BigInteger, sa.ForeignKey("buckets.id")))
    op.add_column("transactions", sa.Column("bucket_source", sa.Text))
    op.add_column("transactions", sa.Column("suggestions", sa.JSON))
    op.create_check_constraint(
        "known_bucket_source", "transactions", "bucket_source IN ('user', 'model', 'unsure')"
    )
    op.create_index("transactions_bucket", "transactions", ["bucket_id"])


def downgrade() -> None:
    for column in ("suggestions", "bucket_source", "bucket_id"):
        op.drop_column("transactions", column)
    op.drop_table("buckets")
