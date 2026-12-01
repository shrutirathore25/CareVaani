from contextlib import asynccontextmanager
from datetime import date, timedelta
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

load_dotenv()

from . import models, schemas  # noqa: E402
from .assistant import respond  # noqa: E402
from .database import SessionLocal, engine, get_db  # noqa: E402
from .groq_client import rephrase  # noqa: E402
from .seed import seed_if_empty  # noqa: E402

REPHRASE_OK = {"department", "directions", "registration_first", "registration_returning", "next_step", "appointments", "discharge"}


@asynccontextmanager
async def lifespan(_: FastAPI):
    models.Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed_if_empty(db)
    yield


app = FastAPI(title="CareVaani API (sample hospital data)", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _departments(db: Session) -> list[dict]:
    return [d.as_dict() for d in db.scalars(select(models.Department).order_by(models.Department.id))]


def _journey(db: Session) -> list[dict]:
    return [s.as_dict() for s in db.scalars(select(models.JourneyStep).order_by(models.JourneyStep.step_order))]


def _appointments(db: Session) -> list[dict]:
    names = {d["id"]: d["name"] for d in _departments(db)}
    out = []
    for a in db.scalars(select(models.Appointment).order_by(models.Appointment.days_from_now)):
        out.append({
            "id": a.id, "date": (date.today() + timedelta(days=a.days_from_now)).isoformat(), "time": a.time,
            "department_id": a.department_id, "department_name": names.get(a.department_id, ""),
            "doctor": a.doctor, "reminder": a.reminder, "is_simulated": True, "days_from_now": a.days_from_now,
        })
    return out


@app.get("/health")
def health():
    return {"status": "ok", "data": "simulated sample hospital"}


@app.get("/departments", response_model=list[schemas.DepartmentOut])
def list_departments(db: Session = Depends(get_db)):
    return _departments(db)


# NOTE: /departments/search must be declared before /departments/{id}
@app.get("/departments/search", response_model=list[schemas.DepartmentOut])
def search_departments(q: str = Query(min_length=1, max_length=100), db: Session = Depends(get_db)):
    needle = q.strip().lower()
    return [d for d in _departments(db)
            if needle in d["name"].lower() or needle in d["name_hi"] or needle in d["description"].lower()
            or any(needle in k.lower() for k in d["keywords"])]


@app.get("/departments/{dept_id}", response_model=schemas.DepartmentOut)
def get_department(dept_id: int, db: Session = Depends(get_db)):
    for d in _departments(db):
        if d["id"] == dept_id:
            return d
    raise HTTPException(status_code=404, detail="Department not found in hospital directory")


@app.get("/appointments", response_model=list[schemas.AppointmentOut])
def appointments(db: Session = Depends(get_db)):
    return _appointments(db)


@app.get("/patient-journey", response_model=schemas.JourneyOut)
def patient_journey(db: Session = Depends(get_db)):
    steps = _journey(db)
    current: Optional[int] = next((s["step_order"] for s in steps if s["status"] == "current"), None)
    return {"simulated": True, "steps": steps, "current_step": current}


@app.get("/hospital/map")
def hospital_map(db: Session = Depends(get_db)):
    return {
        "simulated": True,
        "view_box": [0, 0, 800, 400],
        "blocks": [
            {"id": "A", "name": "Block A", "x": 20, "y": 40, "w": 360, "h": 320},
            {"id": "B", "name": "Block B", "x": 420, "y": 40, "w": 360, "h": 320},
        ],
        "floors": [{"floor": 0, "label": "Ground Floor"}, {"floor": 1, "label": "First Floor"}, {"floor": 2, "label": "Second Floor"}],
        "entrance": {"block": "A", "floor": 0, "x": 200, "y": 360, "label": "Main Entrance"},
        "rooms": _departments(db),
    }


@app.post("/assistant/chat", response_model=schemas.ChatResponse)
def chat(req: schemas.ChatRequest, db: Session = Depends(get_db)):
    result = respond(req.message, req.language, req.context, _departments(db), _journey(db), _appointments(db))
    result["source"] = "rules"
    if result["intent"] in REPHRASE_OK:
        better = rephrase(result["reply"], result["language"])
        if better:
            result["reply"], result["source"] = better, "groq"
    return result

from app.voice_stt import router as voice_router
app.include_router(voice_router)

