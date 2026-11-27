from tests.test_tasks import make


def test_save_session_and_list(client, auth):
    res = client.post("/api/pomodoro/sessions", headers=auth, json={"session_type": "focus", "duration": 25})
    assert res.status_code == 201 and res.json()["completed"] is True
    assert len(client.get("/api/pomodoro/sessions", headers=auth).json()) == 1


def test_session_linked_to_task(client, auth):
    t = make(client, auth)
    res = client.post("/api/pomodoro/sessions", headers=auth,
                      json={"session_type": "focus", "duration": 25, "task_id": t["id"]})
    assert res.status_code == 201 and res.json()["task_id"] == t["id"]


def test_session_rejects_other_users_task_and_invalid_input(client, auth, other_auth):
    t = make(client, auth)
    other = client.post("/api/pomodoro/sessions", headers=other_auth,
                        json={"session_type": "focus", "duration": 25, "task_id": t["id"]})
    assert other.status_code == 404
    for payload in [{"session_type": "nap", "duration": 25}, {"session_type": "focus", "duration": 0}]:
        assert client.post("/api/pomodoro/sessions", headers=auth, json=payload).status_code == 422


def test_sessions_are_private_per_user(client, auth, other_auth):
    client.post("/api/pomodoro/sessions", headers=auth, json={"session_type": "focus", "duration": 25})
    assert client.get("/api/pomodoro/sessions", headers=other_auth).json() == []


def test_summary_counts_only_completed_focus(client, auth):
    for payload in [
        {"session_type": "focus", "duration": 25},
        {"session_type": "focus", "duration": 30},
        {"session_type": "short", "duration": 5},
        {"session_type": "focus", "duration": 10, "completed": False},
    ]:
        client.post("/api/pomodoro/sessions", headers=auth, json=payload)
    s = client.get("/api/pomodoro/summary", headers=auth).json()
    assert s["total_sessions"] == 4
    assert s["completed_focus_sessions"] == 2 and s["total_focus_minutes"] == 55
    assert s["today_focus_sessions"] == 2
