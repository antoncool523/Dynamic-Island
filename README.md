# Dynamic Island für Windows

Pille oben in der Mitte mit Tabs: Start (Schnellzugriffe, Lautstärke, Timer), Musik, Wetter, Zwischenablage, Einstellungen.
Beenden über das Symbol neben der Windows-Uhr.

## Starten (Node.js nötig)

    npm install
    npm start

## Installieren

`Dynamic-Island-Setup-<Version>.exe` unter Releases herunterladen.

## Update veröffentlichen

Für das Auto-Update einmalig: GitHub-Token (fine-grained, nur `Dynamic-Island-autoupdate`, Contents: Read and write)
unter Settings → Secrets and variables → Actions als `RELEASE_TOKEN` speichern.

Danach pro Update:

    npm version patch --no-git-tag-version
    git commit -am "Neue Version"
    git push

GitHub baut die Setup.exe. Installierte Apps laden die neue Version selbst und installieren sie beim Beenden.
