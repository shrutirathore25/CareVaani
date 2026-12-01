"""Speech-to-text route that uses Groq Whisper. Key stays in backend/.env (GROQ_API_KEY)."""
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

load_dotenv(Path(__file__).resolve().parents[1] / ".env")
router = APIRouter(prefix="/voice", tags=["voice"])
URL = "https://api.groq.com/openai/v1/audio/transcriptions"
PROMPT = "Hospital assistant. Cardiology, laboratory, blood test, registration, pharmacy, OPD, appointments, discharge, map, repeat."


def _key() -> str:
    return os.getenv("GROQ_API_KEY", "").strip()


@router.get("/status")
def status():
    return {"groq_configured": bool(_key())}


@router.post("/transcribe")
async def transcribe(audio: UploadFile = File(...), language: str = Form("en")):
    if not _key():
        raise HTTPException(503, "GROQ_API_KEY is not set in backend/.env")
    data = await audio.read()
    if len(data) > 10_000_000:
        raise HTTPException(413, "Audio too large")
    form = {
        "model": os.getenv("GROQ_STT_MODEL", "whisper-large-v3"),
        "response_format": "json",
        "temperature": "0",
        "prompt": PROMPT,
    }
    if language in ("en", "hi"):  # Hinglish: let Whisper auto-detect
        form["language"] = language
    try:
        async with httpx.AsyncClient(timeout=30) as c:
            r = await c.post(URL, headers={"Authorization": f"Bearer {_key()}"}, data=form,
                             files={"file": (audio.filename or "speech.webm", data, audio.content_type or "audio/webm")})
    except httpx.HTTPError as e:
        raise HTTPException(502, f"Could not reach Groq: {e}")
    if r.status_code != 200:
        raise HTTPException(502, f"Groq error {r.status_code}: {r.text[:200]}")
    return {"text": r.json().get("text", "").strip()}
