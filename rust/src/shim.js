// Same window.api as Electron's preload.js, on top of the Rust app
(() => {
  const post = (ch, data) => window.ipc.postMessage(JSON.stringify({ ch, data: data === undefined ? null : data }));
  const send = ch => v => post(ch, v);
  const waiting = new Map(), listeners = {};
  let next = 0;
  const call = ch => v => new Promise(done => { const id = ++next; waiting.set(id, done); post(ch, { id, v: v === undefined ? null : v }); });
  window.__reply = (id, value) => { waiting.get(id)?.(value); waiting.delete(id); };
  window.__emit = (ch, data) => (listeners[ch] || []).forEach(fn => fn(data));
  const api = { lang: '__LANG__', pathFor: () => '', micApp: (name, add) => post('mic:app', { name, add }), on: (ch, fn) => (listeners[ch] ||= []).push(fn) };
  for (const n of ['hover', 'typing', 'media', 'volume', 'seek', 'action', 'copy', 'clearClips', 'beep', 'openLog', 'dragStart', 'dragMove', 'dragEnd', 'openState', 'size', 'openSettings', 'checkUpdate', 'installUpdate', 'restart', 'openNotif', 'quit', 'openFile', 'revealFile', 'dragFile', 'appVol', 'appMute', 'openUrl']) api[n] = send(n);
  Object.assign(api, { hotkeyPause: send('hk:pause'), mixer: send('mixer:on'), unlock: () => Promise.resolve(true) });
  const calls = { getCfg: 'cfg:get', setCfg: 'cfg:set', resetCfg: 'cfg:reset', defaults: 'cfg:defaults', exportCfg: 'cfg:export', importCfg: 'cfg:import', hotkeyStatus: 'hk:status', micApps: 'mic:apps', displays: 'displays', version: 'version', stats: 'stats', pickFiles: 'files:pick', fileIcon: 'files:icon', screentime: 'screentime', lyrics: 'lyrics', cover: 'cover', shotSave: 'shot:save', pick: 'pick' };
  for (const [n, ch] of Object.entries(calls)) api[n] = call(ch);
  window.api = api;
  // The island window lets clicks through everywhere except over what is visible: tell Rust where that is
  let last = '';
  setInterval(() => {
    const wrap = document.getElementById('wrap');
    if (!wrap) return;
    const rects = [];
    for (const el of [...wrap.children, ...[...document.body.children].filter(e => e !== wrap)]) {
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || s.pointerEvents === 'none' || +s.opacity === 0 || (r.width >= innerWidth && r.height >= innerHeight)) continue;
      rects.push([r.left, r.top, r.right, r.bottom].map(Math.round));
    }
    const now = JSON.stringify(rects);
    if (now !== last) { last = now; post('rects', rects); }
  }, 100);
})();
