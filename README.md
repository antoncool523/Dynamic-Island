# Dynamic Island für Windows

Pille oben in der Mitte mit Tabs: Start (Schnellzugriffe, Lautstärke, Timer), Musik, Wetter, Zwischenablage, Einstellungen.
Beenden über das Symbol neben der Windows-Uhr.

## Starten (Node.js nötig)

    npm install
    npm start

## Installieren

`Dynamic-Island-Setup-<Version>.exe` einmal unter Releases von `Dynamic-Island-autoupdate` herunterladen.

## Updates

Einmalig: GitHub-Token (fine-grained, nur `Dynamic-Island-autoupdate`, Contents: Read and write)
unter Settings → Secrets and variables → Actions als `RELEASE_TOKEN` speichern.

Danach: Code ändern und pushen. GitHub baut die Setup.exe, legt sie in `Dynamic-Island-autoupdate` ab,
und die App installiert sie selbst.
