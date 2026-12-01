# CareVaani

**Your Hospital Journey, Just a Conversation Away.**

CareVaani is a voice-first hospital navigation and assistance web application. Patients and caregivers can ask for department locations, registration guidance, laboratory locations, and the next step in their hospital journey in English, Hindi, or Hinglish. The application provides written and spoken responses and highlights destinations on a hospital floor map.

> **Data notice:** Hospital, appointment, and patient-journey information uses simulated sample data. CareVaani provides administrative and navigation assistance only; it does not provide medical advice.

## Features

- Voice input and spoken responses in English, Hindi, and Hinglish, with text input as an alternative
- Hospital department directory and search
- Interactive hospital floor map with highlighted destinations
- Registration guidance for new and returning patients
- Laboratory and patient-journey guidance
- Sample appointments, reminders, discharge guidance, and conversation history
- Local sample-data fallback when the backend is unavailable

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Lucide |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Database | SQLite |
| Speech-to-text | Groq Whisper through the backend |
| Text-to-speech | Browser SpeechSynthesis |
| AI responses | Optional Groq integration with rule-based fallback |

## Project Structure

```text
CareVaani/
├── backend/
│   ├── app/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    ├── package.json
    └── .env.example
```

## Requirements

- Python 3.10 or later
- Node.js 18 or later
- Chrome or Edge recommended for browser voice features

## Installation and Setup

### 1. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Add your `GROQ_API_KEY` to `backend/.env` if you want to use the Groq-powered voice and AI features. Then start the backend:

```powershell
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the application at `http://localhost:5173`.

## Environment Variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `GROQ_API_KEY` | Enables Groq-powered transcription and AI responses |
| `frontend/.env` | `VITE_API_URL` | Backend API URL; typically `http://localhost:8000` |

Do not commit `.env` files or API keys.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/departments` | List hospital departments |
| GET | `/departments/{id}` | Retrieve department details |
| GET | `/departments/search` | Search departments |
| POST | `/assistant/chat` | Send a message to the assistant |
| GET | `/appointments` | Retrieve sample appointments |
| GET | `/patient-journey` | Retrieve sample patient-journey information |
| GET | `/hospital/map` | Retrieve hospital map data |
| GET | `/voice/status` | Check voice-service configuration |
| POST | `/voice/transcribe` | Transcribe recorded speech |

Interactive API documentation is available at `http://localhost:8000/docs` while the backend is running.

## Tests

Backend:

```powershell
cd backend
pytest
```

Frontend:

```powershell
cd frontend
npx vitest run
```

## Limitations

- Uses simulated sample data and is not connected to a real hospital information system.
- Speech recognition, including Hinglish, may not always be accurate.
- Voice features require microphone permission and an internet connection.
- The project does not currently include user authentication.
