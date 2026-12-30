# Dynamic Island for Windows

A pill at the top center of the screen that expands into Start (quick actions, volume, timers), Music with lyrics, Weather, Apps and Messages.
Quit it through the icon next to the Windows clock.

## Languages

English, Deutsch, Español, Français, Italiano, Português, Türkçe, Polski, Русский, Nederlands.
The app follows the Windows language; change it under Settings → General → Language.
To add one, see the top of `i18n.js`.

## Run (needs Node.js)

    npm install
    npm start

## Install

Download `Dynamic-Island-Setup-<version>.exe` once from the releases of `Dynamic-Island-autoupdate`.

## Protection

The build obfuscates the code. To lock the app with a password, save it as the Actions secret `APP_PASSWORD`
(Settings → Secrets and variables → Actions) and run the Release workflow. The app asks for it once per PC.
This keeps casual users out; it cannot stop someone who is determined to patch the program.

## Updates

One-time setup: create a GitHub token (fine-grained, only `Dynamic-Island-autoupdate`, Contents: Read and write)
and save it as `RELEASE_TOKEN` under Settings → Secrets and variables → Actions.

After that, just push. GitHub builds the installer, publishes it to `Dynamic-Island-autoupdate`,
and the app updates itself.
