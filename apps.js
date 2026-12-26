// Neue Apps in der Insel, Formen, Ruhezustand und Effekte. Laeuft nach extras.js.
(() => {
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const empty = (el, text) => el.replaceChildren(make('span', 'dim', text));
  const jget = (k, d) => { try { return JSON.parse(store.get(k, '')) ?? d; } catch { return d; } };
  const jset = (k, v) => store.set(k, JSON.stringify(v));
  const banner = (title, body, app) => onNotif({ appId: '', app, title, body, own: true });
  let app_ = 'home';
  const visible = () => box.classList.contains('open') && $('tools').classList.contains('on');

  // ---- Favoriten: Programme, Dateien und Webseiten
  let favs = jget('favs', []);
  function drawFavs() {
    jset('favs', favs);
    if (!favs.length) return empty($('favgrid'), 'Noch leer');
    $('favgrid').replaceChildren(...favs.map((f, i) => {
      const d = make('div', 'fv'), ic = make('i', '', f.url ? '🌐' : ''), x = make('button', 'x', '✕');
      if (!f.url) bridge?.fileIcon(f.path).then(s => { if (s) ic.style.backgroundImage = `url("${s}")`; });
      d.title = f.url || f.path; d.onclick = () => f.url ? bridge?.openUrl(f.url) : bridge?.openFile(f.path);
      x.onclick = e => { e.stopPropagation(); favs.splice(i, 1); drawFavs(); };
      d.append(ic, make('span', '', f.name), x); return d;
    }));
  }
  $('favadd').onclick = () => bridge?.pickFiles().then(l => { for (const p of l) if (!favs.some(f => f.path === p)) favs.push({ path: p, name: p.split(/[\\/]/).pop().replace(/\.(exe|lnk|url)$/i, '') }); favs = favs.slice(0, 20); drawFavs(); });
  $('favurl').onkeydown = e => {
    if (e.key !== 'Enter' || !e.target.value.trim()) return;
    const url = /^https?:\/\//i.test(e.target.value.trim()) ? e.target.value.trim() : 'https://' + e.target.value.trim();
    try { favs.push({ url, name: new URL(url).hostname.replace(/^www\./, '') }); favs = favs.slice(0, 20); e.target.value = ''; drawFavs(); } catch {}
  };
  drawFavs();

  // ---- Lautstaerke-Mixer je Programm
  let mixOn = false, mixHold = 0;
  bridge?.on('mixer', list => {
    if (Date.now() < mixHold) return;
    if (!list.length) return empty($('mixlist'), 'Gerade spielt kein Programm Ton');
    $('mixlist').replaceChildren(...list.map(a => {
      const d = make('div', 'mx'), ic = make('i', '', a.icon ? '' : '🔈'), sl = make('input'), v = make('span', 'dim', a.vol + '%'), m = make('button', '', a.mute ? '🔇' : '🔊');
      if (a.icon) ic.style.backgroundImage = `url("${a.icon}")`;
      sl.type = 'range'; sl.max = 100; sl.value = a.vol; v.style.width = '38px'; paint(sl);
      sl.oninput = () => { mixHold = Date.now() + 1500; v.textContent = sl.value + '%'; paint(sl); bridge?.appVol({ pids: a.pids, v: +sl.value }); };
      m.onclick = () => { a.mute = !a.mute; m.textContent = a.mute ? '🔇' : '🔊'; mixHold = Date.now() + 1500; bridge?.appMute({ pids: a.pids, on: a.mute }); };
      d.append(ic, make('span', 'n', a.name), sl, v, m); return d;
    }));
  });

  // ---- Bildschirmzeit
  const dur = s => !s ? '0 Min' : s >= 3600 ? Math.floor(s / 3600) + ' Std ' + Math.floor(s % 3600 / 60) + ' Min' : Math.max(1, Math.round(s / 60)) + ' Min';
  async function drawTime() {
    const t = await bridge?.screentime(); if (!t) return;
    const list = Object.entries(t.today).sort((a, b) => b[1] - a[1]);
    $('tsum').textContent = list.length ? 'Heute: ' + dur(list.reduce((s, x) => s + x[1], 0)) : 'Heute: noch nichts gezählt';
    $('tweek').textContent = 'Letzte 7 Tage: ' + dur(t.week);
    $('tlist').replaceChildren(...list.slice(0, 12).map(([n, s]) => {
      const d = make('div', 'it'), bar = make('i'); bar.style.width = (s / list[0][1] * 100) + '%';
      d.append(bar, make('span', 't', n), make('span', 'dim', dur(s))); return d;
    }));
  }

  // ---- Weltuhr, Countdown, Feuerwerk
  const CITIES = [['New York', 'America/New_York'], ['London', 'Europe/London'], ['Istanbul', 'Europe/Istanbul'], ['Dubai', 'Asia/Dubai'], ['Tokio', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney']];
  let cd = jget('countdown', null), goal = null;   // goal: das Ziel vom letzten Durchlauf, damit Neujahr nicht weiterspringt
  const newYear = () => new Date(new Date().getFullYear() + 1, 0, 1).getTime();
  const target = () => cd && cd.at > Date.now() - 60000 ? cd : { name: 'Neujahr', at: newYear() };
  const left = () => Math.ceil((target().at - Date.now()) / 1000);
  function drawWorld() {
    $('cities').replaceChildren(...CITIES.map(([n, tz]) => { const d = make('div'); d.append(make('b', '', new Date().toLocaleTimeString('de-DE', { timeZone: tz, hour: '2-digit', minute: '2-digit' })), make('span', 'dim', n)); return d; }));
    const s = Math.max(0, left()), days = Math.floor(s / 86400), p = n => String(Math.floor(n)).padStart(2, '0');
    $('cdname').textContent = 'Countdown bis ' + target().name;
    $('cdleft').textContent = (days ? days + ' Tage ' : '') + p(s % 86400 / 3600) + ':' + p(s % 3600 / 60) + ':' + p(s % 60);
  }
  $('cdset').onclick = () => {
    const v = $('cddate').value; if (!v) { cd = null; jset('countdown', cd); return drawWorld(); }
    cd = { name: $('cdtitle').value.trim() || 'Termin', at: new Date(v + 'T00:00').getTime() }; goal = null; jset('countdown', cd); drawWorld();
  };
  function fireworks(seconds = 10) {
    document.getElementById('fx')?.remove();
    const c = make('canvas'); c.id = 'fx'; c.width = innerWidth; c.height = innerHeight; document.body.append(c);
    const x = c.getContext('2d'), until = Date.now() + seconds * 1000; let parts = [], n = 0;
    const timer = setInterval(() => {
      if (Date.now() < until && n++ % 12 === 0) {
        const cx = 60 + Math.random() * (c.width - 120), cy = 60 + Math.random() * 220, hue = Math.random() * 360;
        for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, v = 1.5 + Math.random() * 3; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 34, hue }); }
      }
      x.clearRect(0, 0, c.width, c.height);
      parts = parts.filter(p => p.life-- > 0);
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .07; p.vx *= .97; x.fillStyle = `hsl(${p.hue} 100% 65% / ${p.life / 34})`; x.fillRect(p.x, p.y, 3, 3); }
      if (Date.now() > until && !parts.length) { clearInterval(timer); c.remove(); }
    }, 33);
  }
  $('cdfx').onclick = () => fireworks(6);

  // ---- Gesundheits-Erinnerungen
  const HEALTH = [['water', '💧 Trinken', 60, 'Trink ein Glas Wasser'], ['eyes', '👀 Augen', 20, 'Schau 20 Sekunden in die Ferne'], ['move', '🧍 Bewegen', 45, 'Steh kurz auf und streck dich']];
  const health = jget('health', {});
  const drawHealth = () => { jset('health', health); $('health').replaceChildren(...HEALTH.map(([k, l, min]) => { const b = make('button', health[k] ? 'on' : '', `${l} · ${min} Min`); b.onclick = () => { health[k] = health[k] ? 0 : Date.now() + min * 60000; drawHealth(); }; return b; })); };
  drawHealth();

  // ---- Pipette
  let colors = jget('colors', []);
  const drawColors = () => { jset('colors', colors); if (!colors.length) return empty($('collist'), 'Noch keine Farbe aufgenommen'); $('collist').replaceChildren(...colors.map(c => { const d = make('div', 'it'), s = make('i', 'sw_'); s.style.background = c; const t = make('span', 't', c.toUpperCase()); t.onclick = () => { bridge?.copy(c); act('📋', 'Kopiert: ' + c); }; d.append(s, t); return d; })); };
  drawColors();
  $('pickbtn').onclick = () => {
    let n = 3; const b = $('pickbtn'); b.disabled = true;
    const step = () => {
      if (n) { b.textContent = `Maus auf die Farbe halten … ${n}`; act('🎨', 'Farbe in ' + n--); return setTimeout(step, 1000); }
      bridge?.pick().then(c => { b.disabled = false; b.textContent = '🎨 Farbe aufnehmen'; if (!c) return act('⚠️', 'Aufnahme nicht möglich', null, true); colors = [c, ...colors.filter(x => x !== c)].slice(0, 8); drawColors(); bridge?.copy(c); act('🎨', c.toUpperCase() + ' kopiert'); });
    };
    step();
  };

  // ---- Spiele
  const game = name => { mark('.game', g => g.id === 'g_' + name); mark('#gamenav button', b => b.dataset.g === name); if (name !== 'snake') stopSnake(); };
  $('gamenav').onclick = e => e.target.dataset.g && game(e.target.dataset.g);
  // Snake
  const cv = $('snake'), cx = cv.getContext('2d'), S = 16, CW = cv.width / S, CH = cv.height / S;
  let snake, dir, food, snakeTimer = null, best = +store.get('snakebest', '0');
  const newFood = () => { do food = [Math.floor(Math.random() * CW), Math.floor(Math.random() * CH)]; while (snake.some(s => s[0] === food[0] && s[1] === food[1])); };
  function drawSnake() {
    cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = '#ff453a'; cx.fillRect(food[0] * S + 2, food[1] * S + 2, S - 4, S - 4);
    snake.forEach((s, i) => { cx.fillStyle = i ? '#30d158' : '#7cf29a'; cx.fillRect(s[0] * S + 1, s[1] * S + 1, S - 2, S - 2); });
    $('score').textContent = `Punkte ${snake.length - 3} · Rekord ${best}`;
  }
  const resetSnake = () => { snake = [[5, 5], [4, 5], [3, 5]]; dir = [1, 0]; newFood(); drawSnake(); };
  function stopSnake() { clearInterval(snakeTimer); snakeTimer = null; $('snakebtn').textContent = 'Start'; }
  function stepSnake() {
    if (!visible() || app_ !== 'game') return stopSnake();
    const [dx, dy] = dir, head = [snake[0][0] + dx, snake[0][1] + dy]; snake.moved = true;
    if (head[0] < 0 || head[1] < 0 || head[0] >= CW || head[1] >= CH || snake.some(s => s[0] === head[0] && s[1] === head[1])) { stopSnake(); act('🐍', 'Vorbei: ' + (snake.length - 3) + ' Punkte'); return resetSnake(); }
    snake.unshift(head);
    if (head[0] === food[0] && head[1] === food[1]) { best = Math.max(best, snake.length - 3); store.set('snakebest', String(best)); newFood(); } else snake.pop();
    drawSnake();
  }
  $('snakebtn').onclick = () => { if (snakeTimer) return stopSnake(); snakeTimer = setInterval(stepSnake, 130); $('snakebtn').textContent = 'Pause'; $('snakebtn').blur(); };
  document.addEventListener('keydown', e => {
    if (!snakeTimer) return;
    const d = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }[e.key];
    if (!d) return; e.preventDefault();
    if (snake.moved && (d[0] !== -dir[0] || d[1] !== -dir[1])) { dir = d; snake.moved = false; }
  });
  resetSnake(); snake.moved = true;
  // Tic-Tac-Toe gegen den Computer
  let b = Array(9).fill('');
  const WIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = () => WIN.map(([x, y, z]) => b[x] && b[x] === b[y] && b[y] === b[z] ? b[x] : '').find(Boolean) || (b.every(Boolean) ? '=' : '');
  const drawTtt = () => { [...$('ttt').children].forEach((el, i) => el.textContent = b[i]); const w = winner(); $('tttinfo').textContent = w === 'X' ? 'Du gewinnst! 🎉' : w === 'O' ? 'Computer gewinnt' : w === '=' ? 'Unentschieden' : 'Du bist X'; };
  $('ttt').innerHTML = '<button></button>'.repeat(9);
  $('ttt').onclick = e => {
    const i = [...$('ttt').children].indexOf(e.target); if (i < 0) return;
    if (winner()) { b = Array(9).fill(''); return drawTtt(); }
    if (b[i]) return; b[i] = 'X';
    if (!winner()) {
      const free = b.map((v, j) => v ? -1 : j).filter(j => j >= 0), finds = m => free.find(j => { b[j] = m; const w = winner() === m; b[j] = ''; return w; });
      const move = finds('O') ?? finds('X') ?? (Math.random() < .8 && !b[4] ? 4 : free[Math.floor(Math.random() * free.length)]);
      b[move] = 'O';
    }
    drawTtt();
  };
  drawTtt();
  // Reaktionstest
  let rState = 'idle', rTimer, rStart;
  $('react').onclick = () => {
    const el = $('react');
    if (rState === 'idle') { rState = 'wait'; el.className = 'wait'; el.textContent = 'Warte auf Grün …'; rTimer = setTimeout(() => { rState = 'go'; el.className = 'go'; el.textContent = 'KLICK!'; rStart = performance.now(); }, 1000 + Math.random() * 3000); return; }
    clearTimeout(rTimer); el.textContent = rState === 'go' ? `${Math.round(performance.now() - rStart)} ms · nochmal` : 'Zu früh! · nochmal'; el.className = ''; rState = 'idle';
  };
  game('snake');

  document.addEventListener('app', e => { app_ = e.detail; if (app_ === 'time') drawTime(); if (app_ === 'world') drawWorld(); });

  // ---- Ruhezustand (Inhalt der kleinen Kapsel) und Leiste
  let sys = null, sysAt = 0;
  bridge?.on('sys', s => { sys = s; sysAt = Date.now(); });
  window.afterTick = () => {
    const now = new Date(), date = now.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
    $('bdate').textContent = date;
    $('bstats').textContent = sys ? `CPU ${sys.cpu}% · RAM ${sys.ram}%` : '';
    if (cfg.shape === 'bar') return;
    const t = $('time'), w = $('wx'), clock = t.textContent;
    if (cfg.idle === 'date') { t.textContent = date; w.textContent = clock; }
    else if (cfg.idle === 'stats' && sys && Date.now() - sysAt < 5000) { t.textContent = 'CPU ' + sys.cpu + '%'; w.textContent = 'RAM ' + sys.ram + '%'; }
    else if (cfg.idle === 'next') { const r = jget('reminders', [])[0]; if (r) { t.textContent = '⏰ ' + new Date(r.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); w.textContent = r.text.slice(0, 12); } }
    else if (cfg.idle === 'countdown') { const s = Math.max(0, left()); t.textContent = '🎉 ' + (s > 86400 ? Math.ceil(s / 86400) + ' Tage' : s > 3600 ? Math.ceil(s / 3600) + ' Std' : mmss(s)); w.textContent = target().name.slice(0, 10); }
  };

  // ---- Effekte und Gesten
  bridge?.on('fx', name => { if (name !== 'unlock') return; document.body.classList.add('unlock'); act('🔓', 'Entsperrt'); setTimeout(() => document.body.classList.remove('unlock'), 1000); });
  $('ios').addEventListener('contextmenu', toggleDnd); $('small').addEventListener('contextmenu', toggleDnd);
  function toggleDnd(e) { e.preventDefault(); if (cfg.gestures === false) return; const on = !cfg.dnd; bridge?.setCfg({ dnd: on }); act(on ? '🌙' : '🔔', on ? 'Ruhemodus an' : 'Ruhemodus aus'); }

  setInterval(() => {
    const now = Date.now(), m = visible() && app_ === 'mix';
    if (m !== mixOn) { mixOn = m; bridge?.mixer(m); if (m) empty($('mixlist'), 'Suche Programme …'); }
    if (visible() && app_ === 'world') drawWorld();
    for (const [k, l, min, text] of HEALTH) if (health[k] && now >= health[k]) { health[k] = now + min * 60000; drawHealth(); banner(l, text, 'Gesundheit'); if (cfg.beep) bridge?.beep(); }
    if (goal && goal.at <= now) {
      fireworks(12); banner('🎉 ' + (goal.name === 'Neujahr' ? 'Frohes neues Jahr!' : goal.name), 'Der Countdown ist abgelaufen', 'Countdown');
      if (cd && cd.at <= now) { cd = null; jset('countdown', cd); }
    }
    goal = target();
  }, 500);
})();
