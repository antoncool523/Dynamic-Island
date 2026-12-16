const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const { execFile } = require('child_process');
const { autoUpdater } = require('electron-updater');

const W = 420, H = 180;
const KEYS = { prev: 0xB1, play: 0xB3, next: 0xB0 };
let win, tray;

function place() {
  const { x, y, width } = screen.getPrimaryDisplay().workArea;
  win.setBounds({ x: Math.round(x + (width - W) / 2), y, width: W, height: H });
}

// Medientaste drücken und loslassen
function mediaKey(code) {
  const script = `$t = Add-Type -PassThru -Name K -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, System.UIntPtr e);'; $t::keybd_event(${code},0,0,[System.UIntPtr]::Zero); $t::keybd_event(${code},0,2,[System.UIntPtr]::Zero)`;
  execFile('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { windowsHide: true });
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  win = new BrowserWindow({
    width: W, height: H, frame: false, transparent: true, resizable: false,
    skipTaskbar: true, alwaysOnTop: true, hasShadow: false, focusable: false,
    webPreferences: { preload: __dirname + '/preload.js' }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile('index.html');
  place();
  screen.on('display-metrics-changed', place);

  ipcMain.on('hover', (_, over) => win.setIgnoreMouseEvents(!over, { forward: true }));
  ipcMain.on('media', (_, k) => KEYS[k] && mediaKey(KEYS[k]));

  // 16x16 schwarzer Punkt als Tray-Symbol (BGRA)
  const px = Buffer.alloc(16 * 16 * 4);
  for (let i = 0; i < 256; i++) if (Math.hypot(i % 16 - 7.5, Math.floor(i / 16) - 7.5) < 7) px[i * 4 + 3] = 255;
  tray = new Tray(nativeImage.createFromBitmap(px, { width: 16, height: 16 }));
  tray.setToolTip('Dynamic Island ' + app.getVersion());
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Mit Windows starten', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) },
    { label: 'Beenden', click: () => app.quit() }
  ]));

  if (app.isPackaged) {
    const check = () => autoUpdater.checkForUpdatesAndNotify().catch(console.error);
    check();
    setInterval(check, 4 * 60 * 60 * 1000);
  }
});
