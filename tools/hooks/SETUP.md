# 🚀 Issue-Hook Setup & Nutzung

Automatische GitHub Issue-Erstellung aus lokalen Dateien per Git Pre-Commit Hook.

---

## ⚡ Schnellstart

### Windows
1. Repository klonen: `git clone <repo-url>`
2. **Doppelklick auf `setup-hooks.bat`**
3. Fertig! ✅

### Mac/Linux
```bash
git clone <repo-url>
cd Projekt-5
bash tools/hooks/setup-hooks.sh
```

---

## 📋 Voraussetzungen

**GitHub CLI installieren:**
- Windows: `winget install GitHub.cli`
- Mac: `brew install gh`
- Linux: https://cli.github.com

**Authentifizieren:**
```bash
gh auth login
```

---

## 💡 Verwendung

### Einfache Ideen (`ideen.txt`)

```
- Login-Button größer machen
- Bug: Logout funktioniert nicht
- Dokumentation aktualisieren
```

→ Erstellt Issues mit Label `idea`

### User Stories (`stories.txt`)

```
---
Als: Benutzer
Möchte ich: mich sicher einloggen können
Damit: meine Daten geschützt sind
Akzeptanzkriterien:
  - Email + Passwort Login funktioniert
  - Fehlermeldung bei falschen Credentials
Aufgaben:
  - [ ] Login-Formular erstellen
  - [ ] Backend-Validierung
---
```

→ Erstellt Issues mit Label `user-story`

### Workflow

1. **Idee/Story schreiben** in `ideen.txt` oder `stories.txt`
2. **Commit machen:**
   ```bash
   git add .
   git commit -m "Neue Features geplant"
   ```
3. **Hook läuft automatisch** → Issues werden erstellt
4. **Dateien werden zurückgesetzt** (Template bleibt erhalten)

---

## 🔍 Troubleshooting

### Hook läuft nicht?

**GitHub CLI prüfen:**
```bash
gh auth status
```

Falls nicht authentifiziert:
```bash
gh auth login
```

**Log prüfen:**
```bash
cat logs/todo-hook.log
```

**Hook neu installieren:**
```bash
bash tools/hooks/setup-hooks.sh  # Mac/Linux
# ODER
setup-hooks.bat              # Windows (Doppelklick)
```

### Häufige Fehler

| Problem | Lösung |
|---------|--------|
| `gh: command not found` | GitHub CLI installieren (siehe oben) |
| `Not authenticated` | `gh auth login` ausführen |
| Hook läuft nicht | `chmod +x .git/hooks/pre-commit` (Mac/Linux) |
| Todos nicht erkannt | Format prüfen: `- ` (Bindestrich + Leerzeichen) |

---

## 📖 Features

- ✅ Zwei separate Dateien für unterschiedliche Workflows
- ✅ Deutsche User Stories
- ✅ Pre-Commit Hook (Issues VOR dem Push)
- ✅ Template-Reset (Format-Beispiele bleiben erhalten)
- ✅ Automatische Label-Zuweisung
- ✅ Kommentar-Unterstützung (Zeilen mit `#`)
- ✅ Vollständiges Logging in `logs/todo-hook.log`
- ✅ Cross-Platform (Windows, Mac, Linux)

---

## 🎯 Beispiel

```bash
# 1. Idee hinzufügen
echo "- Dark Mode implementieren" >> ideen.txt

# 2. Committen
git add .
git commit -m "Neue Features"

# 3. Hook-Output:
# ------------------------------------------------
# 💡 Erstelle einfache Issues aus ideen.txt...
#    > Erstelle Idee: 'Dark Mode implementieren'
# ✅ Simple Todos: 1 erstellt
# ------------------------------------------------

# 4. Issue ist auf GitHub + im Kanban Board!
```

---

## 📚 Support

1. Log prüfen: `cat logs/todo-hook.log`
2. Setup erneut ausführen: `bash tools/hooks/setup-hooks.sh`
3. Issue im Repo erstellen mit Log-Output
