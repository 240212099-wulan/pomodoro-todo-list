from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import User
from app.schemas.settings import SettingsIn, SettingsOut
from app.services import user_service

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("", response_model=SettingsOut)
def get_settings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return user_service.get_settings(db, user)


@router.put("", response_model=SettingsOut)
def update_settings(data: SettingsIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return user_service.update_settings(db, user, data)
