const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage, clipboard, shell } = require('electron');
const { spawn, execFile } = require('child_process');
const path = require('path');
const { autoUpdater } = require('electron-updater');

const W = 780, H = 460;
const KEYS = { prev: 0xB1, play: 0xB3, next: 0xB0 };
// Feste Liste: die Oberfläche kann nur diese Aktionen auslösen
const OPEN = {
  wifi: 'ms-settings:network', bluetooth: 'ms-settings:bluetooth', focus: 'ms-settings:quiethours',
  dark: 'ms-settings:colors', sound: 'ms-settings:sound', display: 'ms-settings:display',
  snip: 'ms-screenclip:', record: 'ms-screenclip:?type=recording', calc: 'calculator:'
};
const RUN = {
  lock: ['rundll32.exe', ['user32.dll,LockWorkStation']],
  tasks: ['taskmgr.exe', []],
  files: ['explorer.exe', []]
};
let win, tray, helper, clips = [];

const send = (ch, data) => win && !win.isDestroyed() && win.webContents.send(ch, data);
const command = text => helper?.stdin.writable && helper.stdin.write(text + '\n');

function startHelper() {
  if (process.platform !== 'win32') return;
  const script = path.join(__dirname, 'helper.ps1').replace('app.asar', 'app.asar.unpacked');
  helper = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], { windowsHide: true });
  let buf = '';
  helper.stdout.setEncoding('utf8').on('data', d => {
    const lines = (buf + d).split('\n');
    buf = lines.pop();
    for (const l of lines) try { send('state', JSON.parse(l)); } catch {}
  });
  helper.stderr.on('data', d => console.error(String(d)));
}

function place() {
  const { x, y, width } = screen.getPrimaryDisplay().workArea;
  win.setBounds({ x: Math.round(x + (width - W) / 2), y, width: W, height: H });
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  win = new BrowserWindow({
    width: W, height: H, frame: false, transparent: true, resizable: false,
    skipTaskbar: true, alwaysOnTop: true, hasShadow: false, focusable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile('index.html');
  place();
  screen.on('display-metrics-changed', place);
  startHelper();

  ipcMain.on('hover', (_, over) => win.setIgnoreMouseEvents(!over, { forward: true }));
  ipcMain.on('typing', (_, on) => { win.setFocusable(on); win.setSkipTaskbar(true); if (on) win.focus(); });
  ipcMain.on('media', (_, k) => KEYS[k] && command('key ' + KEYS[k]));
  ipcMain.on('volume', (_, v) => command('vol ' + Math.min(100, Math.max(0, Number(v) || 0))));
  ipcMain.on('seek', (_, s) => command('seek ' + Math.max(0, Number(s) || 0)));
  ipcMain.on('action', (_, a) => {
    if (Object.hasOwn(OPEN, a)) shell.openExternal(OPEN[a]);
    else if (Object.hasOwn(RUN, a)) execFile(...RUN[a], () => {});
  });
  ipcMain.on('copy', (_, t) => clipboard.writeText(String(t)));
  ipcMain.on('clearClips', () => { clips = []; clipboard.clear(); send('clips', clips); });
  ipcMain.handle('autostart', (_, on) => {
    if (typeof on === 'boolean') app.setLoginItemSettings({ openAtLogin: on });
    return app.getLoginItemSettings().openAtLogin;
  });
  ipcMain.handle('version', () => app.getVersion());

  // Verlauf bleibt nur im Arbeitsspeicher
  setInterval(async () => {
    const t = await clipboard.readText().catch(() => '');
    if (!t.trim() || t === clips[0] || t.length > 5000) return;
    clips = [t, ...clips.filter(c => c !== t)].slice(0, 12);
    send('clips', clips);
  }, 800);

  const px = Buffer.alloc(16 * 16 * 4);
  for (let i = 0; i < 256; i++) if (Math.hypot(i % 16 - 7.5, Math.floor(i / 16) - 7.5) < 7) px[i * 4 + 3] = 255;
  tray = new Tray(nativeImage.createFromBitmap(px, { width: 16, height: 16 }));
  tray.setToolTip('Dynamic Island ' + app.getVersion());
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Beenden', click: () => app.quit() }]));

  let autoInstall = true;
  ipcMain.on('autoinstall', (_, on) => autoInstall = !!on);
  ipcMain.on('installUpdate', () => autoUpdater.quitAndInstall(true, true));
  ipcMain.on('checkUpdate', () => {
    if (!app.isPackaged) return send('update', { state: 'dev' });
    autoUpdater.checkForUpdates().catch(() => send('update', { state: 'error' }));
  });
  if (app.isPackaged) {
    autoUpdater.on('checking-for-update', () => send('update', { state: 'checking' }));
    autoUpdater.on('update-available', i => send('update', { state: 'downloading', version: i.version, percent: 0 }));
    autoUpdater.on('download-progress', p => send('update', { state: 'downloading', percent: p.percent }));
    autoUpdater.on('update-not-available', () => send('update', { state: 'latest' }));
    autoUpdater.on('error', () => send('update', { state: 'error' }));
    autoUpdater.on('update-downloaded', i => {
      if (autoInstall) autoUpdater.quitAndInstall(true, true);
      else send('update', { state: 'ready', version: i.version });
    });
    const check = () => autoUpdater.checkForUpdates().catch(() => {});
    check();
    setInterval(check, 4 * 60 * 60 * 1000);
  }
});
app.on('will-quit', () => helper?.kill());
// Build für Auto-Update
