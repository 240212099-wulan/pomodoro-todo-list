from pydantic import BaseModel, ConfigDict, Field


class SettingsIn(BaseModel):
    dark: bool
    notify: bool
    focus: int = Field(ge=1, le=120)
    short: int = Field(ge=1, le=120)
    long: int = Field(ge=1, le=120)


class SettingsOut(SettingsIn):
    model_config = ConfigDict(from_attributes=True)
