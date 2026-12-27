// Zusatzfunktionen: Werkzeuge, Ablage, Live-Aktivitaeten. Laeuft nach dem Hauptskript und nutzt dessen $, store, act, open, show, tick.
(() => {
  const jget = (k, d) => { try { return JSON.parse(store.get(k, '')) ?? d; } catch { return d; } };
  const jset = (k, v) => store.set(k, JSON.stringify(v));
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const empty = (el, text) => el.replaceChildren(make('span', 'dim', text));
  const banner = (title, body, app = 'Insel') => onNotif({ appId: '', app, title, body, own: true });

  // ---- Unterseiten
  // App-Übersicht wie der iPhone-Startbildschirm: [Kennung, Name, Farben, Symbol, eigene Ansicht?]
  const APPS = [
    ['calendar', 'Kalender', '#ffffff,#e9e9ee', '', true],
    ['notes', 'Notizen', '#ffd84d,#f0a500', 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', true],
    ['todo', 'Aufgaben', '#3ddc68,#1c9a3e', 'M4 7l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7'],
    ['rem', 'Erinnern', '#ff8a7a,#e03a2f', 'M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 9v4l3 2M3 7l4-4M21 7l-4-4'],
    ['calc', 'Rechner', '#8e8e93,#48484c', 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01'],
    ['clip', 'Zwischenablage', '#ffb13d,#d97a00', 'M8 5H6v15h12V5h-2M9 3h6v4H9zM9 12h6M9 16h4', true],
    ['shelf', 'Ablage', '#55d3ff,#1783bd', 'M3 6h6l2 2h10v11H3z', true],
    ['focus', 'Fokus', '#7d7aff,#3f3cbf', 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l7-7'],
    ['mix', 'Mixer', '#3ab0ff,#0a5fd0', 'M6 3v8M6 17v4M12 3v2M12 11v10M18 3v10M18 19v2M4 14h4M10 8h4M16 16h4'],
    ['fav', 'Favoriten', '#ffd23f,#ff8a00', 'M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z'],
    ['act', 'Aktionen', '#ff9f0a,#ff375f', 'M13 3L5 13h6l-1 8 8-10h-6z'],
    ['pick', 'Pipette', '#ff8fbd,#d6336c', 'M14 6l4 4M16 4a2.8 2.8 0 0 1 4 4l-3 3-4-4zM14 9l-9 9v2h2l9-9'],
    ['world', 'Weltuhr', '#3a7bb8,#10263f', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
    ['time', 'Bildschirmzeit', '#c877ff,#6e2a9c', 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9'],
    ['system', 'System', '#48484a,#1c1c1e', 'M3 12h4l3-7 4 14 3-7h4', true],
    ['game', 'Spiele', '#5ad8ff,#0a84ff', 'M7 8h10a5 5 0 0 1 5 5c0 3-1 5-3 5l-3-3H8l-3 3c-2 0-3-2-3-5a5 5 0 0 1 5-5zM8 11v4M6 13h4M16 12h.01M18 14h.01'],
    ['rnd', 'Zufall', '#a5a5ab,#5c5c62', 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01']];
  $('appgrid').innerHTML = APPS.map(([k, l, c, d, view]) => `<button data-${view ? 'tab' : 'app'}="${k}"><i ${d ? '' : 'class="cal" '}style="background:linear-gradient(160deg,${c})">${d ? icon(d) : '<small></small><b></b>'}</i><span>${l}</span></button>`).join('');
  const today = () => { const n = new Date(), i = $('appgrid').querySelector('.cal'); i.firstChild.textContent = n.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '').toUpperCase(); i.lastChild.textContent = n.getDate(); };
  const sub = name => {
    const a = APPS.find(x => x[0] === name);
    mark('.pane', p => p.id === 'p_' + name); $('tools').classList.toggle('in', !!a); $('tools').dataset.app = a ? a[1] : ''; header(); today();
    document.dispatchEvent(new CustomEvent('app', { detail: name }));
  };
  today();
  $('appgrid').onclick = e => { const b = e.target.closest('[data-app]'); if (b) sub(b.dataset.app); };
  document.querySelector('nav [data-tab=tools]').addEventListener('click', () => sub('home'));

  // ---- Startseite: "Als Naechstes" (Erinnerungen und offene Aufgaben)
  const go = name => { show('tools'); sub(name); };
  const drawNext = () => {
    const items = rems.slice(0, 2).map(r => ['rem', r.text, hm(r.at)]);
    for (const t of todos.filter(t => !t.done).slice(0, 3 - items.length)) items.push(['todo', t.text, '']);
    if (!items.length) items.push(['rem', 'Erinnerung anlegen', '+'], ['todo', 'Aufgabe anlegen', '+']);
    $('wnext').replaceChildren(...items.map(([app, text, time]) => { const b = make('button'); b.dataset.go = app; b.append(make('i', app), make('span', '', text), make('b', '', time)); return b; }));
  };
  const next = () => queueMicrotask(drawNext);   // erst wenn Aufgaben und Erinnerungen geladen sind
  $('wnext').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };

  // ---- Schnellaktionen
  const ACTS = [['micmute', 'Mikro stumm', 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M4 4l16 16'],
    ['mute', 'Ton stumm', 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'], ['desktop', 'Desktop', 'M4 5h16v11H4zM9 20h6M12 16v4'],
    ['taskview', 'Fensterübersicht', 'M3 5h7v6H3zM14 5h7v6h-7zM8 14h8v5H8z'], ['emoji', 'Emoji', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14c2 3 6 3 8 0M9 9h.01M15 9h.01'],
    ['screenoff', 'Bildschirm aus', 'M12 3v9M7 6a8 8 0 1 0 10 0'], ['downloads', 'Downloads', 'M12 3v12M7 10l5 5 5-5M5 20h14'], ['snip', 'Screenshot', 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 12h6']];
  $('acts').innerHTML = ACTS.map(([a, l, d]) => `<button data-quick="${a}">${icon(d)}<span>${l}</span></button>`).join('');
  $('acts').onclick = e => { const b = e.target.closest('button'); if (b) bridge?.action(b.dataset.quick); };

  // ---- Rechner (eigener Parser, kein eval)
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
    const sum = () => {   // "80 - 10%" heisst wie am Handy: 10 % von 80 abziehen
      let v = prod();
      for (;;) { const op = eat('+') ? 1 : eat('-') ? -1 : 0; if (!op) return v; const a = i; let w = prod(); if (/^[\d.]+%$/.test(s.slice(a, i))) w *= v; v += op * w; }
    };
    const v = sum(); if (i < s.length || !isFinite(v)) throw 0; return +v.toPrecision(12);
  }
  window.calc = calc;
  const show_ = () => { try { $('cout').textContent = $('cin').value ? '= ' + String(calc($('cin').value)).replace('.', ',') : ''; } catch { $('cout').textContent = '…'; } };
  $('keys').innerHTML = ['C', '(', ')', '%', '⌫', '7', '8', '9', '÷', '√', '4', '5', '6', '×', 'x²', '1', '2', '3', '-', 'π', '0', ',', '=', '+', '1/x'].map(k => `<button data-c="${k}">${k}</button>`).join('');
  $('keys').onclick = e => {
    const k = e.target.dataset.c, inp = $('cin'); if (!k) return;
    const fn = f => { try { inp.value = String(+f(calc(inp.value)).toPrecision(12)).replace('.', ','); } catch {} };
    if (k === 'C') inp.value = ''; else if (k === '⌫') inp.value = inp.value.slice(0, -1); else if (k === '=') fn(v => v);
    else if (k === '√') fn(Math.sqrt); else if (k === 'x²') fn(v => v * v); else if (k === '1/x') fn(v => 1 / v); else if (k === 'π') inp.value += '3,14159265';
    else inp.value += k;
    show_();
  };
  $('cin').oninput = show_;
  $('cin').onkeydown = e => { if (e.key === 'Enter') $('keys').querySelector('[data-c="="]').click(); };
  $('cout').onclick = () => { const t = $('cout').textContent.replace('= ', ''); if (t && t !== '…') { bridge?.copy(t); act('📋', 'Kopiert: ' + t); } };

  // ---- Aufgaben
  let todos = jget('todos', []);
  function drawTodos() {
    jset('todos', todos); next();
    if (!todos.length) return empty($('todolist'), 'Alles erledigt 🎉');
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

  // ---- Erinnerungen und Wecker: "14:30" oder Minuten
  let rems = jget('reminders', []);
  const hm = t => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  function when(v) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
    if (m) { if (+m[1] > 23 || +m[2] > 59) return 0; const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); if (d <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); }
    const n = Number(v.trim().replace(',', '.')); return n > 0 && n <= 10080 ? Date.now() + n * 60000 : 0;
  }
  function drawRems() {
    jset('reminders', rems); next();
    if (!rems.length) return empty($('remlist'), 'Keine Erinnerungen');
    $('remlist').replaceChildren(...rems.map((r, i) => {
      const d = make('div', 'it'), x = make('button', 'x', '✕'); x.onclick = () => { rems.splice(i, 1); drawRems(); };
      d.append(make('span', '', '⏰'), make('span', 't', r.text), make('span', 'dim', hm(r.at) + (new Date(r.at).toDateString() !== new Date().toDateString() ? ' · ' + new Date(r.at).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' }) : '')), x); return d;
    }));
  }
  const addRem = () => {
    const at = when($('remwhen').value); if (!at) { $('remwhen').focus(); return act('⚠️', 'Zeit wie 14:30 oder 10 (Minuten)', null, true); }
    rems.push({ text: $('remtext').value.trim() || 'Erinnerung', at }); rems.sort((a, b) => a.at - b.at); $('remtext').value = $('remwhen').value = ''; drawRems();
  };
  $('remadd').onclick = addRem; $('remtext').onkeydown = $('remwhen').onkeydown = e => { if (e.key === 'Enter') addRem(); };
  drawRems();

  // ---- Fokus-Timer (25 Min. Arbeit, 5 Min. Pause)
  let pomo = null;   // { work: true, round: 1, at }
  const drawPomo = () => {
    $('pomotext').textContent = !pomo ? '25:00' : mmss(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    $('pomoinfo').textContent = !pomo ? '25 Minuten arbeiten, 5 Minuten Pause, im Wechsel' : (pomo.work ? '🍅 Konzentration' : '☕ Pause') + ' · Runde ' + pomo.round;
    $('pomobtn').textContent = pomo ? 'Beenden' : 'Fokus starten';
  };
  const phase = (work, round) => { end = Date.now() + (work ? 25 : 5) * 60000; sw = 0; fired = false; pomo = { work, round, at: end }; tick(); drawPomo(); };
  $('pomobtn').onclick = () => { if (pomo) { pomo = null; end = 0; tick(); drawPomo(); } else phase(true, 1); };

  // ---- Zufall
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  $('coin').onclick = () => $('rand').textContent = rnd(2) ? '🪙 Kopf' : '🪙 Zahl';
  $('dice').onclick = () => $('rand').textContent = '🎲 ' + (1 + rnd(6));
  $('pass').onclick = () => { const c = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!?#%+-'; bridge?.copy(Array.from({ length: 18 }, () => c[rnd(c.length)]).join('')); $('rand').textContent = '🔑 Kopiert'; };

  // ---- Ablage: Dateien hineinziehen, anklicken zum Oeffnen, wieder herausziehen
  let files = jget('shelf', []);
  function drawShelf() {
    jset('shelf', files);
    if (!files.length) return empty($('shelflist'), 'Dateien hier hineinziehen');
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

  // ---- Live-Aktivitaeten
  addEventListener('offline', () => act('📡', 'Kein Internet', null, true));
  addEventListener('online', () => { act('📶', 'Wieder online'); weather(); });
  let lastClip = null;
  bridge?.on('clips', l => { if (lastClip !== null && l[0] && l[0] !== lastClip && cfg.copyToast !== false && !box.classList.contains('open')) act('📋', 'Kopiert'); lastClip = l[0] || ''; });
  let lastDev = null, micMuted = false;
  const setMic = m => {
    if (m === micMuted) return; micMuted = m;
    document.querySelector('#bCall .micon').classList.toggle('off', m);
    document.querySelector('[data-quick=micmute]').classList.toggle('lit', m);
    act(m ? '🔇' : '🎙️', m ? 'Mikrofon stumm' : 'Mikrofon an', null, m);
  };
  bridge?.on('state', s => {
    if (typeof s.micMuted === 'boolean') setMic(s.micMuted);
    if (s.device) { if (lastDev !== null && s.device !== lastDev && cfg.devToast !== false) act(/head|kopf|hör|buds|airpod|headset/i.test(s.device) ? '🎧' : '🔊', s.device); lastDev = s.device; }
  });
  $('bCall').addEventListener('click', e => { if (e.target.closest('.micon')) { e.stopImmediatePropagation(); bridge?.action('micmute'); } }, true);
  const speed = b => b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB/s' : Math.round(b / 1024) + ' KB/s';
  bridge?.on('net', n => { $('netd').textContent = '↓ ' + speed(n.down); $('netu').textContent = '↑ ' + speed(n.up); });

  // ---- jede halbe Sekunde: Faelliges ausloesen
  let lastHour = new Date().getHours();
  setInterval(() => {
    const now = Date.now();
    while (rems.length && rems[0].at <= now) { const r = rems.shift(); drawRems(); banner(r.text, 'Erinnerung · ' + hm(r.at), 'Erinnerung'); if (cfg.beep) bridge?.beep(); }
    if (pomo) {
      if (end !== pomo.at) pomo = null;   // Timer wurde anders gestartet oder gestoppt
      else if (now >= end) { const p = pomo; banner(p.work ? 'Pause!' : 'Weiter gehts', p.work ? '5 Minuten durchatmen' : '25 Minuten Konzentration', 'Fokus'); if (cfg.beep) bridge?.beep(); phase(!p.work, p.work ? p.round : p.round + 1); }
      drawPomo();
    }
    const h = new Date().getHours(); if (h !== lastHour) { lastHour = h; if (cfg.design === 'auto') applyCfg(); }
  }, 500);
  drawPomo();
})();
