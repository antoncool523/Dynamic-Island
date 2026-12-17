# Dynamic Island für Windows

Pille oben in der Mitte mit Tabs: Start (Schnellzugriffe, Lautstärke, Timer), Musik, Wetter, Zwischenablage, Einstellungen.
Beenden über das Symbol neben der Windows-Uhr.

## Starten (Node.js nötig)

    npm install
    npm start

## Installieren

`Dynamic-Island-Setup-<Version>.exe` einmal unter Releases von `Dynamic-Island-autoupdate` herunterladen.

## Updates

Code ändern und pushen. GitHub baut die Setup.exe, `Dynamic-Island-autoupdate` holt sie (stündlich oder
sofort über Actions → Sync → Run workflow), und die App installiert sie selbst. Kein Token nötig.
