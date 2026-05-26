# EC2 Connect

PowerShell-Tool für SSH-Verbindungen zur AWS-EC2-Instanz von Projekt 5
(Techstarter-Sandbox). Übernommen aus Projekt 4.5, neutral konfiguriert.

---

## Features

- Multi-Instance Menü (auch wenn aktuell nur eine geplant ist)
- Automatischer Instance-Start vor dem Connect
- Dynamische IP-Aktualisierung in `~/.ssh/config`
- SSH-Alias-Unterstützung (`ssh projekt5` reicht danach)
- AWS-CLI-Check (bietet Installation per `winget` an)
- Sprachumschaltung DE/EN (folgt der System-Locale, oder `-Lang en`)

---

## Erstmal einrichten

**1. Instanz-Daten eintragen:**
In `connect-ec2.ps1` ist im `$instances`-Block eine TODO-Vorlage hinterlegt.
Sobald die Techstarter-AWS-Instanz für Projekt 5 bereitsteht, dort die
Instance-ID, Region und den Namen der `.pem`-Datei ergänzen.

**2. SSH-Key (.pem) ablegen:**
```bash
# Beispiel
cp projekt5_ec2.pem ~/.ssh/
```

**3. Script starten:**
```powershell
.\connect-ec2.ps1
# oder per Doppelklick auf start-ec2.bat
```

**4. AWS-Credentials eingeben** (beim ersten Start interaktiv).

---

## Credentials

Beim ersten Start werden AWS-Credentials interaktiv abgefragt und in
`credentials.txt` neben dem Script gespeichert. **Diese Datei nicht ins Repo
committen** — sie ist über `.gitignore` ausgeschlossen.

**Portal:** https://techstarter-sandboxes.awsapps.com/start/#/?tab=accounts

Wenn die Credentials abgelaufen sind, erkennt das Script den Fehler und
fragt direkt nach neuen.

---

## Verwendung

**Interaktives Menü:**
```powershell
.\connect-ec2.ps1
```

**Kommandozeile:**
```powershell
.\connect-ec2.ps1 -Action status
.\connect-ec2.ps1 -Action connect -Instance projekt5
.\connect-ec2.ps1 -Action stop    -Instance projekt5
```

**Nach erstem Connect** ist der SSH-Alias in `~/.ssh/config` gesetzt:
```bash
ssh projekt5     # direkter SSH (Instanz muss laufen)
```

---

## Anforderungen

- PowerShell 5.1+
- AWS CLI
- SSH-Client (in Git for Windows enthalten)
