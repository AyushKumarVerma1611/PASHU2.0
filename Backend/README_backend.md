# Backend Setup (Flask + MongoDB Atlas + AI Providers)

## 1) Prerequisites
- Python 3.10+
- MongoDB Atlas cluster (connection string)
- OpenAI or Gemini API key (optional, enables live AI)

## 2) Install dependencies
```bash
cd Backend
python -m venv .venv
# Windows PowerShell
. .venv/Scripts/Activate.ps1
pip install -r requirements.txt
```

## 3) Environment variables
Create a `.env` in `Backend/` with:
```
FLASK_ENV=development
FLASK_SECRET=change_this_secret
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

MONGODB_URI=<your_atlas_uri>
MONGODB_DB=pashu

# Optional AI
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
```

## 4) Run the server
```bash
python app.py
```
The API will listen on http://localhost:5000.

## 5) API Endpoints
- Auth
  - POST `/api/auth/register` { username, email, password }
  - POST `/api/auth/login` { email, password }
  - GET  `/api/auth/me` (Bearer token)
- AI
  - POST `/api/predict` form-data: file=<image> (optional Bearer token to save history)
  - POST `/api/chat` { message }
- History (Bearer token)
  - GET `/api/history/` list
  - DELETE `/api/history/:id`
- Settings (Bearer token)
  - GET `/api/settings/`
  - PUT `/api/settings/profile` { fullName, email }
  - PUT `/api/settings/preferences` { notifications, units }
  - DELETE `/api/settings/delete`
- Misc
  - GET `/api/health`
  - GET `/api/breeds`

## 6) Notes
- AI provider functions default to safe placeholder outputs unless `OPENAI_API_KEY` or `GEMINI_API_KEY` is set.
- Uploaded images are not stored; prediction results are recorded in history for authenticated users.
- Adjust CORS `CLIENT_ORIGIN` to your frontend dev URL (Vite default: http://localhost:5173).
