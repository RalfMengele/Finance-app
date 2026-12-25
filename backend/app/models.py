from sqlalchemy import (
    JSON,
    BigInteger,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    MetaData,
    Numeric,
    Table,
    Text,
    func,
)

metadata = MetaData()

imports = Table(
    "imports",
    metadata,
    Column("id", BigInteger, Identity(), primary_key=True),
    Column("file_name", Text, nullable=False),
    Column("imported_at", DateTime(timezone=True), server_default=func.now(), nullable=False),
    Column("added", Integer, nullable=False),
    Column("already_imported", Integer, nullable=False),
    Column("conflicts", Integer, nullable=False),
    Column("not_imported", Integer, nullable=False),
)

buckets = Table(
    "buckets",
    metadata,
    Column("id", BigInteger, Identity(), primary_key=True),
    Column("name", Text, nullable=False),
    Column("kind", Text, nullable=False),  # normal, general or not_spending
    Column("starter_key", Text, unique=True),  # links a default bucket to app.starter
)

transactions = Table(
    "transactions",
    metadata,
    Column("id", BigInteger, Identity(), primary_key=True),
    Column("import_id", BigInteger, ForeignKey("imports.id"), nullable=False),
    Column("transaction_id", Text, nullable=False, unique=True),
    Column("date", Date, nullable=False),
    Column("occurred_at", DateTime(timezone=True)),
    Column("category", Text, nullable=False),
    Column("type", Text, nullable=False),
    Column("name", Text, nullable=False),
    Column("description", Text, nullable=False),
    Column("amount", Numeric),
    Column("fee", Numeric),
    Column("tax", Numeric),
    Column("total", Numeric, nullable=False),
    Column("label", Text, nullable=False),
    # All original columns as text, in file order (JSON keeps the order, JSONB would not).
    Column("raw", JSON, nullable=False),
    # Only spending and refunds have a bucket.
    Column("bucket_id", BigInteger, ForeignKey("buckets.id")),
    Column("bucket_source", Text),  # user, model or unsure
    Column("suggestions", JSON(none_as_null=True)),  # up to three: {"bucket_id", "confidence"}
)
