# 🚩 Red Flag or Green Flag? & 🎭 Excuse Generator Pro

KI-gestützte Web-App rund um zwischenmenschliche Situationen: Die KI
bewertet, ob ein Verhalten ein Warnsignal ist — und schreibt direkt die
passende Entschuldigung, falls man selbst der Grund war.

**🌐 Live ausprobieren: <https://d11bygnckfqylt.cloudfront.net>**

*Techstarter · Kurs 25-06 · Abschlussprojekt*

---

## Was die App kann

### 🔴 Red Flag or Green Flag?

Eine Situation beschreiben — Beziehung, Freundschaft, Job, was auch
immer — und einen Antwort-Ton wählen (direkt, emotional, formell oder
humorvoll). Die KI liefert ein klares Verdict:

- 🚩 **Red Flag** oder ✅ **Green Flag**
- **Score von 0 bis 10** — wie harmlos oder toxisch ist das Verhalten
- **Begründung** im gewählten Ton

Bei einem Red Flag bietet die Ergebnisseite direkt an, eine
Entschuldigung für die Situation zu generieren — falls man selbst
die Red Flag war.

### 🎭 Excuse Generator Pro

Termin verpasst, zu spät, etwas vergessen? Situation beschreiben,
Empfänger wählen (Chef, Partner, Freund, Familie), Ton festlegen — die
KI generiert drei Dinge auf einmal:

1. **Die Ausrede** — fertig zum Kopieren und Verschicken
2. **Die aufrichtige Entschuldigung** — falls man doch die Wahrheit sagen will
3. **Einen Tipp** — warum die Ausrede funktioniert und wie sie am besten ankommt

### Konto optional

Beides funktioniert **ohne Anmeldung**. Wer ein Konto anlegt (JWT-Login),
bekommt seine Analysen und Ausreden in der Datenbank gespeichert — die
persönliche Verlaufsansicht im Frontend ist in Arbeit.

---

## Tech-Stack

| Schicht    | Technologie                                         |
|------------|-----------------------------------------------------|
| Frontend   | React (Vite) + Tailwind CSS + React Router          |
| Backend    | FastAPI (Python 3.12) + Pydantic                    |
| KI         | Google Gemini 2.5 Flash (Multi-Key-Pool mit Fallback) |
| Datenbank  | PostgreSQL 16 (AWS RDS)                             |
| Auth       | JWT + bcrypt                                        |
| Hosting    | AWS Lambda + API Gateway · S3 + CloudFront          |
| Infra & CI | Terraform · GitHub Actions (Lint → Test → Deploy)   |

## Architektur

```
                        ┌──────────────────────────────┐
   Browser ──────────►  │   CloudFront (CDN, HTTPS)    │
                        └──────┬───────────────┬───────┘
                          /*   │               │  /api/*
                               ▼               ▼
                        ┌────────────┐  ┌──────────────────┐
                        │ S3 Bucket  │  │   API Gateway    │
                        │ (React-    │  └────────┬─────────┘
                        │  Build)    │           ▼
                        └────────────┘  ┌──────────────────┐
                                        │  Lambda (FastAPI │
                                        │  via Mangum)     │
                                        └───┬──────────┬───┘
                                            ▼          ▼
                                   ┌─────────────┐  ┌─────────────────┐
                                   │ RDS         │  │ Gemini 2.5 Flash│
                                   │ PostgreSQL  │  │ (Multi-Key-Pool)│
                                   └─────────────┘  └─────────────────┘
```

Jeder Push auf `develop` oder `main` deployt automatisch über GitHub
Actions: Backend als Lambda-ZIP, Frontend nach S3 mit
CloudFront-Cache-Invalidation. Die AWS-Basis-Infrastruktur (S3,
CloudFront, Lambda, API Gateway, RDS) wird per Terraform provisioniert.

---

## Lokal starten

Voraussetzungen: Python 3.12+, Node.js 20+, ein
[Gemini-API-Key](https://aistudio.google.com) (kostenlos).

### Option A — Docker

```bash
cp backend/.env.example backend/.env
# in backend/.env die GEMINI_API_KEY(S) eintragen

docker-compose up --build
```

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:80        |
| Backend   | http://localhost:8000      |
| API-Docs  | http://localhost:8000/docs |

### Option B — Manuell

```bash
# Terminal 1 — Backend
cd backend
python -m venv venv && source venv/Scripts/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # Keys eintragen
uvicorn main:app --reload

# Terminal 2 — Frontend
cd frontend-rfgf
npm install
npm run dev                                            # → http://localhost:5173
```

Der Vite-Dev-Server proxyt `/api/*` automatisch an `localhost:8000`.

---

## Deployment & weitere Doku

| Dokument | Inhalt |
|---|---|
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | AWS-Setup, GitHub-Secrets, Terraform-Ablauf |
| [`docs/USAGE.md`](docs/USAGE.md) | Befehls-Referenz für Terraform, Actions, Lambda |
| [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md) | Architektur- und Komponenten-Beschreibung |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Protokoll der CI/CD- und Deploy-Einrichtung |
| [`docs/lizenzen.md`](docs/lizenzen.md) | Lizenzen der verwendeten Pakete |

---

## Team

| Name            | Rolle        | GitHub                                             |
|-----------------|--------------|----------------------------------------------------|
| Marina          | Frontend     | [@MFlame999](https://github.com/MFlame999)         |
| David Vaupel    | Maintainer   | [@MCCMDave](https://github.com/MCCMDave)           |
| Lukas Behlau    | Backend      | [@lukasbe86](https://github.com/lukasbe86)         |
| Miguel Gil Vera | AWS & Deploy | [@Zencey](https://github.com/Zencey)               |
| Roman           | CI/CD        | [@kokolores495](https://github.com/kokolores495)   |

## Workflow

`main` ist der Release-Stand, gearbeitet wird in Feature-Branches
(`feat/`, `fix/`, `docs/`, `refactor/`) per Pull Request gegen
`develop`. Release-Merges `develop` → `main` macht der Maintainer.
Beide Branches deployen automatisch.

**Tooling:** Ein Pre-Commit-Hook erstellt GitHub-Issues aus `ideen.txt`
und `stories.txt` — Einrichtung und Anleitung in
[`tools/hooks/SETUP.md`](tools/hooks/SETUP.md).

---

## Projektstatus

- [x] Red-Flag-Analyse mit Score und Begründung (Gemini 2.5 Flash)
- [x] Excuse Generator mit Ausrede, Entschuldigung und Tipp
- [x] Registrierung und Login (JWT), anonyme Nutzung möglich
- [x] Speicherung der Analysen/Ausreden für eingeloggte Nutzer
- [x] Serverless-Deployment auf AWS (Lambda, S3, CloudFront, RDS)
- [x] CI/CD-Pipeline mit Tests und automatischem Deploy
- [ ] Verlaufsansicht (History) im Frontend
- [ ] Community-Voting auf anonyme Posts (Idee für die nächste Ausbaustufe)
