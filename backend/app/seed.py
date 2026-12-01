from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models
from .seed_data import APPOINTMENTS, DEPARTMENTS, JOURNEY


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(models.Department.id).limit(1)) is not None:
        return
    for d in DEPARTMENTS:
        row = {k: v for k, v in d.items() if k != "keywords"}
        db.add(models.Department(**row, keywords="|".join(d["keywords"])))
    for j in JOURNEY:
        db.add(models.JourneyStep(**j))
    for a in APPOINTMENTS:
        db.add(models.Appointment(**a))
    db.commit()
