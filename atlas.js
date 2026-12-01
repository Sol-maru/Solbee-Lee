// Atlas (v2, Nov 29): a monochrome digital chart after the "INTERZONE"
// reference — cloudy grey terrain, a ruled panel grid with a few panels lit,
// thin coastlines and rivers, crosshairs and coordinates. Rays leave the
// centre star at equal angles, like meridians from a pole.
// Each star is a mini project: click it for a window (drag the bar, ×
// to close). The "Atlas" intro is a window too. "Windows" hides them all.
// Paintings: 3D canvases in the right strip — drag to turn, click to view.
// Edit ITEMS / CANVASES to add work. Styles: inline in atlas.html.
(function () {
  const map = document.querySelector('.at-map');
  if (!map) return;
  const canvas = map.querySelector('.at-canvas');
  const ctx = canvas.getContext('2d');
  const layer = map.querySelector('.at-windows');
  const starsEl = map.querySelector('.at-stars');
  const mobile = matchMedia('(max-width: 820px)');

  const ISLANDS = {
    product: { name: 'Product', sub: 'UX · apps · case studies', x: 75, y: 24, rx: 15, ry: 13, seed: 3, lab: [62, 6] },
    play:    { name: 'Play', sub: 'interactive pieces', x: 17, y: 83, rx: 12, ry: 10, seed: 8, lab: [5, 67] },
    graphic: { name: 'Graphic', sub: 'illustration · posters · type', x: 78, y: 74, rx: 12, ry: 13, seed: 5, lab: [70, 93] }
  };
  const CENTRE = { x: 33, y: 50 };

  // stars can sit on an island or out in the water (no island needed)
  const ITEMS = [
    { id: 'nd', group: 'product', x: 67, y: 19, title: 'Project ND', tag: 'Web app · Case study', img: 'IMG_/ND/nd-cover.jpg',
      points: ['One homework question at a time, restated in plain words', 'Four-step hints, only when asked', 'Built around my brother; paused by choice'],
      href: 'case_nd.html', go: 'Read the case study', open: 'page', start: { left: 38, top: 3 } },
    { id: 'vinted', group: 'product', x: 81, y: 15, title: 'Vinted Redesign', tag: 'Heuristic evaluation · Case study', img: 'IMG_/UIUX/vinted-cover.jpg',
      points: ['23 usability issues across all ten heuristics', 'Find → Compare → Trust redesigns', 'New sellers described neutrally, never flagged'],
      href: 'case_vinted.html', go: 'Read the case study', open: 'page', start: { left: 77, top: 2 } },
    { id: 'binari', group: 'product', x: 85, y: 30, title: '비나리 and the Jellyfish', tag: 'macOS companions · Case study', img: 'IMG_/eunara/eunara-front.png', pixel: true,
      points: ['An AI partner for catching unfinished thoughts', 'A jellyfish pet with hand-drawn states, no AI', 'Opens from the Dock and never nudges'],
      href: 'case_eunara.html', go: 'Read the case study', open: 'page' },
    { id: 'sweat', group: 'product', x: 73, y: 31, title: 'Sweat Pass', tag: 'Phone web app · Case study', img: 'IMG_/sweatpass/sp-cover.jpg',
      points: ['Every workout day fills a coffee cup', '3 cups earn a coffee, 6 a month a bubble tea', 'Goals and rewards you set yourself'],
      href: 'case_sweatpass.html', go: 'Read the case study', open: 'page' },
    { id: 'atlas', group: 'product', x: 57, y: 43, title: 'Making the Living Atlas', tag: 'Making of · This site', img: 'IMG_/archive-history/s5-current-hero.jpg',
      points: ['Five rebuilds of this portfolio', 'Before-and-afters on navigation, hierarchy and identity', 'A one-minute skim test for the next one'],
      href: 'case_archive.html', go: 'Read it', open: 'page' },

    { id: 'rainy', group: 'play', x: 10, y: 81, title: 'Rainy Cafe', tag: 'Interactive · Ambience', img: 'IMG_/rainy-cafe-thumb.jpg',
      points: ['A rainy study café to sit in', 'Pomodoro timer keeps running between pages', 'Rain on the window, a fireplace, a quiet table'],
      href: 'rainy-cafe.html', go: 'Step inside', open: 'modal', tabs: true },
    { id: 'still', group: 'play', x: 20, y: 90, title: 'Still Water', tag: 'Interactive · Ambience', img: 'IMG_/still-water-thumb.jpg',
      points: ['A pixel-art lake at dusk', 'A plum branch that blooms and lets go', 'Breathing guide and a tunable rain, wind and water mix'],
      href: 'still-water.html', go: 'Step inside', open: 'modal' },
    { id: 'ramen', group: 'play', x: 27, y: 85, title: '심해라면 Deep Sea Ramen', tag: 'Game · Pixel art', img: 'IMG_/deep-sea-ramen-thumb.jpg',
      points: ['A ramen stall at the bottom of the sea', 'Boil, time and serve sea-creature customers', 'Shop for toppings and prep them on the board'],
      href: 'deep-sea-ramen/index.html', go: 'Play', open: 'modal' },
    { id: 'muz', group: 'play', x: 35, y: 73, title: 'MuzTime', tag: 'Web app · Interval timer', img: 'IMG_/muztime/muztime-app.jpg',
      points: ['My interval timer, playable here', 'Sound cues and a moving figure for work and rest', 'Workouts kept in a history calendar'],
      href: 'muztime.html', go: 'Step inside', open: 'modal', start: { left: 40, top: 58 } },

    { id: 'book', group: 'graphic', x: 70, y: 70, title: 'Children’s Book', tag: 'Illustration', img: 'IMG_/GRAPHIC/childrens-book-cover.jpg',
      gallery: ['IMG_/storybook/page-01.jpg', 'IMG_/storybook/page-04.jpg', 'IMG_/storybook/page-07.jpg', 'IMG_/storybook/page-10.jpg'],
      points: ['Illustrated storybook, 12 pages'], href: 'IMG_/childrens-book-storybook-mock-up.pdf', go: 'Open the book', open: 'tab' },
    { id: 'manga', group: 'graphic', x: 81, y: 66, title: 'Manga Cover Poster', tag: 'Graphic design', img: 'IMG_/GRAPHIC/Cover.jpg',
      points: ['A study in digital drawing'] },
    { id: 'bauhaus', group: 'graphic', x: 86, y: 79, title: 'Color Theory & Bauhaus', tag: 'Graphic design', img: 'IMG_/GRAPHIC/poster1.png',
      gallery: ['IMG_/GRAPHIC/poster1.png', 'IMG_/GRAPHIC/poster2.png', 'IMG_/GRAPHIC/mood1.jpg', 'IMG_/GRAPHIC/mood2.jpg', 'IMG_/GRAPHIC/mood3.jpg'],
      points: ['Practices in color, after the Bauhaus'], start: { left: 77, top: 41 } },
    { id: 'letters', group: 'graphic', x: 62, y: 91, title: 'Letters', tag: 'Typography', img: 'IMG_/GRAPHIC/letter1.png',
      gallery: ['IMG_/GRAPHIC/letter1.png', 'IMG_/GRAPHIC/letter2.png'], points: ['Two design sheets built from the alphabet'] },
    { id: 'water', group: 'graphic', x: 94, y: 55, title: 'Water', tag: 'Movie poster', img: 'IMG_/GRAPHIC/water.jpg',
      points: ['Poster for my senior-year capstone animation'] }
  ];

  // ── terrain helpers ──────────────────────────────────────────
  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function noiseField(seed, gw, gh) {
    const r = seeded(seed), g = [];
    for (let i = 0; i < (gw + 2) * (gh + 2); i++) g.push(r());
    const at = (i, j) => g[Math.min(j, gh + 1) * (gw + 2) + Math.min(i, gw + 1)];
    const s = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
      const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    };
  }
  function coast(isl, W, H, grow) {
    const r = seeded(isl.seed), n = 120, pts = [], k = [r() * 6, r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      const w = 1 + .18 * Math.sin(a * 3 + k[0]) + .1 * Math.sin(a * 5 + k[1]) + .06 * Math.sin(a * 11 + k[2]) + .035 * Math.sin(a * 23 + k[3]);
      pts.push([(isl.x + Math.cos(a) * isl.rx * w * grow) / 100 * W, (isl.y + Math.sin(a) * isl.ry * w * grow) / 100 * H]);
    }
    return pts;
  }
  function path(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = map.clientWidth, H = map.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // 1. cloudy terrain, drawn small and scaled up so it stays soft
    const coasts = Object.values(ISLANDS).map(isl => coast(isl, W, H, 1));
    const q = 4, tw = Math.ceil(W / q), th = Math.ceil(H / q);
    const n1 = noiseField(11, 10, 8), n2 = noiseField(12, 26, 20), n3 = noiseField(13, 70, 52);
    const tex = ctx.createImageData(tw, th);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const u = x / tw, v = y / th;
      const c = n1(u * 10, v * 8) * .55 + n2(u * 26, v * 20) * .3 + n3(u * 70, v * 52) * .15;
      const land = coasts.some(p => inside(p, x * q, y * q));
      const i = (y * tw + x) * 4;
      // dark navy sea, slate-blue land
      if (land) { tex.data[i] = 30 + c * 46; tex.data[i + 1] = 48 + c * 64; tex.data[i + 2] = 66 + c * 80; }
      else { tex.data[i] = 5 + c * 12; tex.data[i + 1] = 15 + c * 26; tex.data[i + 2] = 24 + c * 36; }
      tex.data[i + 3] = 255;
    }
    const off = document.createElement('canvas'); off.width = tw; off.height = th;
    off.getContext('2d').putImageData(tex, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 2. rays from the centre star at equal angles, and range circles
    const cx = CENTRE.x / 100 * W, cy = CENTRE.y / 100 * H, far = Math.hypot(W, H);
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2;
      ctx.strokeStyle = i % 3 ? 'rgba(216,233,241,.08)' : 'rgba(216,233,241,.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); ctx.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far); ctx.stroke();
    }
    ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(216,233,241,.16)';
    for (let r = 160; r < far; r += 160) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.setLineDash([]);

    // 3. ruled panels: full-span rules, a few panels lit, one dotted
    const XS = [.17, .46, .78], YS = [.19, .36, .58, .66, .87];
    ctx.strokeStyle = 'rgba(216,233,241,.34)'; ctx.lineWidth = 1;
    XS.forEach(f => { const x = Math.round(f * W) + .5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); });
    YS.forEach(f => { const y = Math.round(f * H) + .5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
    [[.46, .19, .78, .36, .1], [.78, .36, 1, .58, .07], [.17, .66, .46, .87, .05]].forEach(([x0, y0, x1, y1, a]) => {
      ctx.fillStyle = 'rgba(216,233,241,' + a + ')'; ctx.fillRect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H);
    });
    ctx.fillStyle = 'rgba(216,233,241,.22)';
    for (let x = .78 * W + 8; x < W - 4; x += 9) for (let y = .66 * H + 8; y < .87 * H - 4; y += 9) ctx.fillRect(x, y, 1, 1);
    ctx.strokeStyle = 'rgba(216,233,241,.2)';
    for (let i = 1; i < 4; i++) {
      const x = (i / 4 * .17) * W + .5, y = (.66 + i / 4 * .21) * H + .5;
      ctx.beginPath(); ctx.moveTo(x, .66 * H); ctx.lineTo(x, .87 * H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(.17 * W, y); ctx.stroke();
    }

    // 4. coastlines and rivers
    Object.values(ISLANDS).forEach((isl, k) => {
      const pts = coasts[k];
      path(coast(isl, W, H, 1.08)); ctx.strokeStyle = 'rgba(216,233,241,.18)'; ctx.stroke();
      path(pts); ctx.strokeStyle = 'rgba(216,233,241,.85)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.lineWidth = 1;
      const r = seeded(isl.seed * 7);
      ctx.save(); path(pts); ctx.clip();
      ctx.strokeStyle = 'rgba(216,233,241,.4)'; ctx.lineWidth = .8;
      for (let n = 0; n < 9; n++) {
        let x = (isl.x + (r() - .5) * isl.rx * 1.6) / 100 * W, y = (isl.y + (r() - .5) * isl.ry * 1.6) / 100 * H, a = r() * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 40; s++) { a += (r() - .5) * .9; x += Math.cos(a) * 5; y += Math.sin(a) * 5; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.restore();
    });

    // 5. thin dotted lines joining each group's stars
    ctx.strokeStyle = 'rgba(216,233,241,.4)'; ctx.setLineDash([1, 4]);
    Object.keys(ISLANDS).forEach(k => {
      ctx.beginPath();
      ITEMS.filter(it => it.group === k).forEach((it, i) => { const x = it.x / 100 * W, y = it.y / 100 * H; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // 6. crosshairs and small numbers
    ctx.strokeStyle = 'rgba(216,233,241,.75)'; ctx.fillStyle = 'rgba(216,233,241,.6)';
    ctx.font = '400 10px "IBM Plex Mono", ui-monospace, monospace';
    [[.46, .58, '318, 87.8'], [.78, .19, ''], [.17, .36, '204, 12.4'], [.78, .87, '']].forEach(([fx, fy, t]) => {
      const x = Math.round(fx * W) + .5, y = Math.round(fy * H) + .5;
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
      if (t) ctx.fillText(t, x + 10, y + 18);
    });
  }

  // ── island callouts and stars ─────────────────────────────────
  Object.values(ISLANDS).forEach(isl => {
    const el = document.createElement('p');
    el.className = 'at-isle';
    el.style.left = isl.lab[0] + '%'; el.style.top = isl.lab[1] + '%';
    el.innerHTML = '<i aria-hidden="true"></i><b>' + isl.name + '</b><span>' + isl.sub + '</span>';
    starsEl.appendChild(el);
  });
  const starSVG = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -11 L1.8 -1.8 L11 0 L1.8 1.8 L0 11 L-1.8 1.8 L-11 0 L-1.8 -1.8 Z"/></svg>';
  const stars = {};
  ITEMS.forEach(it => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'at-star'; b.dataset.id = it.id;
    b.style.left = it.x + '%'; b.style.top = it.y + '%';
    b.setAttribute('aria-label', it.title + ', open window');
    b.innerHTML = starSVG + '<span>' + it.title + '</span>';
    b.addEventListener('click', () => openWin(it, true));
    starsEl.appendChild(b);
    stars[it.id] = b;
  });

  // ── windows ──────────────────────────────────────────────────
  const wins = {};
  let z = 10;
  const toggle = document.getElementById('at-toggle');
  function setOn(on) { layer.classList.toggle('is-off', !on); toggle.setAttribute('aria-pressed', String(on)); toggle.querySelector('b').textContent = on ? 'on' : 'off'; }

  function frame(label, body, closeLabel) {
    const w = document.createElement('section');
    w.className = 'at-win';
    w.innerHTML = '<header class="at-bar"><span class="at-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="at-wtitle">' + label + '</span>' +
      '<button type="button" class="at-x" aria-label="Close ' + closeLabel + '">×</button></header>' + body;
    w.addEventListener('pointerdown', () => { w.style.zIndex = ++z; });
    drag(w);
    layer.appendChild(w);
    return w;
  }
  function build(it) {
    const gallery = it.gallery ? '<div class="at-gal">' + it.gallery.map((g, i) => '<button type="button" data-src="' + g + '"' + (i ? '' : ' class="is-on"') + ' aria-label="Show image ' + (i + 1) + '"><img src="' + g + '" alt="" loading="lazy"></button>').join('') + '</div>' : '';
    const link = it.href ? '<a class="at-go" href="' + it.href + '"' + (it.open === 'tab' ? ' target="_blank" rel="noopener"' : '') + '>' + it.go + (it.open === 'tab' ? ' ↗' : ' →') + '</a>' : '';
    const w = frame(it.tag,
      '<div class="at-shot' + (it.pixel ? ' is-pixel' : '') + '"><img src="' + (it.gallery ? it.gallery[0] : it.img) + '" alt="' + it.title + '" loading="lazy"></div>' + gallery +
      '<div class="at-wbody"><h2>' + it.title + '</h2><ul>' + it.points.map(p => '<li>' + p + '</li>').join('') + '</ul>' + link + '</div>', it.title);
    w.setAttribute('aria-label', it.title);
    w.querySelector('.at-x').addEventListener('click', () => closeWin(it.id));
    w.querySelectorAll('.at-gal button').forEach(g => g.addEventListener('click', () => {
      w.querySelector('.at-shot img').src = g.dataset.src;
      w.querySelectorAll('.at-gal button').forEach(x => x.classList.toggle('is-on', x === g));
    }));
    const go = w.querySelector('.at-go');
    if (go && it.open === 'modal') go.addEventListener('click', e => { e.preventDefault(); window.openPlay(it.href, it.title, !!it.tabs); });
    return w;
  }
  function place(w, it, nearStar) {
    if (mobile.matches) return;
    const W = map.clientWidth, H = map.clientHeight, ww = w.offsetWidth, wh = w.offsetHeight;
    let left, top;
    if (!nearStar && it.start) { left = it.start.left / 100 * W; top = it.start.top / 100 * H; }
    else {
      const sx = it.x / 100 * W, sy = it.y / 100 * H;
      left = sx + 26 + ww > W - 8 ? sx - ww - 26 : sx + 26;
      top = sy - wh / 2;
    }
    w.style.left = Math.max(8, Math.min(W - ww - 8, left)) + 'px';
    w.style.top = Math.max(8, Math.min(H - wh - 8, top)) + 'px';
  }
  function openWin(it, nearStar) {
    if (mobile.matches) Object.keys(wins).forEach(id => id !== it.id && closeWin(id));
    let w = wins[it.id];
    const fresh = !w;
    if (!w) w = wins[it.id] = build(it);
    w.hidden = false; w.style.zIndex = ++z;
    if (fresh || nearStar) place(w, it, nearStar);
    stars[it.id].classList.add('is-open');
    setOn(true);
    if (nearStar) w.querySelector('.at-x').focus({ preventScroll: true });
  }
  function closeWin(id) {
    if (!wins[id]) return;
    wins[id].hidden = true;
    if (stars[id]) stars[id].classList.remove('is-open');
  }
  function drag(w) {
    const bar = w.querySelector('.at-bar');
    bar.addEventListener('pointerdown', e => {
      if (mobile.matches || e.target.closest('button')) return;
      const sx = e.clientX, sy = e.clientY, ox = w.offsetLeft, oy = w.offsetTop;
      bar.setPointerCapture(e.pointerId); w.classList.add('is-drag');
      const move = ev => {
        w.style.left = Math.max(-w.offsetWidth + 80, Math.min(map.clientWidth - 80, ox + ev.clientX - sx)) + 'px';
        w.style.top = Math.max(0, Math.min(map.clientHeight - 40, oy + ev.clientY - sy)) + 'px';
      };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); w.classList.remove('is-drag'); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
  }

  // the "Atlas" intro is a window of its own
  const introWin = frame('Atlas — index', document.getElementById('at-intro-tpl').innerHTML, 'the Atlas introduction');
  introWin.classList.add('at-win--intro');
  introWin.setAttribute('aria-label', 'Atlas');
  introWin.querySelector('.at-x').addEventListener('click', () => { introWin.hidden = true; });
  wins.__intro = introWin;
  introWin.style.left = '16px'; introWin.style.top = '16px'; introWin.style.zIndex = ++z;

  toggle.addEventListener('click', () => {
    const turningOn = layer.classList.contains('is-off');
    if (turningOn && introWin.hidden) introWin.hidden = false;
    setOn(turningOn);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('.cafe-modal.open, .at-lb.open')) return;
    const top = Object.values(wins).filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (top) top.querySelector('.at-x').click();
  });

  // cursor coordinates, in the reference's degree format
  const readout = document.getElementById('at-readout');
  const dms = (v, pos, neg) => { const d = Math.abs(v), deg = Math.floor(d), m = Math.floor((d - deg) * 60), s = ((d - deg) * 3600 % 60).toFixed(1); return deg + '° ' + String(m).padStart(2, '0') + '′ ' + s.padStart(4, '0') + '″ ' + (v >= 0 ? pos : neg); };
  map.addEventListener('pointermove', e => {
    const r = map.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    readout.textContent = dms(48 - v * 14, 'N', 'S') + '  /  ' + dms(-96 + u * 30, 'E', 'W');
  });

  let pending = 0;
  new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(draw); }).observe(map);
  if (!mobile.matches) ITEMS.filter(it => it.start).forEach(it => openWin(it, false));
  else introWin.hidden = true;
  introWin.style.zIndex = ++z;
})();

// ── canvas strip: paintings as 3D stretched canvases ─────────────
// Drag sideways to turn one around (the back shows linen, stretcher bars
// and a label); a plain click opens it large; arrow keys turn it.
(function () {
  const strip = document.querySelector('.at-strip-list');
  if (!strip) return;
  const CANVASES = [
    { src: 'IMG_/FINE/0736.jpg', title: '0736', note: 'Painting' },
    { src: 'IMG_/FINE/Hind-Light.jpg', title: 'Hind Light', note: 'Day Series' },
    { src: 'IMG_/FINE/@_Noon.jpg', title: '@_Noon', note: 'Day Series' },
    { src: 'IMG_/FINE/Midnight-Blooms.jpg', title: 'Midnight Blooms', note: 'Day Series' },
    { src: 'IMG_/FINE/Sansuhwa.jpg', title: 'sansuhwa', note: 'After Korean mountain-water painting' },
    { src: 'IMG_/FINE/Until-the-last-Flower.jpg', title: 'until the last flower', note: 'Painting' },
    { src: 'IMG_/FINE/Gardening.jpg', title: 'gardening', note: 'Freedom and conformity, in butterflies' },
    { src: 'IMG_/FINE/gardening_inverted.jpg', title: 'gardening (inverted)', note: 'Painting' },
    { src: 'IMG_/FINE/neuro_typical.jpg', title: 'neuro_ (typical)', note: 'Double-sided, for my brother' },
    { src: 'IMG_/FINE/neuro_divergent.jpg', title: 'neuro_ (divergent)', note: 'The other side' },
    { src: 'IMG_/FINE/SATURATION.jpg', title: 'SATURATION 0:100', note: 'Calligraphy ink, corals' },
    { src: 'IMG_/FINE/for-it-to-stop.jpg', title: 'for it to stop', note: 'Pausing time' },
    { src: 'IMG_/FINE/Choice.jpg', title: 'choice', note: 'Mixed media, Genesis' },
    { src: 'IMG_/FINE/8.jpg', title: 'Observational drawing', note: 'Drawing studio' },
    { src: 'IMG_/FINE/9.jpg', title: 'Observational drawing', note: 'Drawing studio' },
    { src: 'IMG_/FINE/10.jpg', title: 'Observational drawing', note: 'Drawing studio' },
    { src: 'IMG_/FINE/11.jpg', title: 'Observational drawing', note: 'Drawing studio' }
  ];
  document.querySelector('.at-strip-count').textContent = String(CANVASES.length).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  strip.innerHTML = CANVASES.map((c, i) =>
    '<li class="cv">' +
      '<div class="cv-stage" role="button" tabindex="0" aria-label="' + c.title + '. Drag or use arrow keys to turn it around; press Enter to view it large.">' +
        '<div class="cv-obj" style="--img:url(\'' + c.src + '\')">' +
          '<div class="cv-f cv-front"><img src="' + c.src + '" alt="" loading="lazy" draggable="false"></div>' +
          '<div class="cv-f cv-back"><i class="cv-wood cv-wood--h"></i><i class="cv-wood cv-wood--v"></i>' +
            '<i class="cv-wood cv-edge cv-edge--t"></i><i class="cv-wood cv-edge cv-edge--b"></i><i class="cv-wood cv-edge cv-edge--l"></i><i class="cv-wood cv-edge cv-edge--r"></i>' +
            '<i class="cv-key cv-key--tl"></i><i class="cv-key cv-key--tr"></i><i class="cv-key cv-key--bl"></i><i class="cv-key cv-key--br"></i>' +
            '<span class="cv-label"><b>' + c.title + '</b><i>' + c.note + '</i><em>Solbee Lee</em></span></div>' +
          '<div class="cv-f cv-r"></div><div class="cv-f cv-l"></div><div class="cv-f cv-t"></div><div class="cv-f cv-b"></div>' +
        '</div>' +
      '</div>' +
      '<p class="cv-cap"><b>' + c.title + '</b><i>' + c.note + '</i></p>' +
    '</li>').join('');

  strip.querySelectorAll('.cv').forEach((li, n) => {
    const stage = li.querySelector('.cv-stage'), obj = li.querySelector('.cv-obj'), img = li.querySelector('img');
    const size = () => {
      const w = stage.clientWidth * .8, ar = img.naturalWidth && img.naturalHeight ? img.naturalHeight / img.naturalWidth : 1.25;
      const h = Math.min(w * ar, w * 1.6);
      obj.style.setProperty('--w', Math.round(w) + 'px');
      obj.style.setProperty('--h', Math.round(h) + 'px');
      stage.style.height = Math.round(h + 30) + 'px';
    };
    if (img.complete) size(); else img.addEventListener('load', size);
    new ResizeObserver(size).observe(stage);

    let ry = n % 2 ? 16 : -18, rx = -5, vy = 0, raf = 0, down = null, moved = 0;
    const set = () => { obj.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)'; };
    set();
    const glide = () => { vy *= .93; ry += vy; set(); if (Math.abs(vy) > .05) raf = requestAnimationFrame(glide); };
    stage.addEventListener('pointerdown', e => {
      cancelAnimationFrame(raf);
      down = { x: e.clientX, y: e.clientY, ry, rx, lx: e.clientX }; moved = 0;
      stage.setPointerCapture(e.pointerId); stage.classList.add('is-turning');
    });
    stage.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      ry = down.ry + dx * .7; rx = Math.max(-25, Math.min(25, down.rx - dy * .25));
      vy = (e.clientX - down.lx) * .7; down.lx = e.clientX;
      set();
    });
    stage.addEventListener('pointerup', () => {
      if (!down) return;
      down = null; stage.classList.remove('is-turning');
      if (moved < 5) open(n); else if (!reduce) raf = requestAnimationFrame(glide);
    });
    stage.addEventListener('pointercancel', () => { down = null; stage.classList.remove('is-turning'); });
    stage.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ry -= 30; set(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); ry += 30; set(); }
    });
  });

  const lb = document.querySelector('.at-lb'), img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
  let at = 0, last = null;
  function show() { img.src = CANVASES[at].src; img.alt = CANVASES[at].title; cap.innerHTML = '<b>' + CANVASES[at].title + '</b> ' + CANVASES[at].note + ' <span>' + (at + 1) + ' / ' + CANVASES.length + '</span>'; }
  function open(i) { at = i; last = document.activeElement; show(); lb.classList.add('open'); lb.querySelector('.at-lb-x').focus(); }
  function close() { lb.classList.remove('open'); if (last) last.focus(); }
  lb.querySelector('.at-lb-x').addEventListener('click', close);
  lb.querySelector('.at-lb-prev').addEventListener('click', () => { at = (at - 1 + CANVASES.length) % CANVASES.length; show(); });
  lb.querySelector('.at-lb-next').addEventListener('click', () => { at = (at + 1) % CANVASES.length; show(); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') lb.querySelector('.at-lb-prev').click();
    if (e.key === 'ArrowRight') lb.querySelector('.at-lb-next').click();
  });
})();
