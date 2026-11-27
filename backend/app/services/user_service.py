from sqlalchemy.orm import Session

from app.models import User, UserSettings
from app.schemas.profile import ProfileUpdate
from app.schemas.settings import SettingsIn, SettingsOut


def update_profile(db: Session, user: User, data: ProfileUpdate) -> User:
    user.name = data.name
    user.avatar = data.avatar
    db.commit()
    db.refresh(user)
    return user


def _get_or_create_settings(db: Session, user: User) -> UserSettings:
    if user.settings is None:
        user.settings = UserSettings()
        db.commit()
        db.refresh(user)
    return user.settings


def _to_out(s: UserSettings) -> SettingsOut:
    return SettingsOut(
        dark=s.dark_mode, notify=s.notification_preference,
        focus=s.focus_duration, short=s.short_break_duration, long=s.long_break_duration,
    )


def get_settings(db: Session, user: User) -> SettingsOut:
    return _to_out(_get_or_create_settings(db, user))


def update_settings(db: Session, user: User, data: SettingsIn) -> SettingsOut:
    s = _get_or_create_settings(db, user)
    s.dark_mode, s.notification_preference = data.dark, data.notify
    s.focus_duration, s.short_break_duration, s.long_break_duration = data.focus, data.short, data.long
    db.commit()
    db.refresh(s)
    return _to_out(s)
