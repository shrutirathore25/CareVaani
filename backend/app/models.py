from typing import Optional

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from .seed_data import FLOOR_LABELS


class Base(DeclarativeBase):
    pass


class Department(Base):
    __tablename__ = "departments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    name_hi: Mapped[str] = mapped_column(String(150))
    kind: Mapped[str] = mapped_column(String(30))
    block: Mapped[str] = mapped_column(String(2))
    floor: Mapped[int] = mapped_column(Integer)
    landmark: Mapped[str] = mapped_column(String(200))
    landmark_hi: Mapped[str] = mapped_column(String(250))
    description: Mapped[str] = mapped_column(Text)
    keywords: Mapped[str] = mapped_column(Text)  # comma separated
    map_x: Mapped[int] = mapped_column(Integer)
    map_y: Mapped[int] = mapped_column(Integer)
    map_w: Mapped[int] = mapped_column(Integer)
    map_h: Mapped[int] = mapped_column(Integer)

    def as_dict(self) -> dict:
        return {
            "id": self.id, "name": self.name, "name_hi": self.name_hi, "kind": self.kind,
            "block": self.block, "floor": self.floor, "floor_label": FLOOR_LABELS.get(self.floor, str(self.floor)),
            "landmark": self.landmark, "landmark_hi": self.landmark_hi, "description": self.description,
            "keywords": [k for k in self.keywords.split("|") if k],
            "map_x": self.map_x, "map_y": self.map_y, "map_w": self.map_w, "map_h": self.map_h,
        }


class JourneyStep(Base):
    __tablename__ = "journey_steps"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    step_order: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(100))
    title_hi: Mapped[str] = mapped_column(String(150))
    status: Mapped[str] = mapped_column(String(20))
    department_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    description: Mapped[str] = mapped_column(Text)

    def as_dict(self) -> dict:
        return {"step_order": self.step_order, "title": self.title, "title_hi": self.title_hi,
                "status": self.status, "department_id": self.department_id, "description": self.description}


class Appointment(Base):
    __tablename__ = "appointments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    days_from_now: Mapped[int] = mapped_column(Integer)
    time: Mapped[str] = mapped_column(String(20))
    department_id: Mapped[int] = mapped_column(Integer)
    doctor: Mapped[str] = mapped_column(String(100))
    reminder: Mapped[str] = mapped_column(Text)
