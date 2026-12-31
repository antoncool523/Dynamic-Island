// Extra features: tools, shelf, live activities. Runs after the main script and uses its $, store, act, open, show, tick.
(() => {
  const jget = (k, d) => { try { return JSON.parse(store.get(k, '')) ?? d; } catch { return d; } };
  const jset = (k, v) => store.set(k, JSON.stringify(v));
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const empty = (el, text) => el.replaceChildren(make('span', 'dim', text));
  const banner = (title, body, app = 'Island') => onNotif({ appId: '', app, title, body, own: true });

  // ---- Sub pages
  // App overview like the iPhone home screen: [id, name, colors, icon, own view?]
  const APPS = [
    ['calendar', 'Calendar', '#ffffff,#e9e9ee', '', true],
    ['notes', 'Notes', '#ffd84d,#f0a500', 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', true],
    ['todo', 'Tasks', '#3ddc68,#1c9a3e', 'M4 7l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7'],
    ['rem', 'Reminders', '#ff8a7a,#e03a2f', 'M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 9v4l3 2M3 7l4-4M21 7l-4-4'],
    ['calc', 'Calculator', '#8e8e93,#48484c', 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01'],
    ['clip', 'Clipboard', '#ffb13d,#d97a00', 'M8 5H6v15h12V5h-2M9 3h6v4H9zM9 12h6M9 16h4', true],
    ['shelf', 'Shelf', '#55d3ff,#1783bd', 'M3 6h6l2 2h10v11H3z', true],
    ['focus', 'Focus', '#7d7aff,#3f3cbf', 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l7-7'],
    ['mix', 'Mixer', '#3ab0ff,#0a5fd0', 'M6 3v8M6 17v4M12 3v2M12 11v10M18 3v10M18 19v2M4 14h4M10 8h4M16 16h4'],
    ['fav', 'Favorites', '#ffd23f,#ff8a00', 'M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z'],
    ['act', 'Actions', '#ff9f0a,#ff375f', 'M13 3L5 13h6l-1 8 8-10h-6z'],
    ['pick', 'Color picker', '#ff8fbd,#d6336c', 'M14 6l4 4M16 4a2.8 2.8 0 0 1 4 4l-3 3-4-4zM14 9l-9 9v2h2l9-9'],
    ['world', 'World clock', '#3a7bb8,#10263f', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
    ['time', 'Screen time', '#c877ff,#6e2a9c', 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9'],
    ['system', 'System', '#48484a,#1c1c1e', 'M3 12h4l3-7 4 14 3-7h4', true],
    ['game', 'Games', '#5ad8ff,#0a84ff', 'M7 8h10a5 5 0 0 1 5 5c0 3-1 5-3 5l-3-3H8l-3 3c-2 0-3-2-3-5a5 5 0 0 1 5-5zM8 11v4M6 13h4M16 12h.01M18 14h.01'],
    ['rnd', 'Random', '#a5a5ab,#5c5c62', 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01'],
    ['sleep', 'Sleep timer', '#5e5ce6,#28265c', 'M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11zM15 4h5l-5 5h5'],
    ['conv', 'Converter', '#34c7b5,#0e7c73', 'M4 8h15l-4-4M20 16H5l4 4'],
    ['qr', 'QR code', '#48484a,#111113', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2'],
    ['snips', 'Snippets', '#ff6482,#b8215a', 'M7 4h10a2 2 0 0 1 2 2v14l-7-4-7 4V6a2 2 0 0 1 2-2z'],
    ['hist', 'Music history', '#fa4b5f,#9c0f26', 'M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 7v5l3 3'],
    ['breath', 'Breathing', '#7ad7f0,#1c7fb5', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z']];
  $('appgrid').innerHTML = APPS.map(([k, l, c, d, view]) => `<button data-${view ? 'tab' : 'app'}="${k}"><i ${d ? '' : 'class="cal" '}style="background:linear-gradient(160deg,${c})">${d ? icon(d) : '<small></small><b></b>'}</i><span>${l}</span></button>`).join('');
  const today = () => { const n = new Date(), i = $('appgrid').querySelector('.cal'); i.firstChild.textContent = n.toLocaleDateString(LOCALE, { weekday: 'short' }).replace('.', '').toUpperCase(); i.lastChild.textContent = n.getDate(); };
  const sub = name => {
    const a = APPS.find(x => x[0] === name);
    mark('.pane', p => p.id === 'p_' + name); $('tools').classList.toggle('in', !!a); $('tools').dataset.app = a ? a[1] : ''; header(); today();
    document.dispatchEvent(new CustomEvent('app', { detail: name }));
  };
  today();
  $('appgrid').onclick = e => { const b = e.target.closest('[data-app]'); if (b) sub(b.dataset.app); };
  document.querySelector('nav [data-tab=tools]').addEventListener('click', () => sub('home'));

  // ---- Start page: "Up next" (reminders and open tasks)
  const go = name => { show('tools'); sub(name); };
  const drawNext = () => {
    const items = rems.slice(0, 2).map(r => ['rem', r.text, hm(r.at)]);
    for (const t of todos.filter(t => !t.done).slice(0, 3 - items.length)) items.push(['todo', t.text, '']);
    if (!items.length) items.push(['rem', 'Add reminder', '+'], ['todo', 'Add task', '+']);
    $('wnext').replaceChildren(...items.map(([app, text, time]) => { const b = make('button'); b.dataset.go = app; b.append(make('i', app), make('span', '', text), make('b', '', time)); return b; }));
  };
  const next = () => queueMicrotask(drawNext);   // only once tasks and reminders are loaded
  $('wnext').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };

  // ---- Quick actions
  const ACTS = [['micmute', 'Mic off', 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M4 4l16 16'],
    ['mute', 'Sound off', 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'], ['desktop', 'Desktop', 'M4 5h16v11H4zM9 20h6M12 16v4'],
    ['taskview', 'Task view', 'M3 5h7v6H3zM14 5h7v6h-7zM8 14h8v5H8z'], ['emoji', 'Emoji', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14c2 3 6 3 8 0M9 9h.01M15 9h.01'],
    ['screenoff', 'Screen off', 'M12 3v9M7 6a8 8 0 1 0 10 0'], ['awake', 'Stay awake', 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3'], ['downloads', 'Downloads', 'M12 3v12M7 10l5 5 5-5M5 20h14'], ['snip', 'Screenshot', 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 12h6']];
  $('acts').innerHTML = ACTS.map(([a, l, d]) => `<button data-quick="${a}">${icon(d)}<span>${l}</span></button>`).join('');
  $('acts').onclick = e => { const b = e.target.closest('button'); if (b) bridge?.action(b.dataset.quick); };

  // ---- Calculator (own parser, no eval)
  function calc(src) {
    const s = src.replace(/\s/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/'); let i = 0;
    const eat = c => s[i] === c && ++i;
    const atom = () => {
      if (eat('-')) return -atom(); if (eat('+')) return atom();
      let v;
      if (eat('(')) { v = sum(); eat(')'); }
      else { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; v = +m[0]; }
      while (eat('%')) v /= 100;
      return v;
    };
    const prod = () => { let v = atom(); for (;;) { if (eat('*')) v *= atom(); else if (eat('/')) v /= atom(); else return v; } };
    const sum = () => {   // "80 - 10%" works like on a phone: subtract 10 % of 80
      let v = prod();
      for (;;) { const op = eat('+') ? 1 : eat('-') ? -1 : 0; if (!op) return v; const a = i; let w = prod(); if (/^[\d.]+%$/.test(s.slice(a, i))) w *= v; v += op * w; }
    };
    const v = sum(); if (i < s.length || !isFinite(v)) throw 0; return +v.toPrecision(12);
  }
  window.calc = calc;
  const show_ = () => { try { $('cout').textContent = $('cin').value ? '= ' + String(calc($('cin').value)).replace('.', DEC) : ''; } catch { $('cout').textContent = '…'; } };
  $('keys').innerHTML = ['C', '(', ')', '%', '⌫', '7', '8', '9', '÷', '√', '4', '5', '6', '×', 'x²', '1', '2', '3', '-', 'π', '0', ',', '=', '+', '1/x'].map(k => `<button data-c="${k}">${k}</button>`).join('');
  $('keys').onclick = e => {
    const k = e.target.dataset.c, inp = $('cin'); if (!k) return;
    const fn = f => { try { inp.value = String(+f(calc(inp.value)).toPrecision(12)).replace('.', DEC); } catch {} };
    if (k === 'C') inp.value = ''; else if (k === '⌫') inp.value = inp.value.slice(0, -1); else if (k === '=') fn(v => v);
    else if (k === '√') fn(Math.sqrt); else if (k === 'x²') fn(v => v * v); else if (k === '1/x') fn(v => 1 / v); else if (k === 'π') inp.value += '3,14159265';
    else inp.value += k;
    show_();
  };
  $('cin').oninput = show_;
  $('cin').onkeydown = e => { if (e.key === 'Enter') $('keys').querySelector('[data-c="="]').click(); };
  $('cout').onclick = () => { const t = $('cout').textContent.replace('= ', ''); if (t && t !== '…') { bridge?.copy(t); act('📋', 'Copied: ' + t); } };

  // ---- Tasks
  let todos = jget('todos', []);
  function drawTodos() {
    jset('todos', todos); next();
    if (!todos.length) return empty($('todolist'), 'All done 🎉');
    $('todolist').replaceChildren(...todos.map((t, i) => {
      const d = make('div', 'it' + (t.done ? ' done' : '')), txt = make('span', 't', t.text), x = make('button', 'x', '✕');
      const box_ = make('span', '', t.done ? '✅' : '⬜'); box_.style.cursor = 'pointer';
      box_.onclick = txt.onclick = () => { t.done = !t.done; drawTodos(); };
      x.onclick = () => { todos.splice(i, 1); drawTodos(); };
      d.append(box_, txt, x); return d;
    }));
  }
  $('todoin').onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) { todos.unshift({ text: e.target.value.trim(), done: false }); e.target.value = ''; drawTodos(); } };
  drawTodos();

  // ---- Reminders and alarm: "14:30" or minutes
  let rems = jget('reminders', []);
  const hm = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  function when(v) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
    if (m) { if (+m[1] > 23 || +m[2] > 59) return 0; const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); if (d <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); }
    const n = Number(v.trim().replace(',', '.')); return n > 0 && n <= 10080 ? Date.now() + n * 60000 : 0;
  }
  function drawRems() {
    jset('reminders', rems); next();
    if (!rems.length) return empty($('remlist'), 'No reminders');
    $('remlist').replaceChildren(...rems.map((r, i) => {
      const d = make('div', 'it'), x = make('button', 'x', '✕'); x.onclick = () => { rems.splice(i, 1); drawRems(); };
      d.append(make('span', '', '⏰'), make('span', 't', r.text), make('span', 'dim', hm(r.at) + (new Date(r.at).toDateString() !== new Date().toDateString() ? ' · ' + new Date(r.at).toLocaleDateString(LOCALE, { day: 'numeric', month: 'numeric' }) : '')), x); return d;
    }));
  }
  const addRem = () => {
    const at = when($('remwhen').value); if (!at) { $('remwhen').focus(); return act('⚠️', 'Time like 14:30 or 10 (minutes)', null, true); }
    rems.push({ text: $('remtext').value.trim() || 'Reminder', at }); rems.sort((a, b) => a.at - b.at); $('remtext').value = $('remwhen').value = ''; drawRems();
  };
  $('remadd').onclick = addRem; $('remtext').onkeydown = $('remwhen').onkeydown = e => { if (e.key === 'Enter') addRem(); };
  drawRems();

  // ---- Focus timer (25 min work, 5 min break)
  let pomo = null;   // { work: true, round: 1, at }
  const drawPomo = () => {
    $('pomotext').textContent = !pomo ? '25:00' : mmss(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    $('pomoinfo').textContent = !pomo ? '25 minutes of work, 5 minutes of break, alternating' : (pomo.work ? '🍅 Focus' : '☕ Break') + ' · Round ' + pomo.round;
    $('pomobtn').textContent = pomo ? 'Quit' : 'Start focus';
  };
  const phase = (work, round) => { end = Date.now() + (work ? 25 : 5) * 60000; sw = 0; fired = false; pomo = { work, round, at: end }; tick(); drawPomo(); };
  $('pomobtn').onclick = () => { if (pomo) { pomo = null; end = 0; tick(); drawPomo(); } else phase(true, 1); };

  // ---- Random
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  $('coin').onclick = () => $('rand').textContent = rnd(2) ? '🪙 Heads' : '🪙 Tails';
  $('dice').onclick = () => $('rand').textContent = '🎲 ' + (1 + rnd(6));
  $('pass').onclick = () => { const c = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!?#%+-'; bridge?.copy(Array.from({ length: 18 }, () => c[rnd(c.length)]).join('')); $('rand').textContent = '🔑 Copied'; };

  // ---- Shelf: drag files in, click to open, drag out again
  let files = jget('shelf', []);
  function drawShelf() {
    jset('shelf', files);
    if (!files.length) return empty($('shelflist'), 'Drag files here');
    $('shelflist').replaceChildren(...files.map((f, i) => {
      const d = make('div', 'it'), name = f.split(/[\\/]/).pop(), img = make('img'), t = make('span', 't', name), dir = make('button', 'x', '📂'), x = make('button', 'x', '✕');
      img.alt = ''; bridge?.fileIcon(f).then(s => s ? img.src = s : img.remove());
      d.draggable = true; d.title = f; d.ondragstart = e => { e.preventDefault(); bridge?.dragFile(f); };
      t.onclick = () => bridge?.openFile(f); dir.onclick = () => bridge?.revealFile(f); x.onclick = () => { files.splice(i, 1); drawShelf(); };
      d.append(img, t, dir, x); return d;
    }));
  }
  const addFiles = list => { const add = list.filter(f => f && !files.includes(f)); if (add.length) { files = [...add, ...files].slice(0, 30); drawShelf(); } };
  window.addFiles = addFiles;
  $('shelfadd').onclick = () => bridge?.pickFiles().then(addFiles);
  $('shelfclear').onclick = () => { files = []; drawShelf(); };
  drawShelf();
  const isFile = e => [...(e.dataTransfer?.types || [])].includes('Files');
  let leave;
  document.addEventListener('dragover', e => {
    if (!isFile(e)) return; e.preventDefault(); clearTimeout(leave); e.dataTransfer.dropEffect = 'copy';
    if (!document.body.classList.contains('dragfile')) { document.body.classList.add('dragfile'); bridge?.hover(true); open(true); show('shelf'); }
  });
  document.addEventListener('dragleave', () => { leave = setTimeout(() => document.body.classList.remove('dragfile'), 200); });
  document.addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('dragfile'); addFiles([...(e.dataTransfer?.files || [])].map(f => bridge?.pathFor(f))); });

  // ---- Live activities
  addEventListener('offline', () => act('📡', 'No internet', null, true));
  addEventListener('online', () => { act('📶', 'Back online'); weather(); });
  let lastClip = null;
  bridge?.on('clips', l => { if (lastClip !== null && l[0] && l[0] !== lastClip && cfg.copyToast !== false && !box.classList.contains('open')) act('📋', 'Copied'); lastClip = l[0] || ''; });
  let lastDev = null, micMuted = false;
  const setMic = m => {
    if (m === micMuted) return; micMuted = m;
    document.querySelector('#bCall .micon').classList.toggle('off', m);
    document.querySelector('[data-quick=micmute]').classList.toggle('lit', m);
    act(m ? '🔇' : '🎙️', m ? 'Microphone muted' : 'Microphone on', null, m);
  };
  bridge?.on('state', s => {
    if (typeof s.micMuted === 'boolean') setMic(s.micMuted);
    if (s.device) { if (lastDev !== null && s.device !== lastDev && cfg.devToast !== false) act(/head|kopf|hör|buds|airpod|headset/i.test(s.device) ? '🎧' : '🔊', s.device); lastDev = s.device; }
  });
  $('bCall').addEventListener('click', e => { if (e.target.closest('.micon')) { e.stopImmediatePropagation(); bridge?.action('micmute'); } }, true);
  const speed = b => b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', DEC) + ' MB/s' : Math.round(b / 1024) + ' KB/s';
  bridge?.on('net', n => { $('netd').textContent = '↓ ' + speed(n.down); $('netu').textContent = '↑ ' + speed(n.up); });

  // ---- Stay awake (main process keeps the display on)
  let awake = false;
  bridge?.on('awake', on => {
    document.querySelector('[data-quick=awake]').classList.toggle('lit', on);
    if (on !== awake) act('☕', on ? 'Screen stays on' : 'Screen can turn off again');
    awake = on;
  });

  // ---- Sleep timer: pause, lock or shut down after a while (not kept over restarts)
  let nap = null, napDo = 'pause';   // { at, closing }
  const drawNap = () => {
    $('slleft').textContent = nap ? mmss(Math.max(0, Math.ceil((nap.at - Date.now()) / 1000))) : '--:--';
    $('slinfo').textContent = !nap ? 'Pick a time' : nap.closing ? 'Shutting down …' : '';
    $('slstop').hidden = !nap; mark('#sldo button', b => b.dataset.v === napDo);
  };
  $('slmin').onclick = e => { const m = +e.target.dataset.v; if (!m) return; if (nap?.closing) bridge?.action('abort'); nap = { at: Date.now() + m * 60000 }; drawNap(); act('🌙', 'Sleep timer started'); };
  $('sldo').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { napDo = v; drawNap(); } };
  $('slstop').onclick = () => { if (nap?.closing) bridge?.action('abort'); nap = null; drawNap(); };
  const napTick = () => {
    if (!nap) return;
    if (Date.now() >= nap.at) {
      if (nap.closing) nap = null;
      else {
        if (napDo !== 'lock' && media?.playing) bridge?.media('play');
        if (napDo === 'lock') bridge?.action('lock');
        if (napDo === 'off') { bridge?.action('shutdown'); nap = { at: Date.now() + 60000, closing: true }; banner('Shutting down in 1 minute', 'Cancel it in Apps › Sleep timer', 'Sleep timer'); }
        else { nap = null; banner('Sleep timer finished', 'Good night', 'Sleep timer'); }
      }
    }
    drawNap();
  };
  drawNap();

  // ---- Converter: factors to one base unit; temperature is handled apart
  const UNITS = {
    Length: { mm: .001, cm: .01, m: 1, km: 1000, in: .0254, ft: .3048, mi: 1609.344 },
    Weight: { g: 1, kg: 1000, t: 1e6, oz: 28.349523125, lb: 453.59237 },
    Temperature: { '°C': 0, '°F': 0, K: 0 },
    Data: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
    Speed: { 'km/h': 1 / 3.6, 'm/s': 1, mph: .44704, kn: .514444 },
    Capacity: { ml: .001, l: 1, 'fl oz': .0295735, gal: 3.785411784 }
  };
  const DEFS = { Length: ['cm', 'in'], Weight: ['kg', 'lb'], Temperature: ['°C', '°F'], Data: ['GB', 'MB'], Speed: ['km/h', 'mph'], Capacity: ['l', 'gal'] };
  let cat = 'Length', [from, to] = DEFS[cat];
  const convert = (v, a, b, c) => {
    if (c !== 'Temperature') return v * UNITS[c][a] / UNITS[c][b];
    const k = a === '°C' ? v + 273.15 : a === '°F' ? (v - 32) * 5 / 9 + 273.15 : v;
    return b === '°C' ? k - 273.15 : b === '°F' ? (k - 273.15) * 9 / 5 + 32 : k;
  };
  window.convert = convert;
  const chips = (id, list, on) => $(id).replaceChildren(...list.map(k => { const b = make('button', k === on ? 'on' : '', k); b.dataset.v = k; return b; }));
  const drawConv = () => {
    chips('cvcat', Object.keys(UNITS), cat); chips('cvfrom', Object.keys(UNITS[cat]), from); chips('cvto', Object.keys(UNITS[cat]), to);
    let out = '…';
    try { out = $('cvin').value.trim() ? String(+convert(calc($('cvin').value), from, to, cat).toPrecision(7)).replace('.', DEC) : '…'; } catch {}
    $('cvout').textContent = out === '…' ? out : out + ' ' + to;
  };
  $('cvcat').onclick = e => { const k = e.target.dataset.v; if (k) { cat = k; [from, to] = DEFS[k]; drawConv(); } };
  $('cvfrom').onclick = e => { if (e.target.dataset.v) { from = e.target.dataset.v; drawConv(); } };
  $('cvto').onclick = e => { if (e.target.dataset.v) { to = e.target.dataset.v; drawConv(); } };
  $('cvswap').onclick = () => { [from, to] = [to, from]; drawConv(); };
  $('cvin').oninput = drawConv;
  $('cvout').onclick = () => { const t = $('cvout').textContent; if (t !== '…') { bridge?.copy(t); act('📋', 'Copied'); } };
  drawConv();

  // ---- QR code
  let clipTop = '';
  bridge?.on('clips', l => clipTop = l[0] || '');
  const drawQr = () => {
    const text = $('qrin').value, cv = $('qrc'), x = cv.getContext('2d');
    cv.hidden = true; $('qrmsg').textContent = 'The code appears here';
    if (!text) return;
    try {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
      const q = qrcode(0, 'M'); q.addData(text); q.make();
      const n = q.getModuleCount(), px = Math.max(1, Math.floor(360 / (n + 4)));
      cv.width = cv.height = px * (n + 4); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + 2) * px, (r + 2) * px, px, px);
      cv.hidden = false; $('qrmsg').textContent = '';
    } catch { $('qrmsg').textContent = 'Text is too long'; }
  };
  $('qrin').oninput = drawQr;
  $('qrclip').onclick = () => { if (!clipTop) return act('📋', 'Clipboard is empty', null, true); $('qrin').value = clipTop; drawQr(); };
  drawQr();

  // ---- Snippets
  let snips = jget('snips', []);
  function drawSnips() {
    jset('snips', snips);
    if (!snips.length) return empty($('snlist'), 'Save texts you type often');
    $('snlist').replaceChildren(...snips.map((t, i) => {
      const d = make('div', 'it'), txt = make('span', 't', t), x = make('button', 'x', '✕');
      txt.onclick = () => { bridge?.copy(t); act('📋', 'Copied'); };
      x.onclick = () => { snips.splice(i, 1); drawSnips(); };
      d.append(make('span', '', '📋'), txt, x); return d;
    }));
  }
  const addSnip = t => { if (t.trim()) { snips = [t, ...snips.filter(s => s !== t)].slice(0, 30); drawSnips(); } };
  $('snin').onkeydown = e => { if (e.key === 'Enter') { addSnip(e.target.value); e.target.value = ''; } };
  $('snclip').onclick = () => clipTop ? addSnip(clipTop) : act('📋', 'Clipboard is empty', null, true);
  drawSnips();

  // ---- Music history: the last songs that played
  let songs = jget('songs', []);
  function drawSongs() {
    jset('songs', songs); $('histclear').hidden = !songs.length;
    if (!songs.length) return empty($('histlist'), 'Songs you play show up here');
    $('histlist').replaceChildren(...songs.map(v => {
      const d = make('div', 'it'), name = [v.a, v.t].filter(Boolean).join(' – ');
      d.append(make('span', 'dim', hm(v.at)), make('span', 't', name));
      d.onclick = () => { bridge?.copy(name); act('📋', 'Copied'); }; return d;
    }));
  }
  bridge?.on('state', s => {
    const m = s.media;
    if (!m?.playing || !m.title || (songs[0]?.t === m.title && songs[0]?.a === m.artist)) return;
    songs = [{ t: m.title, a: m.artist || '', at: Date.now() }, ...songs].slice(0, 40); drawSongs();
  });
  $('histclear').onclick = () => { songs = []; drawSongs(); };
  drawSongs();

  // ---- Breathing: in, hold, out, hold (4 s each), four rounds
  const PHASES = [['Breathe in', 1], ['Hold', 1], ['Breathe out', .5], ['Hold', .5]];
  let breathT = null;
  const stopBreath = done => {
    clearTimeout(breathT); breathT = null; $('brc').style.transform = 'scale(.5)';
    $('brt').textContent = done ? 'Well done' : '4 · 4 · 4 · 4'; $('brbtn').textContent = 'Start';
  };
  const breathe = i => {
    if (i >= PHASES.length * 4) return stopBreath(true);
    const [name, scale] = PHASES[i % PHASES.length];
    $('brt').textContent = name; $('brc').style.transform = `scale(${scale})`;
    breathT = setTimeout(breathe, 4000, i + 1);
  };
  $('brbtn').onclick = () => { if (breathT) return stopBreath(); $('brbtn').textContent = 'Quit'; breathe(0); };
  stopBreath();

  // ---- every half second: fire what is due
  let lastHour = new Date().getHours();
  setInterval(() => {
    const now = Date.now();
    while (rems.length && rems[0].at <= now) { const r = rems.shift(); drawRems(); banner(r.text, 'Reminder · ' + hm(r.at), 'Reminder'); if (cfg.beep) bridge?.beep(); }
    if (pomo) {
      if (end !== pomo.at) pomo = null;   // timer was started or stopped some other way
      else if (now >= end) { const p = pomo; banner(p.work ? 'Break!' : 'Back to work', p.work ? 'Breathe for 5 minutes' : '25 minutes of focus', 'Focus'); if (cfg.beep) bridge?.beep(); phase(!p.work, p.work ? p.round : p.round + 1); }
      drawPomo();
    }
    napTick();
    const h = new Date().getHours(); if (h !== lastHour) { lastHour = h; if (cfg.design === 'auto') applyCfg(); }
  }, 500);
  drawPomo();
})();
