from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import User
from app.schemas.dashboard import DashboardSummary
from app.services import dashboard_service

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def summary(
    tz_offset: int = Query(0, ge=-840, le=840, description="Selisih menit zona waktu dari UTC (WIB = 420)"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return dashboard_service.get_summary(db, user, tz_offset)
