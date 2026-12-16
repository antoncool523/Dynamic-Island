# Dynamic Island für Windows

Pille oben in der Mitte mit Tabs: Start (Schnellzugriffe, Lautstärke, Timer), Musik, Wetter, Zwischenablage, Einstellungen.
Beenden über das Symbol neben der Windows-Uhr.

## Starten (Node.js nötig)

    npm install
    npm start

## Update veröffentlichen

Einmalig: GitHub-Token (fine-grained, nur `Dynamic-Island-autoupdate`, Contents: Read and write)
hier unter Settings → Secrets and variables → Actions als `RELEASE_TOKEN` speichern.

Danach pro Update:

    npm version patch
    git push --follow-tags

Installierte Apps laden die neue Version selbst und installieren sie beim Beenden.
Das erste Mal den Installer aus den Releases von `Dynamic-Island-autoupdate` herunterladen.
