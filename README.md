# Red Flag Red Flag · Green Flag + Excuse App

Zwei separate Web-Apps mit einem gemeinsamen Backend.

**Techstarter · Kurs 25-06 · Abschlussprojekt**

---

## Architektur

```
┌─────────────────────┐ ┌─────────────────────┐
│ frontend-rfgf │ │ frontend-excuse │
│ (Red Flag App) │ │ (Excuse App) │
│ Port 3000 / 5173 │ │ Port 3001 / 5174 │
└────────┬────────────┘ └──────────┬───────────┘
 │ /api/analyze/ │ /api/excuse/
 └──────────────┬──────────────┘
 ▼
 ┌─────────────────┐
 │ backend │
 │ FastAPI │
 │ Port 8000 │
 └────────┬────────┘
 │
 ┌────────▼────────┐
 │ PostgreSQL │
 │ Port 5432 │
 └─────────────────┘
```

**Cross-Promotion:**
- RFGF → zeigt bei Red Flag einen Banner → Excuse App
- Excuse → zeigt immer einen Banner → RFGF
- Situation wird per URL-Parameter übergeben (`?situation=...`)

---

## Arbeitsaufteilung (5 Personen)

| Person | Rolle | Zuständig für | Branch |
|--------|-----------------|------------------------------------------------------------------|---------------------|
| **1** | Frontend RFGF | `frontend-rfgf/` — HomePage, ResultPage, Styling | `feat/frontend-rfgf`|
| **2** | Frontend Excuse | `frontend-excuse/` — HomePage, ResultPage, Styling | `feat/frontend-excuse`|
| **3** | KI & Backend | `backend/services/claude_service.py`, analyze + excuse Endpoints | `feat/ki-backend` |
| **4** | Auth & History | JWT, `/api/auth/`, `/api/history/`, PostgreSQL Models | `feat/auth-db` |
| **5** | DevOps & Deploy | Docker, GitHub Actions, AWS EC2 + S3 + CloudFront | `feat/devops` |

---

## Lokales Setup

### Option A: Docker (alles auf einmal)

```bash
cp backend/.env.example backend/.env
# backend/.env: ANTHROPIC_API_KEY eintragen

docker-compose up --build
```

| App | URL |
|-----------------|------------------------|
| RFGF Frontend | http://localhost:3000 |
| Excuse Frontend | http://localhost:3001 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

### Option B: Manuell (Dev)

```powershell
# Terminal 1 — Backend
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env # API Key eintragen
uvicorn main:app --reload

# Terminal 2 — RFGF Frontend
cd frontend-rfgf
npm install
cp .env.example .env.local
npm run dev # → http://localhost:5173

# Terminal 3 — Excuse Frontend
cd frontend-excuse
npm install
cp .env.example .env.local
npm run dev # → http://localhost:5174
```

---

## Projektstruktur

```
projekt/
├── backend/
│ ├── main.py ← beide Apps registriert
│ ├── routers/
│ │ ├── analyze.py ← POST /api/analyze/ (RFGF)
│ │ ├── excuse.py ← POST /api/excuse/ (Excuse)
│ │ ├── auth.py ← TODO Person 4
│ │ └── history.py ← TODO Person 4
│ ├── services/
│ │ └── claude_service.py ← analyze_situation() + generate_excuse()
│ └── core/config.py
├── frontend-rfgf/
│ └── src/
│ ├── pages/
│ │ ├── HomePage.jsx ← Input + Tone-Auswahl
│ │ └── ResultPage.jsx ← Ergebnis + Cross-Promo Banner
│ └── ...
├── frontend-excuse/
│ └── src/
│ ├── pages/
│ │ ├── HomePage.jsx ← Input + Ziel + Tone + Cross-Promo Banner
│ │ └── ResultPage.jsx ← Entschuldigung + Cross-Promo Banner
│ └── ...
├── docker-compose.yml ← 4 Services: backend, rfgf, excuse, db
└── README.md
```

---

## Cross-Promotion Flow

```
User bekommt Red Flag in RFGF
 → Banner: "Brauchst du eine Entschuldigung?" → Excuse App
 → URL: http://excuse-app/?situation=<situation-text>
 → Excuse App füllt Textarea vor

User öffnet Excuse App
 → Banner auf HomePage + ResultPage: "Weißt du ob es ein Red Flag ist?" → RFGF
 → URL: http://rfgf/?situation=<situation-text>
```

---

## Regeln

- **NIEMALS** `.env` in Git pushen
- Branches: `feat/*` → `develop` → `main`
- Vor PR: `git pull origin develop`
