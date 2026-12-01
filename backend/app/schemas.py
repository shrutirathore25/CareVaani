from typing import Any, Literal, Optional

from pydantic import BaseModel, Field, field_validator


class DepartmentOut(BaseModel):
    id: int
    name: str
    name_hi: str
    kind: str
    block: str
    floor: int
    floor_label: str
    landmark: str
    landmark_hi: str
    description: str
    keywords: list[str]
    map_x: int
    map_y: int
    map_w: int
    map_h: int


class JourneyStepOut(BaseModel):
    step_order: int
    title: str
    title_hi: str
    status: Literal["completed", "current", "upcoming"]
    department_id: Optional[int] = None
    description: str


class JourneyOut(BaseModel):
    simulated: bool = True
    steps: list[JourneyStepOut]
    current_step: Optional[int] = None


class AppointmentOut(BaseModel):
    id: int
    date: str
    time: str
    department_id: int
    department_name: str
    doctor: str
    reminder: str
    is_simulated: bool = True


class Highlight(BaseModel):
    department_id: int
    floor: int
    block: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    language: Literal["en", "hi", "hinglish"] = "en"
    context: Optional[dict[str, Any]] = None

    @field_validator("message")
    @classmethod
    def not_blank(cls, v: str) -> str:
        return v.strip() or " "


class ChatResponse(BaseModel):
    reply: str
    language: Literal["en", "hi"]
    intent: str
    department: Optional[DepartmentOut] = None
    highlight: Optional[Highlight] = None
    quick_replies: list[str] = []
    context: Optional[dict[str, Any]] = None
    source: Literal["rules", "groq"] = "rules"
