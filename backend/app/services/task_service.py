from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Task, User
from app.models.user import utcnow
from app.schemas.task import TaskCreate, TaskPatch, TaskUpdate


def list_tasks(
    db: Session, user: User, q: str | None = None, completed: bool | None = None,
    priority: str | None = None, category: str | None = None,
) -> list[Task]:
    stmt = select(Task).where(Task.user_id == user.id)  # hanya milik user ini
    if q:
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(or_(Task.title.ilike(like), Task.category.ilike(like), Task.description.ilike(like)))
    if completed is not None:
        stmt = stmt.where(Task.is_completed == completed)
    if priority:
        stmt = stmt.where(Task.priority == priority)
    if category:
        stmt = stmt.where(Task.category == category)
    # deadline terdekat dulu, task tanpa deadline di akhir
    stmt = stmt.order_by(Task.deadline.is_(None), Task.deadline, Task.id)
    return list(db.scalars(stmt))


def get_task(db: Session, user: User, task_id: int) -> Task:
    task = db.scalar(select(Task).where(Task.id == task_id, Task.user_id == user.id))
    if task is None:  # 404 (bukan 403) agar keberadaan task user lain tidak terbongkar
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Task tidak ditemukan")
    return task


def _set_completed(task: Task, value: bool) -> None:
    if task.is_completed != value:
        task.is_completed = value
        task.completed_at = utcnow() if value else None


def create_task(db: Session, user: User, data: TaskCreate) -> Task:
    task = Task(user_id=user.id, **data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, user: User, task_id: int, data: TaskUpdate) -> Task:
    task = get_task(db, user, task_id)
    for key, value in data.model_dump(exclude={"is_completed"}).items():
        setattr(task, key, value)
    if data.is_completed is not None:
        _set_completed(task, data.is_completed)
    db.commit()
    db.refresh(task)
    return task


def patch_task(db: Session, user: User, task_id: int, data: TaskPatch) -> Task:
    task = get_task(db, user, task_id)
    changes = data.model_dump(exclude_unset=True)
    for key in ("title", "description", "priority", "category", "is_completed"):
        if changes.get(key, 0) is None:  # null tidak boleh untuk kolom wajib
            changes.pop(key)
    if "is_completed" in changes:
        _set_completed(task, changes.pop("is_completed"))
    for key, value in changes.items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, user: User, task_id: int) -> None:
    db.delete(get_task(db, user, task_id))
    db.commit()
