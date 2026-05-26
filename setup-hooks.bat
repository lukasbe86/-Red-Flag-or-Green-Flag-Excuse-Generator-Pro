@echo off
REM Windows Setup-Wrapper fuer Todo-Hook Installation
REM Kann per Doppelklick oder in CMD/PowerShell ausgefuehrt werden

echo ================================================
echo ToDo-Hook Installation (Windows)
echo ================================================
echo.

REM Suche nach Git Bash in Standard-Pfaden
set GITBASH=
if exist "C:\Program Files\Git\bin\bash.exe" set GITBASH=C:\Program Files\Git\bin\bash.exe
if exist "C:\Program Files (x86)\Git\bin\bash.exe" set GITBASH=C:\Program Files (x86)\Git\bin\bash.exe
if exist "%LOCALAPPDATA%\Programs\Git\bin\bash.exe" set GITBASH=%LOCALAPPDATA%\Programs\Git\bin\bash.exe

REM Pruefe ob Git Bash gefunden wurde
if not defined GITBASH (
    echo [FEHLER] Git Bash wurde nicht gefunden!
    echo.
    echo Bitte installiere Git for Windows:
    echo https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo Git Bash gefunden: %GITBASH%
echo.
echo Fuehre Setup aus...
echo.

REM Fuehre das Setup-Script mit Git Bash aus
"%GITBASH%" -c "bash tools/hooks/setup-hooks.sh"

REM Pruefe Exit-Code
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================================
    echo Installation erfolgreich abgeschlossen!
    echo ================================================
) else (
    echo.
    echo [FEHLER] Installation fehlgeschlagen
    echo Siehe Ausgabe oben fuer Details
)

echo.
pause
