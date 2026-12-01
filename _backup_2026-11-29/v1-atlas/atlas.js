// Atlas: one full-screen digital chart for everything that isn't a main
// case study. Each star is a mini project; clicking it opens a window
// (draggable, closable) with the piece's highlights. A few windows start
// open; "Windows" in the corner hides or brings back all of them.
// Islands group the work by medium; paintings live in the canvas strip on
// the right. Edit the ITEMS / CANVASES lists to add work.
// Styles: inline in atlas.html.
(function () {
  const map = document.querySelector('.at-map');
  if (!map) return;
  const canvas = map.querySelector('.at-canvas');
  const ctx = canvas.getContext('2d');
  const layer = map.querySelector('.at-windows');
  const starsEl = map.querySelector('.at-stars');
  const mobile = matchMedia('(max-width: 820px)');

  // islands: centre and size in % of the map
  const ISLANDS = {
    product: { name: 'Product', sub: 'UX · apps · case studies', x: 74, y: 25, rx: 17, ry: 15, seed: 3 },
    play:    { name: 'Play', sub: 'interactive pieces', x: 19, y: 82, rx: 14, ry: 11, seed: 8, lx: 39, ly: 84 },
    graphic: { name: 'Graphic', sub: 'illustration · posters · type', x: 78, y: 75, rx: 14, ry: 14, seed: 5 }
  };
  const CENTRE = { x: 33, y: 50 };

  // open: 'page' (same tab), 'modal' (play popup), 'tab' (new tab), or none
  const ITEMS = [
    { id: 'nd', island: 'product', x: 64, y: 18, title: 'Project ND', tag: 'Web app · Case study', img: 'IMG_/ND/nd-cover.jpg',
      points: ['One homework question at a time, restated in plain words', 'Four-step hints, only when asked', 'Built around my brother; paused by choice'],
      href: 'case_nd.html', go: 'Read the case study', open: 'page', start: { left: 41, top: 4 } },
    { id: 'vinted', island: 'product', x: 78, y: 14, title: 'Vinted Redesign', tag: 'Heuristic evaluation · Case study', img: 'IMG_/UIUX/vinted-cover.jpg',
      points: ['23 usability issues across all ten heuristics', 'Find → Compare → Trust redesigns', 'New sellers described neutrally, never flagged'],
      href: 'case_vinted.html', go: 'Read the case study', open: 'page', start: { left: 3, top: 34 } },
    { id: 'binari', island: 'product', x: 86, y: 28, title: '비나리 and the Jellyfish', tag: 'macOS companions · Case study', img: 'IMG_/eunara/eunara-front.png', pixel: true,
      points: ['An AI partner for catching unfinished thoughts', 'A jellyfish pet with hand-drawn states, no AI', 'Opens from the Dock and never nudges'],
      href: 'case_eunara.html', go: 'Read the case study', open: 'page' },
    { id: 'sweat', island: 'product', x: 72, y: 33, title: 'Sweat Pass', tag: 'Phone web app · Case study', img: 'IMG_/sweatpass/sp-cover.jpg',
      points: ['Every workout day fills a coffee cup', '3 cups earn a coffee, 6 a month a bubble tea', 'Goals and rewards you set yourself'],
      href: 'case_sweatpass.html', go: 'Read the case study', open: 'page' },
    { id: 'atlas', island: 'product', x: 61, y: 33, title: 'Making the Living Atlas', tag: 'Making of · This site', img: 'IMG_/archive-history/s5-current-hero.jpg',
      points: ['Five rebuilds of this portfolio', 'Before-and-afters on navigation, hierarchy and identity', 'A one-minute skim test for the next one'],
      href: 'case_archive.html', go: 'Read it', open: 'page' },

    { id: 'rainy', island: 'play', x: 10, y: 78, title: 'Rainy Cafe', tag: 'Interactive · Ambience', img: 'IMG_/rainy-cafe-thumb.jpg',
      points: ['A rainy study café to sit in', 'Pomodoro timer keeps running between pages', 'Rain on the window, a fireplace, a quiet table'],
      href: 'rainy-cafe.html', go: 'Step inside', open: 'modal', tabs: true },
    { id: 'still', island: 'play', x: 20, y: 89, title: 'Still Water', tag: 'Interactive · Ambience', img: 'IMG_/still-water-thumb.jpg',
      points: ['A pixel-art lake at dusk', 'A plum branch that blooms and lets go', 'Breathing guide and a tunable rain, wind and water mix'],
      href: 'still-water.html', go: 'Step inside', open: 'modal' },
    { id: 'muz', island: 'play', x: 27, y: 76, title: 'MuzTime', tag: 'Web app · Interval timer', img: 'IMG_/muztime/muztime-app.jpg',
      points: ['My interval timer, playable here', 'Sound cues and a moving figure for work and rest', 'Workouts kept in a history calendar'],
      href: 'muztime.html', go: 'Step inside', open: 'modal', start: { left: 41, top: 55 } },

    { id: 'book', island: 'graphic', x: 68, y: 70, title: 'Children’s Book', tag: 'Illustration', img: 'IMG_/GRAPHIC/childrens-book-cover.jpg',
      gallery: ['IMG_/storybook/page-01.jpg', 'IMG_/storybook/page-04.jpg', 'IMG_/storybook/page-07.jpg', 'IMG_/storybook/page-10.jpg'],
      points: ['Illustrated storybook, 12 pages'], href: 'IMG_/childrens-book-storybook-mock-up.pdf', go: 'Open the book', open: 'tab' },
    { id: 'manga', island: 'graphic', x: 80, y: 64, title: 'Manga Cover Poster', tag: 'Graphic design', img: 'IMG_/GRAPHIC/Cover.jpg',
      points: ['A study in digital drawing'] },
    { id: 'bauhaus', island: 'graphic', x: 88, y: 75, title: 'Color Theory & Bauhaus', tag: 'Graphic design', img: 'IMG_/GRAPHIC/poster1.png',
      gallery: ['IMG_/GRAPHIC/poster1.png', 'IMG_/GRAPHIC/poster2.png', 'IMG_/GRAPHIC/mood1.jpg', 'IMG_/GRAPHIC/mood2.jpg', 'IMG_/GRAPHIC/mood3.jpg'],
      points: ['Practices in color, after the Bauhaus'] },
    { id: 'letters', island: 'graphic', x: 74, y: 83, title: 'Letters', tag: 'Typography', img: 'IMG_/GRAPHIC/letter1.png',
      gallery: ['IMG_/GRAPHIC/letter1.png', 'IMG_/GRAPHIC/letter2.png'], points: ['Two design sheets built from the alphabet'] },
    { id: 'water', island: 'graphic', x: 85, y: 87, title: 'Water', tag: 'Movie poster', img: 'IMG_/GRAPHIC/water.jpg',
      points: ['Poster for my senior-year capstone animation'] }
  ];

  // ── the chart ──────────────────────────────────────────────
  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function blob(isl, W, H, grow) {
    const r = seeded(isl.seed), n = 64, pts = [], k = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      const w = 1 + .16 * Math.sin(a * 3 + k[0]) + .09 * Math.sin(a * 5 + k[1]) + .05 * Math.sin(a * 9 + k[2]);
      pts.push([(isl.x + Math.cos(a) * isl.rx * w * grow) / 100 * W, (isl.y + Math.sin(a) * isl.ry * w * grow) / 100 * H]);
    }
    return pts;
  }
  function path(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }

  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = map.clientWidth, H = map.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // fine square grid
    ctx.strokeStyle = 'rgba(111, 211, 245, .05)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }

    // curved chart lines (a stereographic net, poles off-screen)
    const fx = W * .5, fy1 = -H * 1.2, fy2 = H * 2.2, mid = (fy1 + fy2) / 2, d = (fy2 - fy1) / 2;
    ctx.strokeStyle = 'rgba(111, 211, 245, .2)'; ctx.lineWidth = 1;
    for (let th = -75; th <= 75; th += 15) {
      const k = d * Math.tan(th * Math.PI / 180);
      ctx.beginPath(); ctx.arc(fx + k, mid, Math.hypot(k, d), 0, Math.PI * 2); ctx.stroke();
    }
    [-1.4, -.9, -.55, -.3, -.12, .12, .3, .55, .9, 1.4].forEach(t => {
      ctx.beginPath(); ctx.arc(fx, mid + d / Math.tanh(t), Math.abs(d / Math.sinh(t)), 0, Math.PI * 2); ctx.stroke();
    });

    // rays from the centre star, like the sketch
    const cx = CENTRE.x / 100 * W, cy = CENTRE.y / 100 * H, rr = seeded(21);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + rr() * .2, r0 = 26 + rr() * 30, r1 = Math.max(W, H) * (.12 + rr() * .3);
      ctx.strokeStyle = 'rgba(157, 230, 255,' + (.18 + rr() * .25).toFixed(2) + ')'; ctx.lineWidth = i % 4 ? 1 : 1.6;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
    }
    // range rings round the centre
    ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(157, 230, 255, .28)';
    [90, 180, 300].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
    ctx.setLineDash([]);

    // islands: soft fill, depth contours, dashed coast, scan hatching
    Object.values(ISLANDS).forEach(isl => {
      [1.28, 1.14].forEach((g, i) => {
        path(blob(isl, W, H, g));
        ctx.strokeStyle = 'rgba(111, 211, 245,' + (i ? .22 : .12) + ')'; ctx.setLineDash([3, 5]); ctx.stroke();
      });
      ctx.setLineDash([]);
      const coast = blob(isl, W, H, 1);
      path(coast);
      ctx.fillStyle = 'rgba(111, 211, 245, .06)'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(157, 230, 255, .1)';
      for (let y = 0; y < H; y += 4) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
      ctx.restore();
      path(coast); ctx.strokeStyle = 'rgba(157, 230, 255, .75)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.lineWidth = 1;
    });

    // constellation lines between the stars of each island
    ctx.strokeStyle = 'rgba(232, 200, 115, .4)'; ctx.setLineDash([2, 4]);
    Object.keys(ISLANDS).forEach(k => {
      const pts = ITEMS.filter(it => it.island === k);
      ctx.beginPath(); pts.forEach((it, i) => { const x = it.x / 100 * W, y = it.y / 100 * H; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // ── stars, island labels ───────────────────────────────────
  const starSVG = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -11 L2.4 -2.4 L11 0 L2.4 2.4 L0 11 L-2.4 2.4 L-11 0 L-2.4 -2.4 Z"/></svg>';
  Object.entries(ISLANDS).forEach(([k, isl]) => {
    const el = document.createElement('p');
    el.className = 'at-isle';
    el.style.left = (isl.lx || isl.x) + '%'; el.style.top = (isl.ly || isl.y - isl.ry - 6) + '%';
    el.innerHTML = '<b>' + isl.name + '</b><span>' + isl.sub + '</span>';
    starsEl.appendChild(el);
  });
  const stars = {};
  ITEMS.forEach((it, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'at-star'; b.dataset.id = it.id;
    b.style.left = it.x + '%'; b.style.top = it.y + '%'; b.style.setProperty('--d', (n * .37 % 3).toFixed(2) + 's');
    b.setAttribute('aria-label', it.title + ', open window');
    b.innerHTML = starSVG + '<span>' + it.title + '</span>';
    b.addEventListener('click', () => openWin(it, true));
    starsEl.appendChild(b);
    stars[it.id] = b;
  });

  // ── windows ────────────────────────────────────────────────
  const wins = {};
  let z = 10;
  function build(it) {
    const w = document.createElement('section');
    w.className = 'at-win'; w.setAttribute('aria-label', it.title);
    const gallery = it.gallery ? '<div class="at-gal">' + it.gallery.map((g, i) => '<button type="button" data-src="' + g + '"' + (i ? '' : ' class="is-on"') + '><img src="' + g + '" alt="" loading="lazy"></button>').join('') + '</div>' : '';
    const link = it.href ? '<a class="at-go" href="' + it.href + '"' + (it.open === 'tab' ? ' target="_blank" rel="noopener"' : '') + '>' + it.go + (it.open === 'tab' ? ' ↗' : ' →') + '</a>' : '';
    w.innerHTML =
      '<header class="at-bar"><span class="at-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="at-wtitle">' + it.tag + '</span>' +
      '<button type="button" class="at-x" aria-label="Close ' + it.title + '">×</button></header>' +
      '<div class="at-shot' + (it.pixel ? ' is-pixel' : '') + '"><img src="' + (it.gallery ? it.gallery[0] : it.img) + '" alt="' + it.title + '" loading="lazy"></div>' + gallery +
      '<div class="at-wbody"><h2>' + it.title + '</h2><ul>' + it.points.map(p => '<li>' + p + '</li>').join('') + '</ul>' + link + '</div>';
    w.querySelector('.at-x').addEventListener('click', () => closeWin(it.id));
    w.addEventListener('pointerdown', () => { w.style.zIndex = ++z; });
    w.querySelectorAll('.at-gal button').forEach(g => g.addEventListener('click', () => {
      w.querySelector('.at-shot img').src = g.dataset.src;
      w.querySelectorAll('.at-gal button').forEach(x => x.classList.toggle('is-on', x === g));
    }));
    const go = w.querySelector('.at-go');
    if (go && it.open === 'modal') go.addEventListener('click', e => { e.preventDefault(); window.openPlay(it.href, it.title, !!it.tabs); });
    drag(w);
    layer.appendChild(w);
    return w;
  }
  function place(w, it, nearStar) {
    if (mobile.matches) return;
    const W = map.clientWidth, H = map.clientHeight, ww = w.offsetWidth, wh = w.offsetHeight;
    let left, top;
    if (!nearStar && it.start) { left = it.start.left / 100 * W; top = it.start.top / 100 * H; }
    else {
      const sx = it.x / 100 * W, sy = it.y / 100 * H;
      left = sx + 28 + ww > W - 8 ? sx - ww - 28 : sx + 28;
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
    layer.classList.remove('is-off'); toggle.setAttribute('aria-pressed', 'true'); toggle.querySelector('b').textContent = 'on';
    if (nearStar) w.querySelector('.at-x').focus({ preventScroll: true });
  }
  function closeWin(id) {
    if (!wins[id]) return;
    wins[id].hidden = true;
    stars[id].classList.remove('is-open');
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

  // "Windows" switch: hide all / bring back the ones that were open
  const toggle = document.getElementById('at-toggle');
  toggle.addEventListener('click', () => {
    const off = !layer.classList.toggle('is-off');
    toggle.setAttribute('aria-pressed', String(off));
    toggle.querySelector('b').textContent = off ? 'on' : 'off';
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('.cafe-modal.open, .at-lb.open')) return;
    const top = Object.values(wins).filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (top) top.querySelector('.at-x').click();
  });

  // cursor readout: bearing and range from the centre star
  const readout = document.getElementById('at-readout');
  map.addEventListener('pointermove', e => {
    const r = map.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100 - CENTRE.x, y = (e.clientY - r.top) / r.height * 100 - CENTRE.y;
    const brg = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    readout.textContent = 'BRG ' + String(Math.round(brg)).padStart(3, '0') + '° · RNG ' + (Math.hypot(x, y) / 100).toFixed(2);
  });

  let pending = 0;
  new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(draw); }).observe(map);
  draw();
  if (!mobile.matches) ITEMS.filter(it => it.start).forEach(it => openWin(it, false));
})();

// ── canvas strip: paintings, with a viewer ──────────────────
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
  strip.innerHTML = CANVASES.map((c, i) =>
    '<li><button type="button" data-i="' + i + '"><img src="' + c.src + '" alt="' + c.title + '" loading="lazy"><span><b>' + c.title + '</b><i>' + c.note + '</i></span></button></li>').join('');

  const lb = document.querySelector('.at-lb'), img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
  let at = 0, last = null;
  function show() { img.src = CANVASES[at].src; img.alt = CANVASES[at].title; cap.innerHTML = '<b>' + CANVASES[at].title + '</b> ' + CANVASES[at].note + ' <span>' + (at + 1) + ' / ' + CANVASES.length + '</span>'; }
  function open(i) { at = i; last = document.activeElement; show(); lb.classList.add('open'); lb.querySelector('.at-lb-x').focus(); }
  function close() { lb.classList.remove('open'); if (last) last.focus(); }
  strip.addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(+b.dataset.i); });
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
