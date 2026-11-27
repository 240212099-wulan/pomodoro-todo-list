from pydantic import BaseModel, Field

from app.schemas.auth import Name


class ProfileUpdate(BaseModel):
    name: Name
    avatar: str = Field(min_length=1, max_length=8)
