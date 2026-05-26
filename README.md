# Red Flag Green Flag

KI-gestuetzte Web-App die Alltagssituationen als Red Flag oder Green Flag bewertet, mit integriertem Excuse-Generator.

**Techstarter · Kurs 25-06 · Abschlussprojekt**

---

## Idee

Der User beschreibt eine Situation. Die KI bewertet sie als Red Flag oder Green Flag mit Score und Begruendung. Bei einem Red Flag kann direkt eine Entschuldigung generiert werden. Wer nur eine Entschuldigung braucht, kann das auch ohne Analyse machen.

---

## Tech Stack

| Schicht    | Technologie                                    |
|------------|------------------------------------------------|
| Frontend   | React (Vite) + Tailwind CSS + React Router     |
| Backend    | FastAPI (Python) + Pydantic                    |
| KI         | Gemini 2.5 Flash (Google AI)                   |
| Datenbank  | PostgreSQL                                     |
| Auth       | JWT + Bcrypt                                   |
| DevOps     | Docker + docker-compose + GitHub Actions       |
| AWS        | EC2 (t3.micro) · S3 + CloudFront               |

---

## Funktionen

**Situation checken**
Situation eingeben, Tone waehlen (Direkt, Emotional, Formell, Mit Humor), Ergebnis mit Score und Begruendung.

**Excuse Generator**
Bei Red Flag direkt auf der Ergebnisseite eine Entschuldigung generieren. Oder separat ueber die Navigation aufrufen. Zielgruppe und Stil waehlbar.

---

## Arbeitsaufteilung

| Person    | Bereich                                              | Branch              |
|-----------|------------------------------------------------------|---------------------|
| Marina    | Frontend, Backend-Grundgeruest, KI-Integration       | feat/frontend       |
| Lukas     | Auth, History, PostgreSQL, Backend-Anbindung         | feat/auth-db        |
| David     | DevOps, EC2, GitHub Actions, CI/CD                   | feat/devops         |
| Miguel    | TBD                                                  | feat/miguel         |
| Roman     | TBD                                                  | feat/roman          |

---

## Branch-Strategie

PRs gehen immer nach develop, niemals direkt nach main.

---

## Setup

### Voraussetzungen
- Python 3.12+
- Node.js 20+
- Docker + docker-compose
- Google AI API Key (https://aistudio.google.com)

### Option A: Docker

```bash
cp backend/.env.example backend/.env
# backend/.env: GEMINI_API_KEY eintragen

docker-compose up --build
```

| Service   | URL                    |
|-----------|------------------------|
| Frontend  | http://localhost:80    |
| Backend   | http://localhost:8000  |
| API Docs  | http://localhost:8000/docs |

### Option B: Manuell

```powershell
# Terminal 1 — Backend
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload

# Terminal 2 — Frontend
cd frontend-rfgf
npm install
npm run dev
```

---

## MVP Checkliste

- [x] Projektstruktur
- [x] Backend Endpoints (analyze + excuse)
- [x] Gemini 2.5 Flash Integration
- [x] Frontend mit React/Vite
- [x] ToneSelector mit Animationen
- [x] Hover-Effekte durchgaengig
- [x] Docker Setup
- [ ] PostgreSQL Datenbankmodelle
- [ ] User Auth (JWT)
- [ ] History
- [ ] GitHub Actions CI/CD
- [ ] AWS EC2 Deployment