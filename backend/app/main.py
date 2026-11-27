from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (mendaftarkan semua tabel)
from app.core.config import settings
from app.database import Base, engine
from app.routers import auth, dashboard, pomodoro, profile, tasks
from app.routers import settings as settings_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)  # buat tabel jika belum ada
    yield


app = FastAPI(title="Snoopy Task Hub API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

for r in (auth.router, tasks.router, dashboard.router, pomodoro.router, profile.router, settings_router.router):
    app.include_router(r)


@app.get("/", tags=["Health"])
def health():
    return {"status": "ok", "app": "Snoopy Task Hub API"}
