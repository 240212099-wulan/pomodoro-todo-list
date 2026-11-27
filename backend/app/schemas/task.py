from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Priority = Literal["low", "medium", "high"]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Category = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]


class TaskCreate(BaseModel):
    title: Title
    description: str = Field(default="", max_length=2000)
    deadline: date | None = None
    priority: Priority = "medium"
    category: Category = "Umum"


class TaskUpdate(TaskCreate):
    """Untuk PUT: semua data task dikirim ulang. is_completed opsional (None = tidak diubah)."""
    is_completed: bool | None = None


class TaskPatch(BaseModel):
    """Untuk PATCH: hanya kirim field yang ingin diubah."""
    title: Title | None = None
    description: str | None = Field(default=None, max_length=2000)
    deadline: date | None = None
    priority: Priority | None = None
    category: Category | None = None
    is_completed: bool | None = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    deadline: date | None
    priority: Priority
    category: str
    is_completed: bool
    created_at: datetime
    updated_at: datetime
