from tests.conftest import register


def test_register_success_hides_password(client):
    res = client.post("/api/auth/register", json={"name": "Lulu", "email": "a@b.com", "password": "rahasia123"})
    assert res.status_code == 201
    body = res.json()
    assert body["access_token"] and body["user"]["email"] == "a@b.com"
    assert "password" not in str(body).lower()


def test_register_duplicate_email_rejected(client):
    register(client)
    res = client.post("/api/auth/register", json={"name": "X", "email": "LULU@example.com", "password": "rahasia123"})
    assert res.status_code == 409


def test_register_invalid_input_rejected(client):
    bad = [
        {"name": "Lulu", "email": "bukan-email", "password": "rahasia123"},
        {"name": "Lulu", "email": "a@b.com", "password": "pendek1"},
        {"name": "Lulu", "email": "a@b.com", "password": "hurufsaja"},
        {"name": "", "email": "a@b.com", "password": "rahasia123"},
    ]
    for payload in bad:
        assert client.post("/api/auth/register", json=payload).status_code == 422


def test_login_success(client):
    register(client)
    res = client.post("/api/auth/login", json={"email": "lulu@example.com", "password": "rahasia123"})
    assert res.status_code == 200
    assert res.json()["token_type"] == "bearer"


def test_login_wrong_credentials_rejected(client):
    register(client)
    wrong_pw = client.post("/api/auth/login", json={"email": "lulu@example.com", "password": "salah12345"})
    unknown = client.post("/api/auth/login", json={"email": "tidakada@example.com", "password": "rahasia123"})
    assert wrong_pw.status_code == 401 and unknown.status_code == 401


def test_me_returns_current_user(client, auth):
    res = client.get("/api/auth/me", headers=auth)
    assert res.status_code == 200 and res.json()["name"] == "Lulu"


def test_protected_endpoints_reject_anonymous_and_bad_token(client):
    paths = ["/api/auth/me", "/api/tasks", "/api/dashboard/summary", "/api/pomodoro/sessions",
             "/api/pomodoro/summary", "/api/profile", "/api/settings"]
    for p in paths:
        assert client.get(p).status_code == 401, p
        assert client.get(p, headers={"Authorization": "Bearer token-palsu"}).status_code == 401, p


def test_password_is_hashed_in_database(client):
    from app.database import SessionLocal
    from app.models import User

    register(client)
    with SessionLocal() as db:
        user = db.query(User).one()
        assert user.hashed_password != "rahasia123" and user.hashed_password.startswith("$2")
