#!/bin/bash

# Hook-Installation für Issue-Automatisierung
# Installiert den pre-commit Hook und erstellt notwendige Dateien

echo "================================================"
echo "Issue-Hook Installation (v2.0)"
echo "================================================"
echo ""

# Prüfe ob Git Repo
if [ ! -d ".git" ]; then
    echo "❌ Fehler: Kein Git Repository gefunden"
    echo "   Bitte führe dieses Skript im Root des Repos aus"
    exit 1
fi

# Prüfe gh CLI
if ! command -v gh > /dev/null 2>&1; then
    echo "⚠️  GitHub CLI (gh) ist nicht installiert"
    echo ""
    echo "   Installation:"
    echo "   - Windows: winget install GitHub.cli"
    echo "   - Mac:     brew install gh"
    echo "   - Linux:   https://github.com/cli/cli/blob/trunk/docs/install_linux.md"
    echo ""
    read -p "Trotzdem fortfahren? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Prüfe gh Authentifizierung
if command -v gh > /dev/null 2>&1; then
    if ! gh auth status > /dev/null 2>&1; then
        echo "⚠️  GitHub CLI ist nicht authentifiziert"
        echo ""
        read -p "Jetzt authentifizieren? (y/n) " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            gh auth login
        fi
    else
        echo "✅ GitHub CLI ist authentifiziert"
    fi
fi

# Hooks-Ordner prüfen/erstellen
if [ ! -d ".git/hooks" ]; then
    echo "📁 Erstelle .git/hooks Ordner..."
    mkdir -p .git/hooks
fi

# Backup erstellen falls Hook bereits existiert
if [ -f ".git/hooks/pre-commit" ]; then
    echo "📦 Backup des existierenden Hooks erstellt"
    cp .git/hooks/pre-commit .git/hooks/pre-commit.backup
    echo "   Gespeichert als: .git/hooks/pre-commit.backup"
fi

# Hook installieren
if [ ! -f "tools/hooks/pre-commit.template" ]; then
    echo "❌ FEHLER: Hook-Template nicht gefunden!"
    echo "   Erwartet: tools/hooks/pre-commit.template"
    echo "   Siehe: tools/hooks/SETUP.md"
    exit 1
fi

echo "📥 Installiere pre-commit Hook..."
cp tools/hooks/pre-commit.template .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
echo "✅ Hook installiert und ausführbar"

# ideen.txt erstellen falls nicht vorhanden
if [ ! -f "ideen.txt" ]; then
    echo "📝 Erstelle ideen.txt..."
    cat > ideen.txt << 'EOF'
# 💡 Ideen & schnelle Tasks
# Werden automatisch als GitHub Issues erstellt (Label: "idea")
# Format: - Dein Ideen-Text

EOF
    echo "   ✅ ideen.txt erstellt"
else
    echo "✅ ideen.txt bereits vorhanden"
fi

# stories.txt erstellen falls nicht vorhanden
if [ ! -f "stories.txt" ]; then
    echo "📖 Erstelle stories.txt..."
    cat > stories.txt << 'EOF'
# 📖 User Stories Template (Deutsch!)
#
# Format:
# ---
# Als: [Rolle]
# Möchte ich: [Wunsch/Feature]
# Damit: [Begründung/Nutzen]
# Akzeptanzkriterien:
#   - [Kriterium 1]
#   - [Kriterium 2]
# Aufgaben:
#   - [ ] Aufgabe 1
#   - [ ] Aufgabe 2
# ---
#
# Beispiel:
# ---
# Als: Benutzer
# Möchte ich: mich sicher einloggen können
# Damit: meine Daten geschützt sind
# Akzeptanzkriterien:
#   - Email + Passwort Login funktioniert
#   - "Passwort vergessen" Link vorhanden
#   - Fehlermeldung bei falschen Credentials
# Aufgaben:
#   - [ ] Login-Formular erstellen
#   - [ ] Backend-Validierung
#   - [ ] Fehlerbehandlung implementieren
# ---

EOF
    echo "   ✅ stories.txt erstellt"
else
    echo "✅ stories.txt bereits vorhanden"
fi

# Labels erstellen (falls noch nicht vorhanden)
echo ""
echo "🏷️  Prüfe GitHub Labels..."
if command -v gh > /dev/null 2>&1; then
    # Prüfe ob "idea" Label existiert
    if gh label list | grep -q "^idea"; then
        echo "✅ Label 'idea' vorhanden"
    else
        echo "📌 Erstelle Label 'idea'..."
        gh label create "idea" --color "0E8A16" --description "Simple ideas and quick tasks" 2>/dev/null || echo "   ⚠️  Konnte nicht erstellt werden (eventuell bereits vorhanden)"
    fi

    # Prüfe ob "user-story" Label existiert
    if gh label list | grep -q "^user-story"; then
        echo "✅ Label 'user-story' vorhanden"
    else
        echo "📌 Erstelle Label 'user-story'..."
        gh label create "user-story" --color "1D76DB" --description "Structured user stories" 2>/dev/null || echo "   ⚠️  Konnte nicht erstellt werden (eventuell bereits vorhanden)"
    fi
fi

# Verifizierung
echo ""
echo "================================================"
echo "✅ Installation erfolgreich!"
echo "================================================"
echo ""
echo "📚 Zwei-Dateien-System:"
echo ""
echo "1️⃣  ideen.txt - Schnelle Ideen"
echo "   Format: - Meine Idee"
echo "   → Wird als Issue mit Label 'idea' erstellt"
echo ""
echo "2️⃣  stories.txt - User Stories"
echo "   Format: (siehe Template in Datei)"
echo "   → Wird als Issue mit Label 'user-story' erstellt"
echo ""
echo "🚀 Verwendung:"
echo "1. Füge Ideen/Stories zu den Dateien hinzu"
echo "2. Mache einen Commit (git commit -m '...')"
echo "3. Hook läuft AUTOMATISCH → Issues werden erstellt!"
echo "4. Dateien werden nach Erfolg geleert"
echo ""
echo "📖 Vollständige Anleitung:"
echo "   tools/hooks/SETUP.md"
echo ""
echo "🔍 Log-Datei bei Problemen:"
echo "   logs/todo-hook.log"
echo "================================================"
