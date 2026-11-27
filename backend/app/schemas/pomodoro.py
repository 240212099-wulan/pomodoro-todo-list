from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SessionCreate(BaseModel):
    session_type: Literal["focus", "short", "long"]
    duration: int = Field(ge=1, le=180, description="Durasi sesi dalam menit")
    completed: bool = True
    task_id: int | None = None


class SessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    task_id: int | None
    session_type: str
    duration: int
    completed: bool
    created_at: datetime


class PomodoroSummary(BaseModel):
    total_sessions: int
    completed_focus_sessions: int
    total_focus_minutes: int
    today_focus_sessions: int
    today_focus_minutes: int
