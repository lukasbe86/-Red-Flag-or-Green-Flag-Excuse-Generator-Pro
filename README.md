# Projekt 5 — Excuse Generator Pro & Apology Accepted?

Ein zweigeteiltes KI-Projekt rund um die unangenehmen Momente des Alltags:
einmal **bevor** etwas schiefgeht (eine Ausrede finden) und einmal **danach**
(sich entschuldigen). Beide Teile folgen derselben Idee — eine Situation
eingeben, ein paar Parameter wählen, und die KI liefert einen fertigen,
direkt kopierbaren Text samt Einschätzung.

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

## 🙏 Apology Accepted?

Etwas verbockt und keine Idee, wie die Entschuldigung aussehen soll.

So funktioniert's:

- **Vorfall beschreiben** — was ist passiert.
- **Empfänger wählen** — an wen die Entschuldigung geht.

Die KI generiert **drei Versionen**:

1. **Aufrichtig** — die ehrliche, vollständige Entschuldigung.
2. **Minimal** — kurz, knapp, sachlich.
3. **Passiv-aggressiv** — die „ich entschuldige mich, aber eigentlich nicht
   wirklich"-Variante.

Anschließend folgt eine ehrliche Analyse: **Wie hoch ist die Chance, dass
die Entschuldigung angenommen wird?** — inklusive einem konkreten Tipp, was
sich besser machen lässt.

---

## Team

| Name            | GitHub                                             |
|-----------------|----------------------------------------------------|
| Marina          | [@MFlame999](https://github.com/MFlame999)         |
| David Vaupel    | [@MCCMDave](https://github.com/MCCMDave)           |
| Lukas Behlau    | [@lukasbe86](https://github.com/lukasbe86)         |
| Miguel Gil Vera | [@Zencey](https://github.com/Zencey)               |
| Roman           | [@kokolores495](https://github.com/kokolores495)   |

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

🚧 Projekt-Setup — Tech-Stack und Architektur werden noch festgelegt.
