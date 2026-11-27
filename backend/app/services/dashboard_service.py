from datetime import date, datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Task, User
from app.schemas.dashboard import DashboardSummary
from app.schemas.task import TaskOut

DUE_SOON_DAYS = 3


def local_today(tz_offset: int) -> date:
    """Tanggal 'hari ini' di zona waktu pengguna (tz_offset = menit dari UTC, WIB = 420)."""
    return (datetime.now(timezone.utc) + timedelta(minutes=tz_offset)).date()


def get_summary(db: Session, user: User, tz_offset: int = 0) -> DashboardSummary:
    today = local_today(tz_offset)
    mine = Task.user_id == user.id
    open_ = (mine, Task.is_completed.is_(False))

    def count(*conditions) -> int:
        return db.scalar(select(func.count()).select_from(Task).where(*conditions)) or 0

    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    by_priority = {p: count(*open_, Task.priority == p) for p in ("low", "medium", "high")}
    upcoming = db.scalars(
        select(Task).where(*open_).order_by(Task.deadline.is_(None), Task.deadline, Task.id).limit(5)
    )
    total, completed = count(mine), count(mine, Task.is_completed.is_(True))
    return DashboardSummary(
        total=total,
        completed=completed,
        incomplete=total - completed,
        overdue=count(*open_, Task.deadline < today),
        due_soon=count(*open_, Task.deadline >= today, Task.deadline <= today + timedelta(days=DUE_SOON_DAYS)),
        by_priority=by_priority,
        created_last_7_days=count(mine, Task.created_at >= week_ago),
        completed_last_7_days=count(mine, Task.completed_at >= week_ago),
        upcoming=[TaskOut.model_validate(t) for t in upcoming],
    )
