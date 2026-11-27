from pydantic import BaseModel

from app.schemas.task import TaskOut


class DashboardSummary(BaseModel):
    total: int
    completed: int
    incomplete: int
    overdue: int
    due_soon: int  # belum selesai & deadline dalam 3 hari ke depan (termasuk hari ini)
    by_priority: dict[str, int]  # jumlah task belum selesai per prioritas
    created_last_7_days: int
    completed_last_7_days: int
    upcoming: list[TaskOut]  # 5 task belum selesai dengan deadline terdekat
