import os

# Harus diset SEBELUM app di-import: test memakai SQLite in-memory, bukan PostgreSQL asli.
os.environ["DATABASE_URL"] = "sqlite://"
os.environ["SECRET_KEY"] = "kunci-rahasia-khusus-testing"
os.environ["CORS_ORIGINS"] = "http://localhost:3000"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    return TestClient(app)


def register(client, email="lulu@example.com", name="Lulu", password="rahasia123"):
    res = client.post("/api/auth/register", json={"name": name, "email": email, "password": password})
    assert res.status_code == 201, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.fixture
def auth(client):
    return register(client)


@pytest.fixture
def other_auth(client):
    return register(client, email="budi@example.com", name="Budi")
