# Projekt 5 — Excuse Generator Pro & Red Flag or Green Flag?

Ein zweigeteiltes KI-Projekt rund um zwischenmenschliche Situationen. In
beiden Teilen wird eine Situation beschrieben — und die KI liefert etwas
Konkretes zurück: einmal eine fertige Ausrede zum direkten Verschicken,
einmal ein ehrliches Verdict, über das anschließend die Community abstimmt.

---

## 🎭 Excuse Generator Pro

Einen Termin verpasst, zu spät dran, etwas vergessen — oder einfach keine
Lust hinzugehen.

So funktioniert's:

- **Situation eingeben** — was ist passiert (oder soll „passiert" sein).
- **Empfänger wählen** — Chef, Partner, Freund oder Familie. Der Ton passt
  sich entsprechend an.
- **Dreistigkeits-Grad einstellen** — von *absolut glaubwürdig* bis
  *komplett absurd*.

Die KI generiert eine fertige, detaillierte Ausrede zum direkten Kopieren
und Verschicken — plus eine kurze Begründung, **warum** sie in genau dieser
Situation funktioniert.

---

## 🔴 Red Flag or Green Flag?

Eine Situation beschreiben — Beziehung, Freundschaft, Job, was auch immer.
Die KI analysiert sie und gibt ein klares Verdict:

- 🔴 **Red Flag**
- 🟡 **Yellow Flag**
- 🟢 **Green Flag**

— jeweils mit Begründung, warum.

Danach landet der Post **anonym** in der Community: andere stimmen ab, ob
sie zustimmen. Am Ende wird sichtbar, wie viele Menschen den Verdacht
teilen — oder ob hier jemand überreagiert.

**Der Twist:** Es lässt sich auch die Gegenseite eingeben — „mein Partner
sagt das über mich, bin ich ein Red Flag?". Dann richtet die App eben über
denjenigen, der fragt.

---

## Team

| Name            | Rolle        | GitHub                                             |
|-----------------|--------------|----------------------------------------------------|
| Marina          | Frontend     | [@MFlame999](https://github.com/MFlame999)         |
| David Vaupel    | Maintainer   | [@MCCMDave](https://github.com/MCCMDave)           |
| Lukas Behlau    | Backend      | [@lukasbe86](https://github.com/lukasbe86)         |
| Miguel Gil Vera | AWS & Deploy | [@Zencey](https://github.com/Zencey)               |
| Roman           | CI/CD        | [@kokolores495](https://github.com/kokolores495)   |

---

## Workflow

`main` bleibt unberührt — direkte Pushes finden nicht statt. Gearbeitet
wird in **Feature-Branches**, die per Pull Request gegen `develop` gemergt
werden. Der Maintainer macht den Release-Merge `develop` → `main`.

Branch-Namensschema:

- `feat/<thema>` — neue Funktionen
- `fix/<thema>` — Bugfixes
- `docs/<thema>` — reine Dokumentations-Änderungen
- `refactor/<thema>` — Umbauten ohne Verhaltensänderung

**Hinweis zur technischen Absicherung:** Branch-Protection-Rules sind für
Private Repos auf dem Free-Plan nicht verfügbar (GitHub-Limitierung). Die
Regel „kein direkter Push auf `main`" ist deshalb aktuell Team-Disziplin
statt erzwungener Regel. Sobald das Repo Public ist oder auf einem
Pro-Plan läuft, wird die Regel als Branch-Protection bzw. Ruleset
nachgezogen.

---

## EC2 Connect — Verbindung zur AWS-Instanz

PowerShell-Tool für SSH-Verbindungen zur Techstarter-AWS-EC2-Instanz —
übernommen aus Projekt 4.5. Kann auch mehrere Instanzen managen und legt
den SSH-Alias passend in `~/.ssh/config` an.

### Erstmal einrichten

In `tools/ec2/connect-ec2.ps1` ist im `$instances`-Block eine TODO-Vorlage.
Dort die echte Instance-ID, Region und den `.pem`-Dateinamen eintragen,
sobald die Techstarter-AWS-Instanz für Projekt 5 steht.

Voraussetzungen:

- AWS CLI installiert (sonst bietet das Script die Installation per `winget` an)
- SSH-Key (`.pem`) in `~/.ssh/`
- AWS-Credentials — werden beim ersten Start interaktiv abgefragt
  (Portal: <https://techstarter-sandboxes.awsapps.com/start/>)

### Verwendung

```powershell
# Interaktives Menü
.\tools\ec2\connect-ec2.ps1
# oder Doppelklick auf tools/ec2/start-ec2.bat

# Direkt
.\tools\ec2\connect-ec2.ps1 -Action status
.\tools\ec2\connect-ec2.ps1 -Action connect -Instance projekt5
.\tools\ec2\connect-ec2.ps1 -Action stop    -Instance projekt5
```

Nach dem ersten Verbinden steht der SSH-Alias in `~/.ssh/config` — danach
reicht `ssh projekt5` (Instanz muss laufen).

Ausführliche Anleitung: [`tools/ec2/README.md`](tools/ec2/README.md).

---

## Git-Hooks — Aufgaben automatisch als Issues anlegen

Im Repo steckt ein Pre-Commit-Hook, der aus zwei Textdateien automatisch
GitHub-Issues erstellt. Praktisch, um Ideen und User Stories schnell
festzuhalten, ohne die GitHub-Oberfläche zu öffnen.

### Einrichtung (einmalig pro Klon)

Voraussetzung: [GitHub CLI](https://cli.github.com) installiert und
angemeldet (`gh auth login`).

```bash
# Windows — Doppelklick genügt
setup-hooks.bat

# Mac/Linux
bash tools/hooks/setup-hooks.sh
```

Das Skript installiert den Hook, legt `ideen.txt` und `stories.txt` an und
erstellt die Labels `idea` und `user-story`.

### Verwendung

**Schnelle Ideen** → in `ideen.txt` eintragen:

```
- Dark Mode einbauen
- Bug: Ergebnis lässt sich nicht kopieren
```

Jede Zeile mit `- ` wird zu einem Issue mit Label `idea`.

**User Stories** → in `stories.txt` eintragen:

```
---
Als: Nutzer
Möchte ich: den Dreistigkeits-Grad einstellen können
Damit: die Ausrede zur Situation passt
Akzeptanzkriterien:
  - Schieberegler von „glaubwürdig" bis „absurd"
Aufgaben:
  - [ ] Slider-Komponente bauen
---
```

Jeder `---`-Block wird zu einem Issue mit Label `user-story`.

Beim nächsten `git commit` läuft der Hook automatisch: die Issues werden
angelegt und die Dateien danach auf ihre Vorlage zurückgesetzt. Zeilen mit
`#` sind Kommentare und bleiben erhalten.

Ausführliche Anleitung samt Troubleshooting: [`tools/hooks/SETUP.md`](tools/hooks/SETUP.md).

---

## Status

🚧 Projekt-Setup — Architektur und Workflow stehen, Marina hat den ersten
Code-Scaffold beigesteuert (Branch `preview/grundgeruest`), Lukas hat
das Backend-Grundgerüst gepusht (PR #2). Konsolidierung in `develop` läuft.
