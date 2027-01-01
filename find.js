// Search, screenshot card and cover colors. Runs last.
(() => {
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const svg = d => { const i = make('i'); i.innerHTML = icon(d); return i; };
  const done = () => { if ($('search').classList.contains('on')) show('home'); close(); bridge?.hover(false); };

  // ---- Search: apps, favorites, calculator, web
  const lens = 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4';
  $('find').innerHTML = icon(lens);
  let hits = [], sel = 0;
  const search = () => {
    const raw = $('findin').value.trim(), q = raw.toLowerCase();
    hits = [];
    if (/\d/.test(raw) && /[+\-*/÷×%]/.test(raw)) try {
      const v = String(window.calc(raw)).replace('.', DEC);
      hits.push([svg('M5 9h14M5 15h14'), '= ' + v, 'Copy', () => { bridge?.copy(v); done(); act('📋', 'Copied: ' + v); }]);
    } catch {}
    for (const b of document.querySelectorAll('#appgrid button, #nav button')) {
      const name = b.querySelector('span')?.textContent || '';
      if (name.toLowerCase().includes(q)) hits.push([b.querySelector('i, svg').cloneNode(true), name, b.closest('nav') ? 'View' : 'App', () => { if (!b.closest('nav')) show('tools'); b.click(); }]);
    }
    for (const d of document.querySelectorAll('#favgrid .fv')) {
      const name = d.querySelector('span').textContent;
      if (name.toLowerCase().includes(q)) hits[q ? 'push' : 'unshift']([d.querySelector('i').cloneNode(true), name, 'Favorite', () => { d.click(); done(); }]);
    }
    hits = hits.slice(0, q ? 4 : 5);
    if (q) hits.push([svg(lens), `“${raw}” – search the web`, 'Google', () => { bridge?.openUrl('https://www.google.com/search?q=' + encodeURIComponent(raw)); done(); }]);
    sel = 0; draw();
  };
  const draw = () => $('findres').replaceChildren(...hits.map(([ic, name, kind, run], i) => {
    const b = make('button', i === sel ? 'sel' : ''); b.append(ic, make('span', '', name), make('small', 'dim', kind)); b.onclick = e => { e.stopPropagation(); run(); }; return b;
  }));
  const openSearch = () => { show('search'); open(true); bridge?.hover(true); $('findin').value = ''; search(); setTimeout(() => $('findin').focus(), 80); };
  $('find').onclick = e => { e.stopPropagation(); openSearch(); };
  window.openSearch = openSearch;
  bridge?.on('find', () => box.classList.contains('open') && $('search').classList.contains('on') ? done() : openSearch());
  $('findin').oninput = search;
  $('findin').onkeydown = e => {
    if (e.key === 'Enter') hits[sel]?.[3]();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; draw(); }
    if (e.key === 'Escape') done();
  };
  window.addEventListener('blur', () => { if ($('search').classList.contains('on') && box.classList.contains('open') && !inside) done(); });

  // ---- Screenshot card
  let shotTimer;
  const hideShot = () => { if (box.classList.contains('peek') && box.dataset.t === 'shot') inside ? shotTimer = setTimeout(hideShot, 2000) : done(); };
  bridge?.on('shot', src => {
    if (box.classList.contains('open')) return;
    $('shotimg').src = src; $('tip').hidden = true; box.classList.remove('notif', 'hud');
    box.dataset.t = 'shot'; box.classList.add('peek'); bridge?.openState(true);
    clearTimeout(shotTimer); shotTimer = setTimeout(hideShot, 6000);
  });
  $('shotsave').onclick = async e => {
    e.stopPropagation();
    const file = await bridge?.shotSave();
    done();
    if (file) { window.addFiles([file]); act('📋', 'Saved to Pictures'); }
  };

  // ---- Color from cover
  let ambSrc = '';
  setInterval(() => {
    const src = cfg.amb === false ? '' : lastArt;
    if (src === ambSrc) return;
    ambSrc = src; document.body.classList.toggle('amb', !!src);
    if (!src) return;
    const root = document.documentElement.style, img = new Image();
    root.setProperty('--artbg', `url("${src}")`);
    img.onload = () => {
      const c = make('canvas'); c.width = c.height = 12;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 12, 12);
      const p = x.getImageData(0, 0, 12, 12).data;
      let r = 0, g = 0, b = 0, n = 0;   // strong colors count more than gray
      for (let i = 0; i < p.length; i += 4) { const w = Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) + 6; r += p[i] * w; g += p[i + 1] * w; b += p[i + 2] * w; n += w; }
      root.setProperty('--amb', `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})`);
    };
    img.src = src;
  }, 600);
})();
