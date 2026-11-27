# Import semua model agar terdaftar di Base.metadata (dipakai create_all)
from app.models.pomodoro import PomodoroSession  # noqa: F401
from app.models.settings import UserSettings  # noqa: F401
from app.models.task import Task  # noqa: F401
from app.models.user import User  # noqa: F401
