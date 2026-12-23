import os

from sqlalchemy import create_engine

# pool_pre_ping lets the app recover by itself after the database restarts.
engine = create_engine(
    os.environ["DATABASE_URL"],
    pool_pre_ping=True,
    connect_args={"connect_timeout": 3},
)
