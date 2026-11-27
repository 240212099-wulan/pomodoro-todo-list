from datetime import datetime, timedelta, timezone

from tests.test_tasks import make


def test_profile_get_and_update(client, auth):
    assert client.get("/api/profile", headers=auth).json()["name"] == "Lulu"
    res = client.put("/api/profile", headers=auth, json={"name": "Lulu Baru", "avatar": "🐱"})
    assert res.status_code == 200
    me = client.get("/api/auth/me", headers=auth).json()
    assert me["name"] == "Lulu Baru" and me["avatar"] == "🐱"
    assert client.put("/api/profile", headers=auth, json={"name": "", "avatar": "🐱"}).status_code == 422


def test_settings_default_and_update(client, auth):
    assert client.get("/api/settings", headers=auth).json() == {
        "dark": False, "notify": True, "focus": 25, "short": 5, "long": 15}
    new = {"dark": True, "notify": False, "focus": 50, "short": 10, "long": 20}
    assert client.put("/api/settings", headers=auth, json=new).json() == new
    assert client.get("/api/settings", headers=auth).json() == new  # benar-benar tersimpan
    assert client.put("/api/settings", headers=auth, json={**new, "focus": 0}).status_code == 422


def test_dashboard_summary(client, auth, other_auth):
    today = datetime.now(timezone.utc).date()  # sama dengan default tz_offset=0 di backend
    a = make(client, auth, title="Selesai", deadline=str(today))
    make(client, auth, title="Mepet", deadline=str(today + timedelta(days=1)), priority="high")
    make(client, auth, title="Telat", deadline=str(today - timedelta(days=2)), priority="low")
    make(client, auth, title="Tanpa deadline", deadline=None)
    make(client, other_auth, title="Punya orang lain")
    client.patch(f"/api/tasks/{a['id']}", json={"is_completed": True}, headers=auth)

    s = client.get("/api/dashboard/summary", headers=auth).json()
    assert (s["total"], s["completed"], s["incomplete"]) == (4, 1, 3)
    assert s["overdue"] == 1 and s["due_soon"] == 1
    assert s["by_priority"] == {"low": 1, "medium": 1, "high": 1}
    assert s["completed_last_7_days"] == 1 and s["created_last_7_days"] == 4
    assert [t["title"] for t in s["upcoming"]] == ["Telat", "Mepet", "Tanpa deadline"]


def test_database_persists_data_across_requests(client, auth):
    t = make(client, auth, title="Tersimpan")
    from app.database import SessionLocal
    from app.models import Task

    with SessionLocal() as db:  # baca langsung dari database, bukan lewat API
        row = db.get(Task, t["id"])
        assert row is not None and row.title == "Tersimpan" and row.user_id == client.get("/api/auth/me", headers=auth).json()["id"]
