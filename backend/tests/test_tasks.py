TASK = {"title": "Belajar FastAPI", "description": "Bab auth", "deadline": "2030-01-15",
        "priority": "high", "category": "Kuliah"}


def make(client, auth, **over):
    res = client.post("/api/tasks", json={**TASK, **over}, headers=auth)
    assert res.status_code == 201, res.text
    return res.json()


def test_create_task(client, auth):
    t = make(client, auth)
    assert t["title"] == "Belajar FastAPI" and t["is_completed"] is False and t["priority"] == "high"


def test_list_tasks(client, auth):
    make(client, auth, title="A")
    make(client, auth, title="B")
    res = client.get("/api/tasks", headers=auth)
    assert res.status_code == 200 and {t["title"] for t in res.json()} == {"A", "B"}


def test_get_single_task(client, auth):
    t = make(client, auth)
    assert client.get(f"/api/tasks/{t['id']}", headers=auth).json()["id"] == t["id"]


def test_edit_task_put(client, auth):
    t = make(client, auth)
    res = client.put(f"/api/tasks/{t['id']}", headers=auth,
                     json={"title": "Judul Baru", "description": "", "deadline": None, "priority": "low", "category": "Project"})
    assert res.status_code == 200
    body = res.json()
    assert body["title"] == "Judul Baru" and body["deadline"] is None and body["priority"] == "low"


def test_mark_completed_and_incomplete(client, auth):
    t = make(client, auth)
    done = client.patch(f"/api/tasks/{t['id']}", json={"is_completed": True}, headers=auth).json()
    assert done["is_completed"] is True and done["title"] == t["title"]
    undone = client.patch(f"/api/tasks/{t['id']}", json={"is_completed": False}, headers=auth).json()
    assert undone["is_completed"] is False


def test_delete_task(client, auth):
    t = make(client, auth)
    assert client.delete(f"/api/tasks/{t['id']}", headers=auth).status_code == 204
    assert client.get(f"/api/tasks/{t['id']}", headers=auth).status_code == 404
    assert client.get("/api/tasks", headers=auth).json() == []


def test_search_and_filter(client, auth):
    make(client, auth, title="Belajar Next.js", category="Kuliah")
    make(client, auth, title="Beli kopi", category="Personal", priority="low")
    assert len(client.get("/api/tasks?q=next", headers=auth).json()) == 1
    assert len(client.get("/api/tasks?q=personal", headers=auth).json()) == 1
    assert len(client.get("/api/tasks?priority=low", headers=auth).json()) == 1


def test_invalid_input_rejected(client, auth):
    bad = [{"title": ""}, {"title": "   "}, {"title": "x", "priority": "urgent"},
           {"title": "x", "deadline": "bukan-tanggal"}, {"title": "x" * 201}]
    for payload in bad:
        assert client.post("/api/tasks", json=payload, headers=auth).status_code == 422, payload


def test_unknown_task_returns_404(client, auth):
    assert client.get("/api/tasks/9999", headers=auth).status_code == 404


def test_other_users_task_is_inaccessible(client, auth, other_auth):
    t = make(client, auth)
    url = f"/api/tasks/{t['id']}"
    assert client.get(url, headers=other_auth).status_code == 404
    assert client.put(url, headers=other_auth, json=TASK).status_code == 404
    assert client.patch(url, headers=other_auth, json={"is_completed": True}).status_code == 404
    assert client.delete(url, headers=other_auth).status_code == 404
    assert client.get("/api/tasks", headers=other_auth).json() == []
    assert client.get(url, headers=auth).json()["is_completed"] is False  # task asli tidak berubah
