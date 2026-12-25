import os

import psycopg
import pytest

ADMIN_URL = os.environ["TEST_DATABASE_ADMIN_URL"]
NAME = "finance_pytest"
os.environ["DATABASE_URL"] = ADMIN_URL.replace("postgresql://", "postgresql+psycopg://").rsplit("/", 1)[0] + "/" + NAME


@pytest.fixture(scope="session", autouse=True)
def database():
    with psycopg.connect(ADMIN_URL, autocommit=True) as connection:
        connection.execute(f"DROP DATABASE IF EXISTS {NAME} WITH (FORCE)")
        connection.execute(f"CREATE DATABASE {NAME}")
    from alembic import command
    from alembic.config import Config

    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture(scope="session")
def default_buckets(database):
    from sqlalchemy import select

    from app.db import engine
    from app.models import buckets

    with engine.connect() as connection:
        rows = connection.execute(select(buckets).order_by(buckets.c.id)).mappings()
        return [{key: value for key, value in row.items() if key != "id"} for row in rows]


@pytest.fixture
def engine(default_buckets):
    from sqlalchemy import insert, text

    from app.db import engine
    from app.models import buckets

    with engine.begin() as connection:
        connection.execute(text("TRUNCATE imports, transactions, buckets RESTART IDENTITY CASCADE"))
        connection.execute(insert(buckets), default_buckets)
    return engine


@pytest.fixture
def client(engine):
    from fastapi.testclient import TestClient

    from app.main import app

    return TestClient(app)


@pytest.fixture
def upload(client):
    def send(content: str | bytes, name: str = "export.csv"):
        data = content.encode() if isinstance(content, str) else content
        return client.post("/api/imports", files={"file": (name, data, "text/csv")})

    return send
