from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models import User, UserSettings
from app.schemas.auth import LoginRequest, RegisterRequest


def register_user(db: Session, data: RegisterRequest) -> User:
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email sudah terdaftar")
    user = User(name=data.name, email=email, hashed_password=hash_password(data.password))
    user.settings = UserSettings()  # pengaturan default dibuat bersamaan dengan akun
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate(db: Session, data: LoginRequest) -> User:
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user is None or not verify_password(data.password, user.hashed_password):
        # pesan sengaja sama agar tidak membocorkan email mana yang terdaftar
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email atau password salah")
    return user
