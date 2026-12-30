// Optional password lock. The build writes lock.json from the APP_PASSWORD secret; without it the app is open.
const { app, BrowserWindow, ipcMain } = require('electron');
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

module.exports = () => new Promise(done => {
  let lock;
  try { lock = require('./lock.json'); } catch { return done(); }
  const saved = path.join(app.getPath('userData'), 'unlock.key');
  try { if (sha(fs.readFileSync(saved, 'utf8')) === lock.check) return done(); } catch {}

  const win = new BrowserWindow({ width: 340, height: 230, resizable: false, title: 'Dynamic Island', backgroundColor: '#000000', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  const quit = () => app.quit();
  win.on('closed', quit);
  ipcMain.handle('unlock', async (_, password) => {
    const key = crypto.scryptSync(String(password), lock.salt, 32).toString('hex');
    if (sha(key) !== lock.check) { await new Promise(r => setTimeout(r, 1000)); return false; }
    fs.writeFileSync(saved, key);
    ipcMain.removeHandler('unlock');
    win.off('closed', quit);
    setImmediate(() => win.destroy());
    done();
    return true;
  });
  win.removeMenu();
  win.loadFile('lock.html');
});
