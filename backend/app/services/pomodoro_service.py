from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import PomodoroSession, Task, User
from app.schemas.pomodoro import PomodoroSummary, SessionCreate


def create_session(db: Session, user: User, data: SessionCreate) -> PomodoroSession:
    if data.task_id is not None:
        owned = db.scalar(select(Task.id).where(Task.id == data.task_id, Task.user_id == user.id))
        if owned is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Task tidak ditemukan")
    session = PomodoroSession(user_id=user.id, **data.model_dump())
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def list_sessions(db: Session, user: User, limit: int = 50) -> list[PomodoroSession]:
    stmt = (
        select(PomodoroSession).where(PomodoroSession.user_id == user.id)
        .order_by(PomodoroSession.created_at.desc(), PomodoroSession.id.desc()).limit(limit)
    )
    return list(db.scalars(stmt))


def get_summary(db: Session, user: User, tz_offset: int = 0) -> PomodoroSummary:
    now = datetime.now(timezone.utc)
    local_midnight = (now + timedelta(minutes=tz_offset)).replace(hour=0, minute=0, second=0, microsecond=0)
    start_of_today = local_midnight - timedelta(minutes=tz_offset)  # kembali ke UTC

    S = PomodoroSession
    focus_done = (S.user_id == user.id, S.session_type == "focus", S.completed.is_(True))

    def one(column, *conditions) -> int:
        return db.scalar(select(column).where(*conditions)) or 0

    return PomodoroSummary(
        total_sessions=one(func.count(S.id), S.user_id == user.id),
        completed_focus_sessions=one(func.count(S.id), *focus_done),
        total_focus_minutes=one(func.sum(S.duration), *focus_done),
        today_focus_sessions=one(func.count(S.id), *focus_done, S.created_at >= start_of_today),
        today_focus_minutes=one(func.sum(S.duration), *focus_done, S.created_at >= start_of_today),
    )
