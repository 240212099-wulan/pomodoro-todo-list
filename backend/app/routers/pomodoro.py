from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import User
from app.schemas.pomodoro import PomodoroSummary, SessionCreate, SessionOut
from app.services import pomodoro_service

router = APIRouter(prefix="/api/pomodoro", tags=["Pomodoro"])


@router.post("/sessions", response_model=SessionOut, status_code=status.HTTP_201_CREATED)
def create_session(data: SessionCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return pomodoro_service.create_session(db, user, data)


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(
    limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return pomodoro_service.list_sessions(db, user, limit)


@router.get("/summary", response_model=PomodoroSummary)
def summary(
    tz_offset: int = Query(0, ge=-840, le=840), db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return pomodoro_service.get_summary(db, user, tz_offset)
