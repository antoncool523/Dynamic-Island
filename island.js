// Like on iPhone: live cards (music, timer, call) and popups right inside the island. Runs last.
(() => {
  const spk = 'M4 9h4l5-4v14l-5-4H4z', mic = 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4';
  const bell = 'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21a2 2 0 0 0 4 0';
  document.querySelectorAll('#peek [data-media]').forEach(b => b.innerHTML = $('ctrl').querySelector(`[data-media=${b.dataset.media}]`).innerHTML);
  document.querySelectorAll('#peek .pk-more').forEach(b => { b.innerHTML = icon('M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z'); b.title = 'Show all'; });
  $('pk-mute').innerHTML = icon(spk + 'M17 9l5 6M22 9l-5 6');
  $('pk-x').innerHTML = icon('M7 7l10 10M17 7L7 17');
  $('pk-mic').innerHTML = icon(mic);
  $('pk-hide').innerHTML = icon('M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 4l16 16');

  const paintPeek = () => {
    if (!box.classList.contains('peek')) return;
    const left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0;
    $('pk-left').textContent = end ? (left ? mmss(left) : 'Done!') : sw ? mmss((Date.now() - sw) / 1000) : '0:00';
    $('pk-plus').hidden = !end;
    const ca = $('capp'), name = $('bCall').title;
    $('pk-capp').className = ca.className; $('pk-capp').style.backgroundImage = ca.style.backgroundImage;
    $('pk-cname').textContent = name ? name[0].toUpperCase() + name.slice(1) : 'Call'; $('pk-cdur').textContent = $('cdur').textContent;
    $('pk-mic').classList.toggle('off', document.querySelector('#bCall .micon').classList.contains('off'));
  };
  setInterval(paintPeek, 500);

  window.peekCard = type => {
    if (cfg.peek === false) { show(type === 'music' ? 'music' : 'home'); return open(true); }
    box.classList.remove('notif', 'hud', 'open'); $('tip').hidden = true;
    box.dataset.t = type; box.classList.add('peek'); bridge?.openState(true); bridge?.hover(true); paintPeek();
  };
  // Hover or click on the capsule: if something is active the card comes first, otherwise the whole window
  window.reveal = () => {
    if (box.classList.contains('open') || box.classList.contains('peek')) return;
    const p = document.body.dataset.p;
    p === 'music' || p === 'timer' ? peekCard(p) : open();
  };

  $('peek').onclick = e => {
    if (moved || e.target.tagName === 'INPUT') return;
    const b = e.target.closest('button');
    if (!b || b.classList.contains('pk-more')) { show(box.dataset.t === 'music' ? 'music' : 'home'); open(true); }
  };
  $('pk-mute').onclick = () => bridge?.action('mute');
  $('pk-mic').onclick = () => bridge?.action('micmute');
  $('pk-hide').onclick = () => { hiddenCall = window.callKey; tick(); close(); bridge?.hover(false); };
  $('pk-plus').onclick = () => { end += 60000; fired = false; tick(); paintPeek(); };
  $('pk-x').addEventListener('click', () => setTimeout(() => { close(); bridge?.hover(false); }));

  // Lyrics: line in capsule and card, list in the music view. Words only light up with real word timing.
  let lyKey = '', lyLines = [], lyRes = {}, lyDur = 0, lySince = 0, lyAsked = true, lyBusy = false, lyShown = '', stateAt = 0, clock = 0, clockAt = Date.now(), listOf = null, lyCur = -1, lyShift = 0, nextT = 0;
  const pos = () => media.dur > 0 ? media.pos + (media.playing ? (Date.now() - stateAt) / 1000 : 0) : clock;   // player without a timeline: count ourselves
  const off = () => (cfg.lyOff || 0) / 10 + lyShift;
  const timedOk = () => !(lyRes.approx && cfg.lyExact !== false);
  const words = (el, [, text, w]) => el.replaceChildren(...(w?.length && cfg.wordlight ? w : [[-1e9, text || '♪']]).map(([t, s]) => { const x = document.createElement('span'); x.textContent = s; x.dataset.t = t; return x; }));
  const light = (el, p) => { for (const s of el.children) s.classList.toggle('on', p >= s.dataset.t); };
  const shift = d => { lyShift = Math.round((lyShift + d) * 100) / 100; store.set('ly:' + lyKey, lyShift); lyDraw(); };   // remember the correction per song
  $('lyearly').onclick = e => { e.stopPropagation(); shift(.25); };
  $('lylate').onclick = e => { e.stopPropagation(); shift(-.25); };
  // without real word timing: spread over the line duration by syllables
  const estimate = lines => lines.map(([t, text, w], k) => {
    if (w?.length) return [t, text, w];
    const parts = text.match(/[\u3040-\u30ff\u4e00-\u9fff]\s*|[^\s\u3040-\u30ff\u4e00-\u9fff]+\s*/g) || [];
    const syl = parts.map(s => Math.max(1, (s.match(/[aeiouyäöü]+/gi) || []).length)), all = syl.reduce((a, b) => a + b, 0);
    const span = Math.min(((lines[k + 1]?.[0] ?? t + 5) - t) * .9, all * .33 + .4);
    let done = 0;
    return [t, text, parts.map((s, j) => { const at = t + span * done / all - .1; done += syl[j]; return [at, s]; })];
  });
  const lyList = (i, p) => {
    const list = $('lylist'), n = lyLines.length;
    if (listOf !== lyLines) {
      listOf = lyLines;
      list.replaceChildren(...lyLines.map(l => {
        const el = document.createElement('p'); words(el, l);
        el.onclick = e => { e.stopPropagation(); if (!timedOk()) return; clock = l[0] - off(); bridge?.seek(Math.max(0, clock)); };
        el.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); if (timedOk()) shift(l[0] - pos() - off()); };
        return el;
      }));
    }
    $('lymsg').textContent = n ? [lyRes.approx ? 'no timing' : lyRes.other ? 'other version' : lyRes.word ? 'word-exact' : cfg.wordlight ? 'words estimated' : 'line-exact', lyShift && `${lyShift > 0 ? '+' : ''}${String(lyShift).replace('.', ',')} s`].filter(Boolean).join(' · ')
      : cfg.lyrics === false ? 'Lyrics are turned off' : !media?.title ? '' : !lyAsked || lyBusy ? 'Searching for lyrics …' : 'No lyrics found';
    $('lyinfo').classList.toggle('foot', n > 0);
    $('lyinfo').classList.toggle('fixed', !timedOk());
    $('mright').classList.toggle('static', n > 0 && !timedOk());
    const h = $('mright').clientHeight; if (!h || !n || !timedOk()) return;
    [...list.children].forEach((el, k) => el.classList.toggle('on', k === i));
    const el = list.children[Math.max(0, i)];
    light(el, p);
    list.style.transform = `translateY(${Math.round(h / 2 - el.offsetTop - el.offsetHeight / 2)}px)`;
  };
  const lyDraw = () => {
    let cur = '', i = -1, p = 0;
    if (lyKey && lyLines.length && media && timedOk()) {
      p = pos() + off();
      while (i + 1 < lyLines.length && lyLines[i + 1][0] <= p + .25) i++;   // .25 s ahead for the fade-in
      cur = lyLines[i]?.[1] || '♪';
    }
    if (document.body.classList.contains('shape-bar') && media) $('mtitle').textContent = cur || media.title;
    lyList(i, p + .05);
    const changed = cur !== lyShown || i !== lyCur;
    lyShown = cur; lyCur = i;
    if (changed) {
      document.body.classList.toggle('ly', !!cur);
      for (const id of ['ly', 'pk-ly']) { words($(id), cur && lyLines[i] || [0, cur || ' ']); $(id).animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], 130); }
    }
    light($('ly'), p + .05); light($('pk-ly'), p + .05);
    if (changed) lyFit();
    clearTimeout(nextT);   // next word or next line exactly on time
    if (cur && media.playing) {
      const dt = Math.min(...[lyLines[i + 1]?.[0] - .25, ...(lyLines[i]?.[2] || []).map(w => w[0] - .05)].map(t => t - p).filter(d => d > .005));
      if (dt < .2) nextT = setTimeout(lyDraw, dt * 1000);
    }
  };
  // capsule as wide as the line; if it doesn't fit on screen it wraps to two lines
  const cx = document.createElement('canvas').getContext('2d');
  const textW = el => { cx.font = getComputedStyle(el).font; return cx.measureText(el.textContent).width; };
  let lastW = 0;
  const lyFit = () => {
    const b = document.body, bar = b.classList.contains('shape-bar'), el = $(bar ? 'mtitle' : 'ly');
    const idle = !box.matches('.open,.peek,.hud,.notif');
    if (b.classList.contains('ly') && idle && el.clientWidth) {
      const z = box.getBoundingClientRect().width / box.offsetWidth || 1, bub = $('bubbles').offsetWidth;
      const cap = Math.floor(innerWidth / z - 2 * (bub && !bar ? bub + 14 : 12));
      const rest = bar ? $('small').offsetWidth - el.offsetWidth : $('il').offsetWidth + $('ir').offsetWidth + 54;
      const need = Math.ceil(textW(el)) + rest + 8;
      b.style.setProperty('--lyw', Math.min(cap, Math.max((bar ? 540 : 400) + (cfg.len || 0), need)) + 'px');
      b.classList.toggle('ly2', need > cap);
    }
    if ($('pk-ly').offsetHeight) b.style.setProperty('--pkh', 174 + $('pk-ly').offsetHeight + 'px');   // card grows with the line
    const w = Math.round(box.getBoundingClientRect().width);
    if (idle && w !== lastW) bridge?.size(lastW = w);
  };
  // at = time when the helper read the position
  bridge?.on('state', () => { stateAt = media?.at && Math.abs(Date.now() - media.at) < 5000 ? media.at : Date.now(); lyDraw(); });
  setInterval(async () => {
    const now = Date.now(); if (media?.playing) clock += (now - clockAt) / 1000; clockAt = now;
    const key = cfg.lyrics === false || !media?.title ? '' : media.title + '|' + media.artist;
    if (key !== lyKey) { lyKey = key; lyLines = []; lyRes = {}; lyShift = +store.get('ly:' + key, 0) || 0; clock = 0; lySince = now; lyAsked = !key; }
    else if (lyAsked && !lyBusy && key && media.dur > 0 && Math.abs(media.dur - lyDur) > 2) { lyAsked = false; lySince = now; }   // length arrived later: look for a matching version
    else if (!lyAsked && now - lySince > 1200) {   // wait a moment until the length matches the new song
      lyAsked = lyBusy = true; lyDur = media.dur || 0;
      const r = await bridge?.lyrics({ title: media.title, artist: media.artist, album: media.album, dur: media.dur });
      lyBusy = false;
      if (key === lyKey) { lyRes = r || {}; lyLines = estimate(r?.lines || []); if (!r) { lyAsked = false; lySince = Date.now() + 15000; } }
    }
    lyDraw(); lyFit();
  }, 200);

  // String lights: run down the sides and along the bottom of the island and follow its shape
  const chain = $('garland'), LC = ['#ff4d61', '#ffc93c', '#3fe08a', '#4aa8ff'];
  let chainKey = '';
  const drawChain = () => {
    const on = box.classList.contains('lights'), w = box.offsetWidth, h = box.offsetHeight, cs = getComputedStyle(box);
    const a = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2), b = Math.min(parseFloat(cs.borderBottomLeftRadius) || 0, w / 2, h / 2);
    const key = [on, w, h, a, b, box.offsetLeft, box.offsetTop].join();
    if (key === chainKey) return;
    chainKey = key;
    if (!on) return chain.replaceChildren();
    Object.assign(chain.style, { left: box.offsetLeft + 'px', top: box.offsetTop + 'px', width: w + 'px', height: h + 'px' });
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', `M${a} 0A${a} ${a} 0 0 0 0 ${a}V${h - b}A${b} ${b} 0 0 0 ${b} ${h}H${w - b}A${b} ${b} 0 0 0 ${w} ${h - b}V${a}A${a} ${a} 0 0 0 ${w - a} 0`);
    line.setAttribute('fill', 'none');
    chain.replaceChildren(line);
    const len = line.getTotalLength(), n = Math.max(3, Math.round(len / 25)), step = len / n;
    // point at distance s on the edge, with outward direction and rotation angle
    const at = s => {
      const p = line.getPointAtLength(s), q = line.getPointAtLength(Math.min(len, s + .5)), o = line.getPointAtLength(Math.max(0, s - .5));
      const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1;
      return { x: p.x, y: p.y, nx: -dy / d, ny: dx / d, turn: Math.atan2(dy, dx) * 180 / Math.PI };
    };
    const xy = (q, off) => `${(q.x + q.nx * off).toFixed(1)} ${(q.y + q.ny * off).toFixed(1)}`;
    let front = '', back = '', bulbs = '';
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= 8; j++) {   // sagging, twisted cable
        const q = at(Math.min(len, (i + j / 8) * step)), sag = 1 + 3 * Math.sin(Math.PI * j / 8), twist = 1.2 * Math.sin(Math.PI * j / 2);
        front += (j ? 'L' : 'M') + xy(q, sag + twist); back += (j ? 'L' : 'M') + xy(q, sag - twist);
      }
      const q = at((i + .5) * step);
      if (q.ny < -.3) continue;   // pointing up: would be cut off at the screen edge
      bulbs += `<g transform="translate(${xy(q, 4)}) rotate(${q.turn})"><circle class="glow p${i % 3}" cy="8" r="12" fill="url(#lg${i % 4})"/>`
        + `<path d="M-2 3C-4.600 5.500-5.200 10-2.600 12.800-1.200 14.300 1.200 14.300 2.600 12.800 5.200 10 4.600 5.500 2 3Z" fill="${LC[i % 4]}"/>`
        + `<ellipse cx="-1.200" cy="7.500" rx="1.100" ry="2.600" fill="#fff" opacity=".75"/><rect x="-2.500" y="-.5" width="5" height="4.200" rx="1.200" fill="#46574e"/></g>`;
    }
    const grad = LC.map((c, i) => `<radialGradient id="lg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".45" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
    chain.innerHTML = `<defs>${grad}</defs><g fill="none" stroke-linecap="round"><path d="${back}" stroke="#1d5136" stroke-width="1.400"/><path d="${front}" stroke="#2f8a55" stroke-width="1.500"/></g>${bulbs}`;
  };
  new ResizeObserver(drawChain).observe(box);
  new MutationObserver(() => requestAnimationFrame(drawChain)).observe(box, { attributes: true, attributeFilter: ['class'] });
  box.addEventListener('transitionend', drawChain);
  drawChain();

  // Popups: the capsule itself gets wider instead of showing something below it
  const ICONS = {
    '🔊': ['', spk + 'M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12'], '🔇': ['#ff453a', spk + 'M17 9l5 6M22 9l-5 6'],
    '📋': ['#30d158', 'M8 5H6v15h12V5h-2M9 3h6v4H9zM9 14l2 2 4-4'], '⏰': ['#ff9f0a', bell], '🔔': ['#ffd60a', bell],
    '⚠️': ['#ff9f0a', 'M12 4l9 16H3zM12 10v4M12 17h.01'], '🌙': ['#7d7aff', 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z'],
    '📡': ['#ff453a', 'M5 13a10 10 0 0 1 14 0M9 17a5 5 0 0 1 6 0M12 20h.01M4 4l16 16'], '📶': ['#30d158', 'M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M9 17a5 5 0 0 1 6 0M12 20h.01'],
    '🎙️': ['#30d158', mic], '🎧': ['#0a84ff', 'M4 17v-4a8 8 0 0 1 16 0v4M4 15h3v5H4zM17 15h3v5h-3z'], '🔓': ['#30d158', 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0']
  };
  const toast = act; let hudTimer;
  act = (ico, txt, bar, warn) => {
    if (cfg.act === false) return;
    if (box.matches('.open,.peek,.notif')) return toast(ico, txt, bar, warn);
    const [color, d] = ICONS[ico] || [], h = $('hico');
    h.style.color = warn ? '#ff453a' : color || '';
    if (d) h.innerHTML = icon(d); else h.textContent = ico;
    $('hbar').hidden = bar == null; if (bar != null) $('hbar').firstElementChild.style.width = bar + '%';
    $('htxt').textContent = txt; box.classList.add('hud');
    clearTimeout(hudTimer); hudTimer = setTimeout(() => box.classList.remove('hud'), 2200);
  };
})();
