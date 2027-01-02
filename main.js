const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage, clipboard, shell, globalShortcut, dialog, powerMonitor, powerSaveBlocker, desktopCapturer, net, nativeTheme } = require('electron');
const { spawn, execFile } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');
const yaml = require('js-yaml');

const W = 780, H = 460;
let islandW = 0;
const KEYS = { prev: 0xB1, play: 0xB3, next: 0xB0 };
// Quick actions run by the helper: keys (+ = pressed together), microphone, screen
const HELP = { mute: 'key 173', desktop: 'combo 91+68', taskview: 'combo 91+9', emoji: 'combo 91+190', micmute: 'micmute', screenoff: 'screenoff' };
// Fixed lists: the UI can only trigger these actions
const OPEN = {
  wifi: 'ms-settings:network', bluetooth: 'ms-settings:bluetooth', focus: 'ms-settings:quiethours',
  dark: 'ms-settings:colors', sound: 'ms-settings:sound', display: 'ms-settings:display',
  snip: 'ms-screenclip:', record: 'ms-screenclip:?type=recording', calc: 'calculator:',
  winsettings: 'ms-settings:', alarm: 'ms-clock:', camera: 'microsoft.windows.camera:'
};
const RUN = {
  lock: ['rundll32.exe', ['user32.dll,LockWorkStation']],
  tasks: ['taskmgr.exe', []], files: ['explorer.exe', []], notepad: ['notepad.exe', []],
  shutdown: ['shutdown.exe', ['/s', '/t', '60']], abort: ['shutdown.exe', ['/a']]
};
const DEFAULTS = {
  mode: 'hover', delay: 0, autostart: false, loc: true, count: true, hotkey: 'Control+Alt+I', micKey: true, display: 0, anim: true,
  color: '#7c8cff', scale: 100, top: 8, opacity: 95, lights: false,
  weather: true, bubble: true, wave: true, cover: true, seconds: false,
  hour12: false, fahrenheit: false, place: '',
  tiles: ['wifi', 'bluetooth', 'focus', 'dark', 'display', 'sound', 'snip', 'record', 'calc', 'files', 'tasks', 'lock'], homeOrder: [], homeSize: [],
  timers: [1, 5, 10, 25], beep: true, clipOn: true, clipMax: 12, autoinstall: true,
  hideBrowser: false, browserMode: 'avoid', browserFade: 40, hideFullscreen: true, hideAlways: false, hideApps: [], hideZone: 60,
  startTab: 'home', theme: 'black', design: 'ios26', designMig: false, look26Mig: false, lang: 'auto', wordlight: true, lyExact: true, webCover: true, lyOff: 0, hideMig: false, hatMig: false, notify: true, actMode: 'beside', offsetX: 0, offsetY: 0, lockPos: false, hideReveal: false, welcomed: false, magnet: true, call: true, hat: false, act: true,
  dnd: false, muteApps: [], micIgnore: ['nvidia broadcast', 'soundsync', 'voicemeeter', 'steelseries', 'wavelink'], cam: true, gestures: true, dlNotify: true, copyToast: true, devToast: true,
  shape: 'island', edge: 'top', idle: 'clock', motion: 'spring', custom1: '#1b1b3a', custom2: '#693668', customFg: '#ffffff', customAcc: '#ff9ecd', unlockFx: true, lastVersion: '', peek: true, lyrics: true, len: 0, amb: true, shot: true, breakMin: '0', setLook: 'dark',
  font: 'std', corners: 'round', shadow: 'normal', glow: false, border: true,
  openDelay: 0, wheel: 'volume', mclick: 'play', rclick: 'dnd', volStep: '5',
  tabMusic: true, tabWeather: true, tabInbox: true, hClock: true, hMusic: true, hTiles: true, hVol: true, hNext: true, hSys: true, hTimers: true,
  lySize: 'normal', lyColor: 'white', notifText: 'all', notifTime: '5', quiet: false, quietFrom: 22, quietTo: 7,
  autoPlace: true, noCapture: false,
  hkFind: 'Control+Alt+Space', hkMic: 'Control+Alt+K', hkPlay: '', hkNext: '', hkHide: '', hkDnd: '', hkSettings: '', hkAll: true, hkOff: []
};
const BROWSERS = ['chrome', 'msedge', 'firefox', 'opera', 'opera_gx', 'brave', 'vivaldi', 'arc', 'zen', 'librewolf', 'waterfox', 'chromium', 'iexplore'];
// Fullscreen only counts for games and videos, not for browser, desktop or system windows
const NOT_GAMES = [...BROWSERS, 'explorer', 'applicationframehost', 'searchhost', 'shellexperiencehost', 'startmenuexperiencehost', 'textinputhost', 'lockapp', 'dynamic island', 'electron'];
let fg = { name: '', full: false }, hidden = false, islandOpen = false, awake = null;
// Transparent windows with GPU acceleration can slow down some PCs
app.disableHardwareAcceleration();
const logCrash = (...a) => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'crash.log'), new Date().toISOString() + ' ' + a.map(String).join(' ') + '\n'); } catch {} };
process.on('uncaughtException', e => logCrash('uncaught', e && e.stack));
process.on('unhandledRejection', e => logCrash('rejection', e && e.stack));
app.on('child-process-gone', (_, d) => logCrash('child-gone', d.type, d.reason));
let cfg = { ...DEFAULTS };
let buildTray = () => {};
const I18N = require('./i18n.js');
const unlock = require('./lock.js');
let gated = true;
const lang = () => I18N.resolve(cfg.lang, app.getLocale());
const T = s => I18N.translator(lang())(s);
let win, settingsWin, tray, helper, clips = [], helperTries = 0, quitting = false;

const cfgFile = () => path.join(app.getPath('userData'), 'settings.json');
function loadCfg() {
  try { setCfg(JSON.parse(fs.readFileSync(cfgFile(), 'utf8')), false); } catch {}
  if (!cfg.designMig) { cfg.design = 'iphone'; cfg.designMig = true; try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2)); } catch {} }
  if (!cfg.look26Mig) { cfg.design = 'ios26'; cfg.look26Mig = true; try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2)); } catch {} }
  if (!cfg.hatMig) { cfg.hat = false; cfg.hatMig = true; try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2)); } catch {} }
  if (!cfg.hideMig) { cfg.hideBrowser = false; cfg.hideMig = true; try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2)); } catch {} }
  if (cfg.place === 'Berlin') cfg.place = '';   // old default: now detected automatically from the location
  // switches that became choices: keep what the user had turned off
  if (!cfg.micKey) setCfg({ micKey: true, hkMic: '' });
  if (!cfg.gestures) setCfg({ gestures: true, wheel: 'off', mclick: 'off', rclick: 'off' });
}
// Only accept known keys with a matching type
function setCfg(patch, save = true) {
  const prev = cfg;
  const next = { ...cfg };
  for (const [k, v] of Object.entries(patch || {})) {
    if (!(k in DEFAULTS) || typeof v !== typeof DEFAULTS[k] || Array.isArray(v) !== Array.isArray(DEFAULTS[k])) continue;
    // lists may come from an imported file: every entry needs the right type too
    if (Array.isArray(v) && !v.every(x => typeof x === (typeof DEFAULTS[k][0] === 'number' ? 'number' : 'string'))) continue;
    next[k] = Array.isArray(v) ? v.slice(0, 50) : v;
  }
  if (next.edge !== cfg.edge) { next.offsetX = 0; next.offsetY = 0; }   // new edge: back to the main position
  cfg = next;
  if (save) {
    try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2)); } catch {}
    for (const w of [win, settingsWin]) if (w && !w.isDestroyed()) w.webContents.send('cfg', cfg);
    applyCfg(prev);
  }
  return cfg;
}
function applyCfg(prev) {
  if (prev.autostart !== cfg.autostart && app.isPackaged) app.setLoginItemSettings({ openAtLogin: cfg.autostart });
  if ([...Object.keys(HOTKEYS), 'hkAll', 'hkOff'].some(k => String(prev[k]) !== String(cfg[k]))) registerHotkey();
  if (String(prev.micIgnore) !== String(cfg.micIgnore)) sendMic();
  if (prev.noCapture !== cfg.noCapture && win) win.setContentProtection(cfg.noCapture);
  if (prev.dnd !== cfg.dnd || prev.lang !== cfg.lang) buildTray();
  if (prev.lang !== cfg.lang) for (const w of [win, settingsWin]) if (w && !w.isDestroyed()) w.webContents.reload();
  if (prev.setLook !== cfg.setLook && settingsWin && !settingsWin.isDestroyed()) try { settingsWin.setTitleBarOverlay(overlay()); } catch {}
  if ((prev.display !== cfg.display || prev.offsetX !== cfg.offsetX || prev.offsetY !== cfg.offsetY || prev.edge !== cfg.edge) && win) place();
}
const HOTKEYS = {
  hotkey: () => send('toggle'), hkFind: () => send('find'), hkHide: () => setCfg({ hideAlways: !cfg.hideAlways }), hkSettings: () => openSettings(),
  hkPlay: () => command('key ' + KEYS.play), hkNext: () => command('key ' + KEYS.next), hkMic: () => command('micmute'), hkDnd: () => setCfg({ dnd: !cfg.dnd })
};
let hkFail = [];   // combinations another program already uses
function registerHotkey() {
  globalShortcut.unregisterAll();
  hkFail = [];
  for (const [k, run] of Object.entries(HOTKEYS)) {
    if (!cfg[k] || !cfg.hkAll || cfg.hkOff.includes(k)) continue;
    try { if (!globalShortcut.register(cfg[k], run)) hkFail.push(k); } catch { hkFail.push(k); }
  }
}
// Quiet hours: like do not disturb, but only at these times
const quietNow = () => {
  const h = new Date().getHours(), a = cfg.quietFrom, b = cfg.quietTo;
  return cfg.quiet && (a < b ? h >= a && h < b : a > b && (h >= a || h < b));
};

const send = (ch, data) => win && !win.isDestroyed() && win.webContents.send(ch, data);
// ---- App notifications: Windows stores every toast in wpndatabase.db
const iconByApp = {};
const WPN = process.env.DI_WPN || path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'Windows', 'Notifications', 'wpndatabase.db');
const GENERIC = new Set(['com', 'org', 'net', 'www', 'squirrel', 'microsoft', 'windows', 'app', 'exe', 'desktop', 'inc', 'the', 'store', 'client', 'application']);
let wpnLast = -1, wpnErr = '', wpnStamp = '';
const mt = f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
function wpnQuery(sql, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const run = file => { const db = new DatabaseSync(file, { readOnly: true }); try { return db.prepare(sql).all(...args); } finally { db.close(); } };
  try { return run(WPN); }
  catch {   // locked or no access to the WAL file: read a copy
    const dir = path.join(os.tmpdir(), 'di-wpn'); fs.mkdirSync(dir, { recursive: true });
    for (const ext of ['', '-wal', '-shm']) { try { fs.copyFileSync(WPN + ext, path.join(dir, 'w.db' + ext)); } catch {} }
    return run(path.join(dir, 'w.db'));
  }
}
const xmlText = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').trim();
function readImage(src) {
  try {
    let f = src.replace(/^file:\/+/i, '');
    f = decodeURIComponent(f);
    const ext = path.extname(f).toLowerCase().slice(1);
    if (!['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico'].includes(ext) || !fs.existsSync(f) || fs.statSync(f).size > 400000) return '';
    return `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,` + fs.readFileSync(f).toString('base64');
  } catch { return ''; }
}
function parseToast(blob, appId) {
  const b = Buffer.from(blob || []);
  const xml = (b[0] === 0xFF && b[1] === 0xFE) || (b.length > 3 && b[1] === 0 && b[3] === 0) ? b.toString('utf16le') : b.toString('utf8');   // UTF-16 or UTF-8
  const texts = [...xml.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi)].map(x => xmlText(x[1])).filter(Boolean);
  if (!texts.length) return null;
  const im = xml.match(/<image\b[^>]*placement="appLogoOverride"[^>]*src="([^"]+)"/i) || xml.match(/<image\b[^>]*src="([^"]+)"[^>]*placement="appLogoOverride"/i);
  const segs = String(appId || '').toLowerCase().split(/[!._\\/ ]+/).filter(s => s.length >= 3 && !GENERIC.has(s));
  const name = segs.length ? segs[segs.length - 1] : '';
  const tag = xml.match(/<toast\b[^>]*>/i)?.[0] || '';   // what Windows passes on when the message is clicked
  return { launch: xmlText(tag.match(/\slaunch="([^"]*)"/)?.[1] || '').slice(0, 2000), proto: /activationType="protocol"/i.test(tag), appId: String(appId || '').replace(/[^A-Za-z0-9._!-]/g, ''), app: name ? name[0].toUpperCase() + name.slice(1) : T('Message'), raw: Buffer.from(String(appId || '')).toString('base64'), cands: [...new Set(segs.reverse().map(s => s.replace(/[^a-z0-9._-]/g, '')))].slice(0, 4), title: texts[0].slice(0, 80), body: texts.slice(1).join(' ').slice(0, 160), img: im ? readImage(xmlText(im[1])) : '' };
}
function pollNotifications() {
  if (!cfg.notify || !fs.existsSync(WPN)) return;
  const stamp = mt(WPN) + '/' + mt(WPN + '-wal');   // nothing changed: don't even open the database (saves CPU time)
  if (stamp === wpnStamp) return; wpnStamp = stamp;
  try {
    const mx = wpnQuery('SELECT MAX(Id) AS m FROM Notification')[0]?.m ?? 0;
    if (wpnLast < 0 || mx < wpnLast) { wpnLast = mx; return; }   // ignore old notifications at startup
    if (mx === wpnLast) return;
    const rows = wpnQuery("SELECT n.Id AS id, n.Payload AS p, h.PrimaryId AS app FROM Notification n LEFT JOIN NotificationHandler h ON n.HandlerId = h.RecordId WHERE n.Type = 'toast' AND n.Id > ? ORDER BY n.Id LIMIT 10", wpnLast);
    wpnLast = mx;
    for (const r of rows) {
      const n = parseToast(r.p, r.app);
      if (!n || /dynamic[ .-]?island/i.test(n.appId)) continue;
      const low = (n.app + ' ' + n.appId).toLowerCase();
      if (cfg.muteApps.some(m => m && low.includes(m))) continue;   // muted app
      n.silent = cfg.dnd || quietNow();   // do not disturb: history only, no banner
      n.icon = iconByApp[n.appId] || '';
      if (!n.icon && n.appId) command(`icon ${n.appId} ${n.cands.join(',') || 'x'} ${n.raw}`);
      send('notif', n);
    }
  } catch (e) { if (String(e.message) !== wpnErr) { wpnErr = String(e.message); logCrash('benachrichtigungen:', wpnErr); } }
}
// Report finished downloads: browsers rename the partial file to the real name at the end
function watchDownloads() {
  const seen = new Set(), dir = process.env.DI_DL || app.getPath('downloads');
  try {
    fs.watch(dir, (ev, name) => {
      if (!name || !cfg.dlNotify || /\.(crdownload|part|partial|tmp|download|opdownload)$|^[~.]|^desktop\.ini$/i.test(name)) return;
      const file = path.join(dir, name);
      setTimeout(() => {
        try {
          const st = fs.statSync(file);
          if (!st.isFile() || !st.size || seen.has(file) || Date.now() - st.mtimeMs > 60000) return;
          seen.add(file); setTimeout(() => seen.delete(file), 600000);
          send('notif', { appId: '', app: 'Download', title: name, body: T('Download finished – click to show'), path: file, silent: cfg.dnd || quietNow() });
        } catch {}
      }, 1500);
    }).on('error', e => logCrash('downloads', e.message));
  } catch (e) { logCrash('downloads', e.message); }
}
// ---- Screen time: count the foreground program every 5 s (stays on this PC only)
let usage = {}, locked = false, usageTicks = 0;
const usageFile = () => path.join(app.getPath('userData'), 'screentime.json');
const day = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString('sv');   // YYYY-MM-DD, local time
const saveUsage = () => { try { fs.writeFileSync(usageFile(), JSON.stringify(usage)); } catch {} };
function trackScreenTime() {
  try { usage = JSON.parse(fs.readFileSync(usageFile(), 'utf8')) || {}; } catch {}
  setInterval(() => {
    if (!fg.name || locked || /^(lockapp|logonui|searchhost|shellexperiencehost|startmenuexperiencehost)$/.test(fg.name) || powerMonitor.getSystemIdleTime() > 180) return;
    const d = usage[day()] ||= {}; d[fg.name] = (d[fg.name] || 0) + 5;
    if (++usageTicks % 12) return;
    const keep = Array.from({ length: 7 }, (_, i) => day(i)); for (const k in usage) if (!keep.includes(k)) delete usage[k];
    saveUsage();
  }, 5000);
}
const screenTime = () => ({ today: usage[day()] || {}, week: Array.from({ length: 7 }, (_, i) => usage[day(i)] || {}).reduce((s, d) => s + Object.values(d).reduce((a, b) => a + b, 0), 0) });
// ---- Color picker: color under the mouse pointer
async function pickColor() {
  try {
    const pt = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(pt);
    const list = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) } });
    const img = (list.find(s => s.display_id === String(d.id)) || list[0]).thumbnail, size = img.getSize();
    const at = (p, from, len, max) => Math.min(max - 1, Math.max(0, Math.floor((p - from) * max / len)));
    const b = img.crop({ x: at(pt.x, d.bounds.x, d.bounds.width, size.width), y: at(pt.y, d.bounds.y, d.bounds.height, size.height), width: 1, height: 1 }).toBitmap();
    return '#' + [b[2], b[1], b[0]].map(v => v.toString(16).padStart(2, '0')).join('');
  } catch (e) { logCrash('pipette', e.message); return ''; }
}
const command = text => helper?.stdin.writable && helper.stdin.write(text + '\n');

// Virtual microphones keep the real one open all day: that is not a call
let mics = [], micApps;   // micApps: every app that has used the microphone, for the list in the settings
const micValid = () => mics.filter(c => c.since > Date.now() - os.uptime() * 1000 && c.since <= Date.now() + 5000);
const sendMic = () => send('mic', micValid().filter(c => !cfg.micIgnore.some(m => m && c.name.includes(m.toLowerCase()))));
const micFile = () => path.join(app.getPath('userData'), 'micapps.json');
const micList = () => { if (!micApps) try { micApps = JSON.parse(fs.readFileSync(micFile(), 'utf8')) || {}; } catch { micApps = {}; } return micApps; };
const micState = () => ({ now: micValid().map(c => c.name), apps: micList() });
function saveMics() {
  try { fs.writeFileSync(micFile(), JSON.stringify(micList())); } catch {}
  if (settingsWin && !settingsWin.isDestroyed()) settingsWin.webContents.send('micapps', micState());
}
function setMics(list) {
  const before = micValid();
  mics = list;
  for (const c of [...before, ...micValid()]) micList()[c.name] = { last: Date.now(), icon: c.icon || micList()[c.name]?.icon || '' };
  sendMic(); saveMics();
}
function startHelper() {
  if (process.platform !== 'win32') return;
  const script = path.join(__dirname, 'helper.ps1').replace('app.asar', 'app.asar.unpacked');
  helperTries++; const startedAt = Date.now();
  helper = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], { windowsHide: true });
  let buf = '';
  helper.stdout.setEncoding('utf8').on('data', d => {
    const lines = (buf + d).split('\n');
    buf = lines.pop();
    for (const l of lines) try {
      const o = JSON.parse(l);
      if (o.icon) { iconByApp[o.icon.key] = o.icon.data || ''; send('icon', { appId: o.icon.key, data: o.icon.data || '' }); } else if (o.fg) { fg = o.fg; updateHidden(); } else if (o.net) { send('net', o.net); } else if (o.mixer) { send('mixer', o.mixer); } else if (o.cam) { const now = c => c.since > Date.now() - os.uptime() * 1000 && c.since <= Date.now() + 5000; send('cam', o.cam.filter(now)); send('loc', (o.loc || []).filter(now).map(c => c.name)); } else if (o.clip) { setTimeout(grabShot, 300); } else if (o.note) { logCrash('media:', o.note); } else if (o.mic) { setMics(o.mic); } else send('state', o);
    } catch {}
  });
  helper.stderr.on('data', d => logCrash('helper', d));
  helper.stdin.on('error', () => {});   // writing to a finished helper must not crash
  helper.on('exit', code => {
    logCrash('helper exit', code);
    if (Date.now() - startedAt > 60000) helperTries = 0;   // ran for a long time: reset the restart counter
    if (!quitting && helperTries < 5) setTimeout(startHelper, 3000);
  });
}

// Auto hide: for browser/fullscreen/user list, unless the mouse is near the top
function updateHidden() {
  if (!win || win.isDestroyed()) return;
  if (!cfg.hideAlways && !cfg.hideBrowser && !cfg.hideFullscreen && !cfg.hideApps.length) { if (hidden) { hidden = false; send('hidden', false); } return; }
  const apps = cfg.hideApps.map(a => String(a).toLowerCase().replace(/\.exe$/, ''));
  const strong = cfg.hideAlways || (cfg.hideFullscreen && fg.full && !NOT_GAMES.includes(fg.name)) || apps.includes(fg.name);
  const browser = cfg.hideBrowser && BROWSERS.includes(fg.name);
  let hide = false;
  if ((strong || browser) && !islandOpen) {
    const c = screen.getCursorScreenPoint(), b = win.getBounds(), mid = b.x + b.width / 2;
    const nearY = cfg.edge === 'bottom' ? c.y <= b.y + b.height && c.y > b.y + b.height - 52 - cfg.hideZone : c.y >= b.y && c.y < b.y + 52 + cfg.hideZone;
    const near = nearY && Math.abs(c.x - mid) < Math.max(235, islandW / 2 + 60) + cfg.hideZone;
    // Browser: the island stays visible but faded and only disappears when the mouse comes closer
    hide = strong ? !(cfg.hideReveal && near) : cfg.browserMode === 'hide' ? !(cfg.hideReveal && near) : cfg.browserMode === 'dim' ? 'dim' : near ? true : 'ghost';
  }
  if (hide !== hidden) { hidden = hide; send('hidden', hidden); }
}
let prevCpu = cpuTimes();
function cpuTimes() {
  let idle = 0, total = 0;
  for (const c of os.cpus()) { for (const k in c.times) total += c.times[k]; idle += c.times.idle; }
  return { idle, total };
}

// Window top edge at the main position: top or bottom of the work area
const homeY = wa => cfg.edge === 'bottom' ? wa.y + wa.height - H : wa.y;
function place() {
  const all = screen.getAllDisplays();
  const d = all[cfg.display] || screen.getPrimaryDisplay();
  const { x, y, width } = d.workArea;
  win.setBounds({ x: Math.round(x + (width - W) / 2 + cfg.offsetX), y: homeY(d.workArea) + cfg.offsetY, width: W, height: H });
}

// Window buttons matching the light or dark look of the settings
function overlay() {
  const light = cfg.setLook === 'light' || cfg.setLook === 'auto' && !nativeTheme.shouldUseDarkColors;
  return { color: light ? '#f2f2f7' : '#000000', symbolColor: light ? '#000000' : '#ffffff', height: 40 };
}

// Screenshot preview: new image in the clipboard
let shotBuf = null;
async function grabShot() {
  if (!cfg.shot) return;
  try {
    if (await clipboard.readText()) return;   // Office & co. put an image on the clipboard next to the text
    const item = (await clipboard.read()).find(i => i.types.includes('image/png'));
    if (!item) return;
    shotBuf = Buffer.from(await (await item.getType('image/png')).arrayBuffer());
    const img = nativeImage.createFromBuffer(shotBuf);
    if (!img.isEmpty()) send('shot', img.resize({ height: Math.min(128, img.getSize().height) }).toDataURL());
  } catch (e) { logCrash('shot', e.message); }
}

function openSettings() {
  if (gated) return;
  if (settingsWin && !settingsWin.isDestroyed()) { settingsWin.show(); settingsWin.focus(); return; }
  settingsWin = new BrowserWindow({
    width: 1060, height: 760, minWidth: 860, minHeight: 560, title: T('Dynamic Island – Settings'),
    backgroundColor: overlay().color, titleBarStyle: 'hidden', titleBarOverlay: overlay(),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  settingsWin.removeMenu();
  settingsWin.loadFile('settings.html');
  settingsWin.on('closed', () => registerHotkey());   // in case it was closed while recording a shortcut
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => openSettings());   // a second launch opens the settings
if (app.hasSingleInstanceLock()) app.whenReady().then(async () => {
  loadCfg();
  ipcMain.on('lang', e => { e.returnValue = lang(); });
  // Updates also run while the app is still locked
  if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
  await unlock();
  gated = false;
  win = new BrowserWindow({
    width: W, height: H, frame: false, transparent: true, resizable: false,
    skipTaskbar: true, alwaysOnTop: true, hasShadow: false, focusable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  if (cfg.noCapture) win.setContentProtection(true);
  win.setIgnoreMouseEvents(true, { forward: true });
  win.webContents.on('render-process-gone', (_, d) => { logCrash('render-gone', d.reason); win.reload(); });
  win.loadFile('index.html');
  place();
  screen.on('display-metrics-changed', place);
  startHelper();
  registerHotkey();

  ipcMain.on('hover', (_, over) => win.setIgnoreMouseEvents(!over, { forward: true }));
  ipcMain.on('typing', (_, on) => { win.setFocusable(on); win.setSkipTaskbar(true); if (on) { win.show(); win.focus(); win.webContents.focus(); } });
  ipcMain.on('media', (_, k) => KEYS[k] && command('key ' + KEYS[k]));
  ipcMain.on('volume', (_, v) => command('vol ' + Math.min(100, Math.max(0, Number(v) || 0))));
  ipcMain.on('seek', (_, s) => command('seek ' + Math.max(0, Number(s) || 0)));
  ipcMain.on('action', (_, a) => {
    if (Object.hasOwn(HELP, a)) command(HELP[a]);
    else if (a === 'awake') {   // keep the display on until switched off again
      if (awake === null) awake = powerSaveBlocker.start('prevent-display-sleep'); else { powerSaveBlocker.stop(awake); awake = null; }
      send('awake', awake !== null);
    }
    else if (a === 'downloads') shell.openPath(app.getPath('downloads'));
    else if (Object.hasOwn(OPEN, a)) shell.openExternal(OPEN[a]);
    else if (Object.hasOwn(RUN, a)) execFile(...RUN[a], () => {});
  });
  ipcMain.on('copy', (_, t) => clipboard.writeText(String(t)));
  ipcMain.on('clearClips', () => { clips = []; clipboard.clear(); send('clips', clips); });
  // Move the island with the mouse
  let dragStart = null;
  ipcMain.on('dragStart', () => { const b = win.getBounds(); dragStart = { x: b.x, y: b.y }; });
  ipcMain.on('dragMove', (_, d) => {
    if (!dragStart) return;
    let x = Math.round(dragStart.x + (+d.dx || 0)), y = Math.round(dragStart.y + (+d.dy || 0));
    let sx = false, sy = false;
    if (cfg.magnet) {
      // Magnetic: snaps to the main position (top, center) of the screen
      const wa = screen.getDisplayNearestPoint({ x: x + W / 2, y: y + 20 }).workArea, cx = wa.x + (wa.width - W) / 2;
      if (Math.abs(x - cx) < 32) { x = Math.round(cx); sx = true; }
      if (Math.abs(y - homeY(wa)) < 32) { y = homeY(wa); sy = true; }
    }
    win.setBounds({ x, y, width: W, height: H });
    send('snap', sx && sy);
  });
  ipcMain.on('dragEnd', () => {
    if (!dragStart) return; dragStart = null;
    const b = win.getBounds(), disp = screen.getDisplayNearestPoint({ x: b.x + W / 2, y: b.y + 20 }), wa = disp.workArea;
    const idx = screen.getAllDisplays().findIndex(x => x.id === disp.id);
    setCfg({ display: idx < 0 ? cfg.display : idx, offsetX: Math.round(b.x - (wa.x + (wa.width - W) / 2)), offsetY: cfg.edge === 'bottom' ? Math.min(0, Math.round(b.y - homeY(wa))) : Math.max(0, Math.round(b.y - wa.y)) });
    place();
  });
  ipcMain.on('openLog', () => shell.openPath(app.getPath('userData')));
  ipcMain.on('beep', () => shell.beep());
  ipcMain.on('openState', (_, open) => { islandOpen = !!open; updateHidden(); });
  ipcMain.on('size', (_, w) => islandW = Number(w) || 0);
  setInterval(updateHidden, 200);
  const GB = 1024 ** 3;
  let prevCores = os.cpus().map(c => ({ ...c.times }));
  function sendSys() {
    if (!islandOpen && cfg.idle !== 'stats' && cfg.shape !== 'bar') return;   // closed: only measure when the capsule shows it
    const n = cpuTimes(), d = n.total - prevCpu.total, idle = n.idle - prevCpu.idle; prevCpu = n;
    const cur = os.cpus().map(c => ({ ...c.times }));
    const perCore = cur.map((t, i) => { const p = prevCores[i] || t; let tot = 0; for (const k in t) tot += t[k] - p[k]; return tot ? Math.round((1 - (t.idle - p.idle) / tot) * 100) : 0; });
    prevCores = cur;
    const tot = os.totalmem(), used = tot - os.freemem();
    send('sys', { cpu: d ? Math.round((1 - idle / d) * 100) : 0, perCore, ram: Math.round(used / tot * 100), ramUsed: used / GB, ramTotal: tot / GB, up: os.uptime(), cores: cur.length });
  }
  setInterval(sendSys, 1000);
  setInterval(pollNotifications, 1500);
  ipcMain.on('openState', (_, open) => { command('net ' + (open ? 1 : 0)); setTimeout(sendSys, 150); });
  // Shelf: pick files, open them, show in folder, drag them out again
  const isFile = p => typeof p === 'string' && path.isAbsolute(p) && fs.existsSync(p);
  ipcMain.handle('files:pick', async () => (await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'] })).filePaths);
  ipcMain.handle('files:icon', async (_, p) => { try { return isFile(p) ? (await app.getFileIcon(p)).toDataURL() : ''; } catch { return ''; } });
  ipcMain.on('files:open', (_, p) => isFile(p) && shell.openPath(p));
  ipcMain.on('files:reveal', (_, p) => isFile(p) && shell.showItemInFolder(p));
  ipcMain.on('files:drag', async (e, p) => { if (!isFile(p)) return; try { e.sender.startDrag({ file: p, icon: await app.getFileIcon(p) }); } catch (err) { logCrash('drag', err.message); } });
  watchDownloads();
  // Volume per program (the helper checks the process IDs)
  const pids = v => typeof v === 'string' && /^\d+(,\d+)*$/.test(v);
  ipcMain.on('mixer:on', (_, on) => command('mix ' + (on ? 1 : 0)));
  ipcMain.on('appVol', (_, o) => pids(o?.pids) && command(`appvol ${Math.min(100, Math.max(0, Math.round(+o.v) || 0))} ${o.pids}`));
  ipcMain.on('appMute', (_, o) => pids(o?.pids) && command(`appmute ${o.on ? 1 : 0} ${o.pids}`));
  // Click on a message: do what a click on the Windows notification does
  ipcMain.on('openNotif', (_, n) => {
    const raw = String(n?.raw || ''), launch = String(n?.launch || '');
    if (n?.proto && /^[a-z][a-z0-9+.-]+:/i.test(launch) && !/^(file|search|search-ms|ms-msdt|ms-officecmd):/i.test(launch)) return shell.openExternal(launch);
    if (/^[A-Za-z0-9+/=]+$/.test(raw)) command(`open ${raw} ${Buffer.from(launch).toString('base64') || 'x'}`);
  });
  ipcMain.on('openUrl', (_, u) => /^https?:\/\//i.test(String(u)) && shell.openExternal(String(u)));
  // Title without additions like "(Official Video)"
  const clean = s => String(s || '')
    .replace(/\s*[([【][^)\]】]*\b(official|offiziell\w*|musikvideo|music video|video|audio|lyrics?|visuali[sz]er|remaster(ed)?|version|edit|feat|ft|prod|with|mv|hd|4k|explicit|slowed|reverb|sped up|nightcore|bass boosted|8d|letra|songtext|color coded)\b[^)\]】]*[)\]】]/gi, '')
    .replace(/\s+[-–]\s+(\d{4}\s+)?(remaster(ed)?|radio edit|single version|album version|official|lyrics|mono|stereo)\b.*$/i, '')
    .replace(/\s*(\||\/\/).*$/, '').replace(/\s+(feat\.|ft\.)\s.*$/i, '')
    .replace(/\s*(- Topic|VEVO|Official)$/i, '').replace(/["“”„]/g, '').trim();

  // Cover from the iTunes catalog if Windows provides none
  const covers = new Map();
  ipcMain.handle('cover', async (_, q) => {
    const low = v => clean(v).toLowerCase(), title = low(q?.title), artist = low(q?.artist), term = `${artist} ${title}`.trim();
    if (!title) return '';
    if (covers.has(term)) return covers.get(term);
    try {
      const r = await net.fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term, media: 'music', entity: 'song', limit: 10 }), { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const hit = (await r.json()).results.find(x => {
        const t = low(x.trackName), a = low(x.artistName);
        return t && (t.includes(title) || title.includes(t)) && (!artist || a.includes(artist) || artist.includes(a) || title.includes(a));
      });
      let res = '';
      if (/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(hit?.artworkUrl100)) {
        const img = await net.fetch(hit.artworkUrl100.replace('100x100', '400x400'), { signal: AbortSignal.timeout(8000) });
        if (img.ok) res = 'data:image/jpeg;base64,' + Buffer.from(await img.arrayBuffer()).toString('base64');
      }
      covers.set(term, res); if (covers.size > 40) covers.delete(covers.keys().next().value);
      return res;
    } catch (e) { logCrash('cover', e.message); return ''; }
  });
  // Lyrics from lrclib.net: { lines: [[second, line, words?]], word, other } or without timing { lines, approx }
  const lyrCache = new Map();
  // real word timing from the lyricsfile (YAML), if the song has one
  const wordLines = x => {
    if (!x.hasWordSync || !x.lyricsfile) return null;
    try {
      const d = yaml.load(x.lyricsfile), shift = d.metadata?.offset_ms || 0, sec = ms => (ms - shift) / 1000;
      const lines = d.lines.filter(l => l.start_ms >= 0).map(l => {
        const text = String(l.text || '').trim(), w = (l.words || []).filter(v => v.start_ms >= 0).map(v => [sec(v.start_ms), String(v.text || '')]);
        if (text.includes(' ') && !w.some(v => /\s$/.test(v[1]))) w.forEach((v, i) => { if (i < w.length - 1) v[1] += ' '; });
        return [sec(l.start_ms), text, w];
      });
      return lines.some(l => l[2].length) ? lines : null;
    } catch { return null; }
  };
  ipcMain.handle('lyrics', async (_, q) => {
    const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const has = (a, b) => !!a && !!b && (a.includes(b) || b.includes(a));
    const title = clean(q?.title), artist = clean(q?.artist), album = String(q?.album || '').trim(), dur = Number(q?.dur) || 0, key = `${title}|${artist}|${Math.round(dur)}`;
    if (!title) return { lines: [] };
    if (lyrCache.has(key)) return lyrCache.get(key);
    const first = artist.split(/\s*(?:,|;|&| x | und | and )\s*/i)[0];
    const split = title.match(/^(.+?)\s+[-–—]\s+(.+)$/);   // Browser: "Artist - Title", channel name as artist
    const tries = [dur > 0 && artist && [title, first, true], [title, artist], first !== artist && [title, first], split && [split[2], split[1]], split && [split[1], split[2]], [null, `${first} ${title}`], [title, '']].filter(Boolean);
    // same length first, then word timing before line timing
    const rank = c => (c.aOk ? 8 : 0) + (c.off <= 3 ? 4 : 0) + (c.word && c.off <= 3 ? 2 : 0) + (c.off <= 1 ? 1 : 0);
    let best, plain;
    try {
      for (const [t, a, exact] of tries) {
        const params = t === null ? { q: a } : { track_name: t, ...(a && { artist_name: a }) };
        if (exact) Object.assign(params, { duration: Math.round(dur), ...(album && { album_name: album }) });
        const r = await net.fetch(`https://lrclib.net/api/${exact ? 'get' : 'search'}?` + new URLSearchParams(params), { headers: { 'User-Agent': 'Dynamic-Island (Windows)' }, signal: AbortSignal.timeout(8000) });
        if (exact && !r.ok) continue;   // 404: no version with exactly this length
        if (!r.ok) throw new Error('HTTP ' + r.status);
        for (const x of [].concat(await r.json())) {
          const off = dur ? Math.abs(x.duration - dur) : 0, aOk = has(norm(x.artistName), norm(t === null || !a ? first : a));
          if (!has(norm(x.trackName), norm(t ?? (split ? split[2] : title))) || !(aOk || (dur > 0 && off <= 3))) continue;
          plain ||= x.plainLyrics || x.syncedLyrics?.replace(/^\[[^\]]*\]\s*/gm, '');
          const c = { x, off, aOk, word: !!x.hasWordSync };
          if ((x.syncedLyrics || c.word) && off <= 15 && (!best || rank(c) > rank(best) || (rank(c) === rank(best) && off < best.off))) best = c;
        }
        if (best && best.off <= 3 && (best.word || !exact)) break;
      }
      let lines = best && wordLines(best.x), res;
      const word = !!lines;
      if (!lines) lines = best?.x.syncedLyrics?.split('\n').map(l => l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*?)\s*$/)).filter(Boolean).map(v => [v[1] * 60 + +v[2], v[3]]);
      if (lines) res = { lines, word, other: dur > 0 && best.off > 2.5 };
      else {
        // without timing: spread over the song by line length
        const texts = (plain || '').split('\n').map(l => l.trim()).filter(Boolean), total = texts.reduce((n, l) => n + l.length + 12, 0), len = dur || 200, from = Math.min(15, len * .08);
        let at = 0;
        res = { approx: true, lines: texts.map(l => { const t = from + (len * .95 - from) * at / total; at += l.length + 12; return [t, l]; }) };
      }
      lyrCache.set(key, res); if (lyrCache.size > 80) lyrCache.delete(lyrCache.keys().next().value);
      return res;
    } catch (e) { logCrash('lyrics', e.message); return null; }
  });
  ipcMain.handle('shot:save', () => {
    if (!shotBuf) return '';
    try {
      const dir = path.join(app.getPath('pictures'), 'Dynamic Island');
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `Screenshot ${new Date().toLocaleString('sv').replace(/:/g, '-')}.png`);
      fs.writeFileSync(file, shotBuf); return file;
    } catch (e) { logCrash('shot', e.message); return ''; }
  });
  // Break reminder: counts minutes at the PC, 5 minutes without input count as a break
  let sat = 0;
  setInterval(() => {
    const max = +cfg.breakMin;
    sat = !max || locked || powerMonitor.getSystemIdleTime() > 300 ? 0 : sat + 1;
    if (max && sat >= max) { sat = 0; send('notif', { appId: '', app: T('Pause'), title: T('Time for a break ☕'), body: T(`You have been sitting for ${max} minutes at the PC. Stand up for a moment!`), own: true }); }
  }, 60000);
  ipcMain.handle('screentime', screenTime);
  ipcMain.handle('pick', pickColor);
  trackScreenTime();
  let version = app.getVersion();
  win.webContents.once('did-finish-load', () => setTimeout(() => {
    if (cfg.welcomed && cfg.lastVersion !== version) send('notif', { appId: '', app: 'Update', title: T('Update installed ✨'), body: T(`Version ${version} – new settings, profiles and shortcuts`), own: true });
    setCfg({ lastVersion: version });
  }, 2500));
  powerMonitor.on('lock-screen', () => locked = true);
  powerMonitor.on('unlock-screen', () => { locked = false; if (cfg.unlockFx) send('fx', 'unlock'); });
  ipcMain.on('openSettings', openSettings);
  ipcMain.handle('cfg:get', () => cfg);
  ipcMain.handle('cfg:set', (_, patch) => setCfg(patch));
  ipcMain.handle('cfg:reset', () => setCfg({ ...DEFAULTS, designMig: true, hideMig: true, hatMig: true, look26Mig: true, welcomed: cfg.welcomed }));   // Keep the migration flags, otherwise the look jumps back after a restart
  ipcMain.handle('cfg:defaults', () => DEFAULTS);
  const JSON_FILE = { filters: [{ name: 'JSON', extensions: ['json'] }] };
  ipcMain.handle('cfg:export', async () => {
    const r = await dialog.showSaveDialog(settingsWin, { defaultPath: 'dynamic-island-settings.json', ...JSON_FILE });
    if (r.canceled || !r.filePath) return null;
    try { fs.writeFileSync(r.filePath, JSON.stringify(cfg, null, 2)); return true; } catch { return false; }
  });
  ipcMain.handle('cfg:import', async () => {
    const r = await dialog.showOpenDialog(settingsWin, { properties: ['openFile'], ...JSON_FILE });
    if (r.canceled || !r.filePaths[0]) return null;
    try {
      if (fs.statSync(r.filePaths[0]).size > 1e5) return false;
      const d = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8'));
      if (!d || typeof d !== 'object' || !Object.keys(d).some(k => k in DEFAULTS)) return false;
      setCfg(d); return true;
    } catch { return false; }
  });
  ipcMain.handle('mic:apps', () => micState());
  ipcMain.on('mic:app', (_, name, add) => {
    if (typeof name !== 'string' || !name) return;
    if (add) micList()[name] ||= { last: 0, icon: '' }; else delete micList()[name];
    saveMics();
  });
  ipcMain.handle('hk:status', () => hkFail);
  ipcMain.on('hk:pause', (_, on) => on ? globalShortcut.unregisterAll() : registerHotkey());
  ipcMain.on('restart', () => { app.relaunch(); app.quit(); });
  ipcMain.on('quit', () => app.quit());
  ipcMain.handle('displays', () => screen.getAllDisplays().map((d, i) => `${T('Display')} ${i + 1} (${d.size.width}×${d.size.height})`));
  ipcMain.handle('version', () => app.getVersion());
  // Live counter without an own server: every running app keeps a random id on a free public MQTT broker.
  // The broker removes it when the connection drops (last will); entries older than 10 minutes are ignored.
  const LIVE = 'antoncool523-dynamic-island/online/';
  const seen = new Map();
  let broker = null, liveId = '', watching = false;
  try {
    const f = path.join(app.getPath('userData'), 'statsid');
    if (!fs.existsSync(f)) fs.writeFileSync(f, require('crypto').randomUUID());
    liveId = fs.readFileSync(f, 'utf8').trim();
    broker = require('mqtt').connect(process.env.ISLAND_BROKER || 'mqtts://broker.hivemq.com:8883', { reconnectPeriod: 60000, will: { topic: LIVE + liveId, payload: '', retain: true } });
    broker.on('connect', () => { announce(); if (watching) broker.subscribe(LIVE + '+'); });
    broker.on('error', () => {});   // offline: the number stays empty
    broker.on('close', () => seen.clear());
    broker.on('message', (topic, data) => {
      const id = topic.slice(LIVE.length), at = +data;
      if (!at) seen.delete(id); else if (seen.size < 10000) seen.set(id, at);
    });
  } catch (e) { logCrash('live', e); }
  const announce = () => { if (broker?.connected) broker.publish(LIVE + liveId, cfg.count ? String(Date.now()) : '', { retain: true }); };
  setInterval(announce, 120000);
  app.on('before-quit', () => { if (broker?.connected) { broker.publish(LIVE + liveId, '', { retain: true }); broker.end(); } });
  const online = async () => {
    if (!broker?.connected) return null;
    announce();
    if (!watching) { watching = true; broker.subscribe(LIVE + '+'); await new Promise(r => setTimeout(r, 1500)); }
    if (!cfg.count) seen.delete(liveId);
    return [...seen.values()].filter(at => Math.abs(Date.now() - at) < 600000).length;
  };
  ipcMain.handle('stats', async () => ({ online: await online() }));

  // History stays in memory only
  setInterval(async () => {
    if (!cfg.clipOn) return;
    const t = await clipboard.readText().catch(() => '');
    if (!t.trim() || t === clips[0] || t.length > 5000) return;
    clips = [t, ...clips.filter(c => c !== t)].slice(0, Math.max(1, cfg.clipMax));
    send('clips', clips);
  }, 800);

  tray = new Tray(path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'));
  tray.setToolTip('Dynamic Island ' + app.getVersion());
  tray.on('click', openSettings);
  buildTray = () => tray.setContextMenu(Menu.buildFromTemplate([
    { label: T('Show or hide the island'), click: () => send('toggle') },
    { label: T('Mute message banners'), type: 'checkbox', checked: cfg.dnd, click: m => setCfg({ dnd: m.checked }) },
    { label: T('Reset position'), click: () => setCfg({ offsetX: 0, offsetY: 0 }) },
    { label: T('Settings'), click: openSettings },
    { label: T('Open log folder'), click: () => shell.openPath(app.getPath('userData')) },
    { type: 'separator' },
    { label: T('Quit'), click: () => app.quit() }
  ]));
  buildTray();

  ipcMain.on('installUpdate', () => autoUpdater.quitAndInstall(true, true));
  ipcMain.on('checkUpdate', () => {
    if (!app.isPackaged) return pushUpdate({ state: 'dev' });
    autoUpdater.checkForUpdates().catch(() => pushUpdate({ state: 'error' }));
  });
  const pushUpdate = u => { for (const w of [win, settingsWin]) if (w && !w.isDestroyed()) w.webContents.send('update', u); };
  if (app.isPackaged) {
    autoUpdater.on('checking-for-update', () => pushUpdate({ state: 'checking' }));
    autoUpdater.on('update-available', i => pushUpdate({ state: 'downloading', version: i.version, percent: 0 }));
    autoUpdater.on('download-progress', p => pushUpdate({ state: 'downloading', percent: p.percent }));
    autoUpdater.on('update-not-available', () => pushUpdate({ state: 'latest' }));
    autoUpdater.on('error', () => pushUpdate({ state: 'error' }));
    autoUpdater.on('update-downloaded', i => {
      if (cfg.autoinstall) autoUpdater.quitAndInstall(true, true);
      else pushUpdate({ state: 'ready', version: i.version });
    });
    const check = () => autoUpdater.checkForUpdates().catch(() => {});
    check();
    setInterval(check, 4 * 60 * 60 * 1000);
  }
});
app.on('window-all-closed', e => e.preventDefault());
app.on('will-quit', () => { quitting = true; if (Object.keys(usage).length) saveUsage(); globalShortcut.unregisterAll(); helper?.kill(); });
