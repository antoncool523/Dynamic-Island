// Build step (CI only, rewrites files in place): password lock + obfuscation.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { obfuscate } = require('javascript-obfuscator');
const dir = process.argv[2] || '.';
const file = f => path.join(dir, f);

const password = process.env.APP_PASSWORD;
if (password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = crypto.scryptSync(password, salt, 32).toString('hex');
  fs.writeFileSync(file('lock.json'), JSON.stringify({ salt, check: crypto.createHash('sha256').update(key).digest('hex') }));
}
console.log('password lock:', password ? 'on' : 'off (secret APP_PASSWORD is not set)');

// The window scripts share their top-level names, so globals keep them; each file gets its own prefix.
let n = 0;
const hide = code => obfuscate(code, { compact: true, identifiersPrefix: `p${n++}`, renameGlobals: false, stringArray: true, stringArrayEncoding: ['base64'], stringArrayThreshold: 1 }).getObfuscatedCode();
for (const f of ['main.js', 'preload.js', 'lock.js', 'i18n.js', 'apps.js', 'extras.js', 'island.js', 'find.js']) fs.writeFileSync(file(f), hide(fs.readFileSync(file(f), 'utf8')));
for (const f of ['index.html', 'settings.html', 'lock.html']) {
  fs.writeFileSync(file(f), fs.readFileSync(file(f), 'utf8').replace(/<script>([\s\S]*?)<\/script>/g, (_, code) => `<script>${hide(code).replace(/<\/script/gi, '<\\/script')}</script>`));
}
