// ATLAS (Dec 2, 2026) — a full-page chart, tilted in 3D, that you can drag
// around and zoom. Everything sits on one big "world" plane:
//   · islands for Product, Play and Graphic work, plus an archipelago of
//     painting islands by medium (Acrylic, Watercolor, Drawing, Ink, Mixed)
//   · stars = projects (open a window); frames = paintings (open the 3D
//     canvas viewer, where works from the same project are grouped)
// Edit ISLANDS / ITEMS / WORKS below. Styles: inline in atlas.html.
(function () {
  const map = document.querySelector('.at-map');
  if (!map) return;
  const view = map.querySelector('.at-view');
  const world = map.querySelector('.at-world');
  const canvas = map.querySelector('.at-canvas');
  const ctx = canvas.getContext('2d');
  const layer = map.querySelector('.at-windows');
  const starsEl = map.querySelector('.at-stars');
  const mobile = matchMedia('(max-width: 820px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the world plane, in pixels
  const WW = 3600, WH = 2250;          // the drawn chart is 2560 × 1600
  const TILT = 0, TURN = 0;             // flat 2D chart (set TILT to lean it back)

  // Bee's drawn chart (IMG_/atlas/atlas-chart.jpg). Each island is a box on
  // it, in % of the chart: [left, top, right, bottom]. The clock sits in the
  // hollow of the crescent in the middle.
  const ISLANDS = {
    product:    { name: 'Product', sub: 'UX · case studies', box: [33.8, 26.6, 59.8, 67.9], seed: 3, lab: [46.64, 27.12], side: 'above' },   // the crescent
    play:       { name: 'Play', sub: 'interactive pieces', box: [15, 24, 33, 54], seed: 8, lab: [24, 27.5], side: 'above' },
    graphic:    { name: 'Graphic', sub: 'illustration · posters · type', box: [63, 5, 94, 32], seed: 5, lab: [86, 31], side: 'below' },
    acrylic:    { name: 'Acrylic', sub: 'paintings', box: [51, 70, 96, 96], seed: 21, art: true, lab: [82.5, 58.56], side: 'above' },
    mixed:      { name: 'Mixed media', sub: 'paintings', box: [64, 37, 80, 58], seed: 26, art: true, lab: [71.88, 37.31], side: 'above' },
    drawing:    { name: 'Drawing', sub: 'observational studio', box: [3, 61, 36, 95], seed: 24, art: true, lab: [11, 64], side: 'above' },
    watercolor: { name: 'Watercolor', sub: 'paintings', box: [53.5, 20.5, 59.5, 27.5], seed: 22, art: true, lab: [56.37, 18.81], side: 'above' },
    ink:        { name: 'Ink', sub: 'calligraphy ink', box: [1, 1, 14, 48], seed: 23, art: true, lab: [5, 46], side: 'below' }   // the long island, top left
  };
  Object.values(ISLANDS).forEach(isl => { isl.x = (isl.box[0] + isl.box[2]) / 2; isl.y = (isl.box[1] + isl.box[3]) / 2; });
  const CENTRE = { x: 1355 / 2560 * 100, y: 825 / 1600 * 100 };   // the clock: centre of the largest empty circle inside the crescent's hollow (Bee's pick)
  const CX = CENTRE.x / 100 * WW, CY = CENTRE.y / 100 * WH;
  const PIECES = {}, BOX = {};
  Object.entries(ISLANDS).forEach(([k, isl]) => {
    const [a, b, c, d] = isl.box.map((v, i) => v / 100 * (i % 2 ? WH : WW));
    BOX[k] = [a, b, c, d];
    PIECES[k] = [[[a, b], [c, b], [c, d], [a, d]]];
  });
  const onIsle = (k, x, y) => inside(PIECES[k][0], x, y);

  // projects: stars that open a window. Stars can also sit in open water.
  const ITEMS = [
    { id: 'nd', main: true, group: 'product', x: 47.46, y: 66.5, title: 'Project ND', tag: 'Web app · Case study', img: 'IMG_/ND/nd-cover.jpg',
      points: ['One homework question at a time, restated in plain words', 'Four-step hints, only when asked', 'Built around my brother; paused by choice'],
      href: 'case_nd.html', go: 'Read the case study', open: 'page' },
    { id: 'vinted', main: true, group: 'product', x: 39.26, y: 34.62, title: 'Vinted Redesign', tag: 'Heuristic evaluation · Case study', img: 'IMG_/UIUX/vinted-cover.jpg',
      points: ['23 usability issues across all ten heuristics', 'Find → Compare → Trust redesigns', 'New sellers described neutrally, never flagged'],
      href: 'case_vinted.html', go: 'Read the case study', open: 'page' },
    { id: 'binari', main: true, group: 'product', x: 39.18, y: 62.31, title: '비나리 and the Jellyfish', tag: 'macOS companions · Case study', img: 'IMG_/eunara/eunara-front.png', pixel: true,
      points: ['An AI partner for catching unfinished thoughts', 'A jellyfish pet with hand-drawn states, no AI', 'Opens from the Dock and never nudges'],
      href: 'case_eunara.html', go: 'Read the case study', open: 'page', onLoad: true },
    { id: 'sweat', main: true, group: 'product', x: 38.01, y: 50.25, title: 'Sweat Pass', tag: 'Phone web app · Case study', img: 'IMG_/sweatpass/sp-cover.jpg',
      points: ['Every workout day fills a coffee cup', '3 cups earn a coffee, 6 a month a bubble tea', 'Goals and rewards you set yourself'],
      href: 'case_sweatpass.html', go: 'Read the case study', open: 'page' },
    { id: 'atlas', group: 'product', x: 54.18, y: 65.25, title: 'Making the Living Atlas', tag: 'Making of · This site', img: 'IMG_/archive-history/s5-current-hero.jpg',
      points: ['Five rebuilds of this portfolio', 'Before-and-afters on navigation, hierarchy and identity', 'A one-minute skim test for the next one'],
      href: 'case_archive.html', go: 'Read it', open: 'page' },

    { id: 'rainy', main: true, group: 'play', x: 24.5, y: 36, title: 'Rainy Cafe', tag: 'Interactive · Ambience', img: 'IMG_/rainy-cafe-thumb.jpg',
      points: ['A rainy study café to sit in', 'Pomodoro timer keeps running between pages', 'Rain on the window, a fireplace, a quiet table'],
      href: 'rainy-cafe.html', go: 'Step inside', open: 'modal', tabs: true, onLoad: true },
    { id: 'still', group: 'play', x: 15.2, y: 51, title: 'Still Water', tag: 'Interactive · Ambience', img: 'IMG_/still-water-thumb.jpg',
      points: ['A pixel-art lake at dusk', 'A plum branch that blooms and lets go', 'Breathing guide and a tunable rain, wind and water mix'],
      href: 'still-water.html', go: 'Step inside', open: 'modal' },
    { id: 'muz', group: 'play', x: 22, y: 50.5, title: 'MuzTime', tag: 'Web app · Interval timer', img: 'IMG_/muztime/muztime-app.jpg',
      points: ['My interval timer, playable here', 'Sound cues and a moving figure for work and rest', 'Workouts kept in a history calendar'],
      href: 'muztime.html', go: 'Step inside', open: 'modal' },
    { id: 'ramen', group: 'play', x: 17.5, y: 43, title: '심해라면 Deep Sea Ramen', tag: 'Game · Pixel art', img: 'IMG_/deep-sea-ramen-thumb.jpg',
      points: ['A ramen stall at the bottom of the sea', 'Boil, time and serve sea-creature customers', 'Shop for toppings and prep them on the board'],
      href: 'deep-sea-ramen/index.html', go: 'Play', open: 'modal' },

    { id: 'book', group: 'graphic', x: 85.27, y: 15.44, title: 'Children’s Book', tag: 'Illustration', img: 'IMG_/GRAPHIC/childrens-book-cover.jpg',
      gallery: ['IMG_/storybook/page-01.jpg', 'IMG_/storybook/page-04.jpg', 'IMG_/storybook/page-07.jpg', 'IMG_/storybook/page-10.jpg'],
      points: ['Illustrated storybook, 12 pages'], href: 'IMG_/childrens-book-storybook-mock-up.pdf', go: 'Open the book', open: 'tab' },
    { id: 'manga', group: 'graphic', x: 82.54, y: 26.06, title: 'Manga Cover Poster', tag: 'Graphic design', img: 'IMG_/GRAPHIC/Cover.jpg',
      points: ['A study in digital drawing'] },
    { id: 'bauhaus', group: 'graphic', x: 75.27, y: 23.88, title: 'Color Theory & Bauhaus', tag: 'Graphic design', img: 'IMG_/GRAPHIC/poster1.png',
      gallery: ['IMG_/GRAPHIC/poster1.png', 'IMG_/GRAPHIC/poster2.png', 'IMG_/GRAPHIC/mood1.jpg', 'IMG_/GRAPHIC/mood2.jpg', 'IMG_/GRAPHIC/mood3.jpg'],
      points: ['Practices in color, after the Bauhaus'] },
    { id: 'letters', group: 'graphic', x: 92.42, y: 15.62, title: 'Letters', tag: 'Typography', img: 'IMG_/GRAPHIC/letter1.png',
      gallery: ['IMG_/GRAPHIC/letter1.png', 'IMG_/GRAPHIC/letter2.png'], points: ['Two design sheets built from the alphabet'] },
    { id: 'water', group: 'graphic', x: 76.52, y: 10.56, title: 'Water', tag: 'Movie poster', img: 'IMG_/GRAPHIC/water.jpg',
      points: ['Poster for my senior-year capstone animation'] }
  ];

  // paintings and drawings. Works from the same project are one entry with
  // several pieces; the viewer lets you flip between them. A piece with
  // `back` is double-sided: turn the canvas around to see the other side.
  // TODO(Bee): the islands are my best guess at each medium; move a work by
  // changing its `isle`.
  const F = 'IMG_/FINE/';
  const WORKS = [
    { id: 'w0736', isle: 'acrylic', x: 88.87, y: 59.5, title: '0736', pieces: [{ src: F + '0736.jpg', title: '0736' }] },
    { id: 'wday', isle: 'acrylic', x: 62.34, y: 84.44, title: 'Day Series', note: 'The quiet rhythms of one day: light, stillness and time passing.',
      pieces: [{ src: F + 'Hind-Light.jpg', title: 'Hind Light' }, { src: F + '@_Noon.jpg', title: '@_Noon' }, { src: F + 'Midnight-Blooms.jpg', title: 'Midnight Blooms' }] },
    { id: 'wflower', isle: 'acrylic', x: 79.57, y: 68.44, title: 'until the last flower', note: 'Nature’s perseverance amid the monochrome of everyday life.',
      pieces: [{ src: F + 'Until-the-last-Flower.jpg', title: 'until the last flower' }] },
    { id: 'wgarden', isle: 'acrylic', x: 72.81, y: 86.0, title: 'gardening', note: 'Personal freedom against conformity, told with butterflies and flowers.',
      pieces: [{ src: F + 'Gardening.jpg', title: 'gardening' }, { src: F + 'gardening_inverted.jpg', title: 'gardening (inverted)' }] },
    { id: 'wstop', isle: 'acrylic', x: 93.28, y: 70.5, title: 'for it to stop', note: 'Pausing the relentless march of time.',
      pieces: [{ src: F + 'for-it-to-stop.jpg', title: 'for it to stop' }] },
    { id: 'wsansu', isle: 'watercolor', x: 54.65, y: 26.94, title: 'sansuhwa', note: 'A homage to Korean sansuhwa, mountain-water painting.',
      pieces: [{ src: F + 'Sansuhwa.jpg', title: 'sansuhwa' }] },
    { id: 'wsat', isle: 'ink', x: 11.68, y: 22.88, title: 'SATURATION 0:100', note: 'Calligraphy ink: life and death, with corals as the symbol.',
      pieces: [{ src: F + 'SATURATION.jpg', title: 'SATURATION 0:100' }] },
    { id: 'wobs', isle: 'drawing', x: 18.55, y: 85.94, title: 'Observational drawing', note: 'Practices from my observational drawing studio.',
      pieces: [8, 9, 10, 11].map(n => ({ src: F + n + '.jpg', title: 'Observational drawing ' + (n - 7) })) },
    { id: 'wneuro', isle: 'mixed', x: 67.19, y: 46.44, title: 'neuro_', note: 'Double-sided: the inner mind map of my neurodivergent brother. Turn it around.',
      pieces: [{ src: F + 'neuro_typical.jpg', back: F + 'neuro_divergent.jpg', title: 'neuro_ (typical / divergent)' }] },
    { id: 'wchoice', isle: 'mixed', x: 78.79, y: 52.62, title: 'choice', note: 'Two hands, a shared choice: Genesis and the forbidden fruit.',
      pieces: [{ src: F + 'Choice.jpg', title: 'choice' }] }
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
  // island radii are in world pixels, centres in % of the world
  // coastlines: many harmonics + bays + a little hand jitter, so they read
  // as surveyed, crooked shores rather than blobs
  function coast(isl, grow, n) {
    const r = seeded(isl.seed); n = n || 460;
    const H = [2, 3, 5, 7, 11, 17, 23, 31, 47, 67, 97].map(h => [h, r() * 6.283, .2 / Math.pow(h, .78) * (.6 + r() * .8)]);
    const bays = Array.from({ length: 3 + (r() * 4 | 0) }, () => [r() * 6.283, .04 + r() * .07, .1 + r() * .22]);
    const capes = Array.from({ length: 2 + (r() * 3 | 0) }, () => [r() * 6.283, .03 + r() * .05, .08 + r() * .14]);
    const jit = Array.from({ length: n }, () => r() - .5), pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      let w = 1;
      H.forEach(([h, p, amp]) => { w += amp * Math.sin(a * h + p); });
      bays.forEach(([a0, wd, dp]) => { const d = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); w -= dp * Math.exp(-(d / wd) * (d / wd)); });
      capes.forEach(([a0, wd, dp]) => { const d = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); w += dp * Math.exp(-(d / wd) * (d / wd)); });
      w += (jit[i] * .4 + jit[(i + 1) % n] * .3 + jit[(i + n - 1) % n] * .3) * .032;
      pts.push([isl.x / 100 * WW + Math.cos(a) * isl.rx * w * grow, isl.y / 100 * WH + Math.sin(a) * isl.ry * w * grow]);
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


  const isles = Object.values(ISLANDS);
  // every star stands on its island: nudge any that fall in the water
  const taken = [];
  function settle(it, k) {
    if (!PIECES[k]) return;
    const ok = (x, y) => onIsle(k, x, y) && [0, 1, 2, 3, 4, 5].every(j => onIsle(k, x + Math.cos(j * 1.047) * 26, y + Math.sin(j * 1.047) * 26)) && taken.every(([a, b]) => Math.hypot(a - x, b - y) > 110);
    let x = it.x / 100 * WW, y = it.y / 100 * WH;
    if (ok(x, y)) { taken.push([x, y]); return; }
    const [a, b, c, d] = BOX[k];
    x = Math.max(a, Math.min(c, x)); y = Math.max(b, Math.min(d, y));
    for (let r = 10; r < 900; r += 10) for (let t = 0; t < 24; t++) {
      const X = x + Math.cos(t / 24 * 6.283) * r, Y = y + Math.sin(t / 24 * 6.283) * r;
      if (ok(X, Y)) { it.x = X / WW * 100; it.y = Y / WH * 100; taken.push([X, Y]); return; }
    }
  }
  const px = (it) => [it.x / 100 * WW, it.y / 100 * WH];

  function draw() {
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      map.classList.add('is-ready');
    };
    img.src = 'IMG_/atlas/atlas-chart-paper.jpg';   // Bee's clean chart (source/atlas-chart-clean.jpeg) with the crescent enlarged 1.2×
  }

  // ── camera: the plane leans back, and you drag it around ────────
  const cam = { x: WW * .47, y: WH * .52, s: 1 };
  let SMIN = .6; const SMAX = 2;
  // the chart is always bigger than the screen: even zoomed out you still pan
  const minS = () => Math.max(map.clientWidth / WW, map.clientHeight / WH);       // locked: zoomed all the way out, the chart still fills the screen edge to edge
  // start fully zoomed out; on a phone, fill the screen's height instead
  // the whole chart can be seen when zoomed out; the first view is close up on the crescent and its clock
  const fit = () => { SMIN = minS(); return Math.min(SMAX, Math.max(SMIN * 1.2, mobile.matches ? map.clientHeight / 1500 : map.clientWidth / 2490)); };
  const home = () => ({ x: CX, y: CY, s: fit() });
  function clamp() {
    cam.s = Math.max(SMIN, Math.min(SMAX, cam.s));
    // keep the chart under the whole screen: the edges never show
    const hw = map.clientWidth / 2 / cam.s, hh = map.clientHeight / 2 / (cam.s * Math.cos(TILT * RAD));
    cam.x = Math.max(Math.min(hw, WW / 2), Math.min(WW - Math.min(hw, WW / 2), cam.x));
    cam.y = Math.max(Math.min(hh, WH / 2), Math.min(WH - Math.min(hh, WH / 2), cam.y));
  }
  let lastInv = null;
  world.style.setProperty('--untilt', -TILT + 'deg');
  world.style.setProperty('--unturn', -TURN + 'deg');
  function apply() {
    clamp();
    world.style.transform = 'translateZ(0) scale(' + cam.s.toFixed(4) + ') translate(' + (-cam.x).toFixed(1) + 'px,' + (-cam.y).toFixed(1) + 'px)';
    // labels and stars stay a readable size as you zoom
    // labels and stars stay a readable size: only update when the zoom changes (not on every pan frame)
    const inv = (1 / Math.pow(cam.s, .75)).toFixed(3);
    if (inv !== lastInv) { lastInv = inv; world.style.setProperty('--inv', inv); }
  }
  const RAD = Math.PI / 180;
  function toWorld(dx, dy) {
    const x = dx / cam.s, y = dy / (cam.s * Math.cos(TILT * RAD)), t = -TURN * RAD;
    return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  }
  let flight = 0;
  function flyTo(tx, ty, ts, ms, ease) {
    cancelAnimationFrame(flight);
    const from = { ...cam }, t0 = performance.now(), dur = reduce ? 0 : (ms || 520);
    const step = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = ease ? ease(k) : 1 - Math.pow(1 - k, 3);
      cam.x = from.x + (tx - from.x) * e; cam.y = from.y + (ty - from.y) * e;
      if (ts) cam.s = from.s + (ts - from.s) * e;
      apply();
      if (k < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
    return new Promise(res => setTimeout(res, dur + 30));
  }

  // drag to pan (with a little glide), wheel or pinch to zoom
  const pts = new Map();
  let pan = null, vel = [0, 0], glideRaf = 0, pinch = null;
  view.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    cancelAnimationFrame(glideRaf); cancelAnimationFrame(flight);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    view.setPointerCapture(e.pointerId);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: cam.s }; pan = null;
    } else { pan = { x: e.clientX, y: e.clientY, t: performance.now() }; vel = [0, 0]; }
    map.classList.add('is-panning');
  });
  view.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      cam.s = pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; apply(); return;
    }
    if (!pan) return;
    const now = performance.now(), [wx, wy] = toWorld(e.clientX - pan.x, e.clientY - pan.y), dt = Math.max(1, now - pan.t);
    cam.x -= wx; cam.y -= wy; apply();
    vel = [wx / dt * 16, wy / dt * 16];
    pan = { x: e.clientX, y: e.clientY, t: now };
  });
  const endPan = e => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size) return;
    map.classList.remove('is-panning');
    if (pan && !reduce && Math.hypot(vel[0], vel[1]) > 1) {
      const glide = () => { vel = [vel[0] * .92, vel[1] * .92]; cam.x -= vel[0]; cam.y -= vel[1]; apply(); if (Math.hypot(vel[0], vel[1]) > .3) glideRaf = requestAnimationFrame(glide); };
      glideRaf = requestAnimationFrame(glide);
    }
    pan = null;
  };
  view.addEventListener('pointerup', endPan);
  view.addEventListener('pointercancel', endPan);
  view.addEventListener('wheel', e => {
    e.preventDefault();
    cancelAnimationFrame(glideRaf);
    if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.5 && e.deltaMode === 0 && Math.abs(e.deltaY) >= 40 || e.deltaMode === 1) {
      cam.s *= Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015));
    } else {
      const [wx, wy] = toWorld(e.deltaX, e.deltaY); cam.x += wx; cam.y += wy;
    }
    apply();
  }, { passive: false });
  view.addEventListener('keydown', e => {
    const step = 60, map2 = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (map2[e.key] && e.target === view) { e.preventDefault(); const [wx, wy] = toWorld(...map2[e.key]); cam.x += wx; cam.y += wy; apply(); }
    if ((e.key === '+' || e.key === '=') && e.target === view) { cam.s *= 1.2; apply(); }
    if (e.key === '-' && e.target === view) { cam.s /= 1.2; apply(); }
  });
  document.getElementById('at-zoom-in').addEventListener('click', () => flyTo(cam.x, cam.y, Math.min(SMAX, cam.s * 1.3), 260));
  document.getElementById('at-zoom-out').addEventListener('click', () => flyTo(cam.x, cam.y, Math.max(SMIN, cam.s / 1.3), 260));
  document.getElementById('at-home').addEventListener('click', () => { const h = home(); flyTo(h.x, h.y, h.s, 600); });

  // ── things standing on the map ─────────────────────────────────
  function stand(el, x, y) {          // x, y in % of the world
    el.style.left = (x / 100 * WW) + 'px'; el.style.top = (y / 100 * WH) + 'px';
    el.classList.add('at-bb');
    starsEl.appendChild(el);
    return el;
  }

  // ── the clock: antique hands, no rim, keeping Eastern time ─────
  const clockEl = map.querySelector('.at-clock');
  clockEl.style.left = CX + 'px'; clockEl.style.top = CY + 'px';
  const timeEl = map.querySelector('.at-time');
  const hands = { h: clockEl.querySelector('.ck-h'), m: clockEl.querySelector('.ck-m'), s: clockEl.querySelector('.ck-s') };
  const est = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false });
  const handA = { h: 0, m: 0, s: 0 }, cur = { h: null, m: null, s: null }, spin = { h: 0, m: 0, s: 0 };
  function readTime() {
    const p = Object.fromEntries(est.formatToParts(new Date()).filter(x => x.type !== 'literal').map(x => [x.type, +x.value]));
    const t = { h: (p.hour % 12) * 30 + p.minute * .5 + p.second / 120, m: p.minute * 6 + p.second * .1, s: p.second * 6 };
    // always turn forwards, even across 12 and 60
    ['h', 'm', 's'].forEach(k => { if (cur[k] === null) { handA[k] = cur[k] = t[k]; return; } let d = ((t[k] - handA[k]) % 360 + 360) % 360; if (d > 300) d -= 360; handA[k] += d; });
    const hm = String(p.hour % 24).padStart(2, '0') + ':' + String(p.minute).padStart(2, '0');
    clockEl.setAttribute('aria-label', 'Eastern time ' + hm);
    timeEl.textContent = hm + ' ET';
  }
  // the hands only animate for a moment after each tick, then the loop sleeps
  let ticking = false;
  function tick() {
    let moving = false;
    ['h', 'm', 's'].forEach(k => {
      if (reduce) cur[k] = handA[k];
      else { spin[k] += (handA[k] - cur[k]) * .28; spin[k] *= .5; cur[k] += spin[k]; }   // a small spring: the tick
      if (Math.abs(handA[k] - cur[k]) < .02 && Math.abs(spin[k]) < .02) { cur[k] = handA[k]; spin[k] = 0; } else moving = true;
      hands[k].style.transform = 'rotate(' + cur[k].toFixed(2) + 'deg)';
    });
    if (moving) requestAnimationFrame(tick); else ticking = false;
  }
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  readTime(); kick();
  setInterval(() => { if (document.hidden) return; readTime(); kick(); }, 1000);

  Object.entries(ISLANDS).forEach(([key, isl]) => {
    const el = document.createElement('p');
    el.className = 'at-isle' + (isl.art ? ' at-isle--art' : '') + (isl.side === 'below' ? ' at-isle--below' : '');
    const n = isl.art ? WORKS.filter(w => w.isle === key).reduce((t, w) => t + w.pieces.length, 0) : 0;
    el.innerHTML = '<i aria-hidden="true"></i><b>' + isl.name + '</b><span>' + (isl.art ? n + (n === 1 ? ' work' : ' works') : isl.sub) + '</span>';
    stand(el, isl.lab[0], isl.lab[1]);   // lab: a point on the island's coast; the dot sits there and the name rises above it (or hangs below)
  });

  const starSVG = '<img class="st" src="IMG_/atlas/star-four-navy.webp" alt="" draggable="false">';
  const sixSVG = '<img class="st" src="IMG_/atlas/star-six.webp" alt="" draggable="false">';
  const artSVG = '<img class="st" src="IMG_/atlas/star-four-navy.webp" alt="" draggable="false">';
  const stars = {};
  ITEMS.forEach(it => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = it.id;
    b.className = 'at-star' + (it.main ? ' is-main' : '') + (it.group === 'product' ? ' lab-left' : '');   // crescent labels point away from the clock
    b.setAttribute('aria-label', it.title + ', open window');
    b.innerHTML = (it.main ? sixSVG : starSVG) + '<span>' + it.title + '</span>';
    b.addEventListener('click', () => { if (b.classList.contains('is-open') && wins[it.id] && !wins[it.id].hidden) { wins[it.id].style.zIndex = ++z; return; } focusOn(it).then(() => snap(b, it)).then(() => openWin(it, true)); });
    stand(b, it.x, it.y);
    stars[it.id] = b;
  });
  async function focusOn(it) {
    if (mobile.matches) return;
    const [x, y] = px(it), mr = map.getBoundingClientRect(), sr = stars[it.id].getBoundingClientRect();
    const sx = sr.left + sr.width / 2 - mr.left, sy = sr.top + sr.height / 2 - mr.top;
    // bring the star to the middle-left, leaving room for its window
    if (sx > mr.width * .3 && sx < mr.width * .6 && sy > mr.height * .3 && sy < mr.height * .72) return;
    return flyTo(x + mr.width * .06 / cam.s, y, null, 460);
  }

  // paintings: small stars too; hovering shows the work (a stack if it's a group)
  const frames = {};
  WORKS.forEach(w => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'at-star is-art' + (w.pieces.length > 1 ? ' is-group' : ''); b.dataset.id = w.id;
    b.setAttribute('aria-label', w.title + (w.pieces.length > 1 ? ', ' + w.pieces.length + ' works' : '') + ', open the canvas');
    b.innerHTML = artSVG + '<span class="at-art-tip"><img src="' + w.pieces[0].src + '" alt="" loading="lazy" draggable="false"><b>' + w.title + (w.pieces.length > 1 ? ' <em>× ' + w.pieces.length + '</em>' : '') + '</b></span>';
    b.addEventListener('click', () => focusOn(w).then(() => snap(b, w)).then(() => openViewer(w, 0)));
    stand(b, w.x, w.y);
    frames[w.id] = b; stars[w.id] = b;
  });

  // ── the snapshot: a targeting reticle locks onto the star, the shutter
  // fires, then the window opens. Readouts are made up from the position.
  const snapEl = map.querySelector('.at-snap');
  const clock = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()] + String(d.getFullYear()).slice(2) + '  ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); };
  const ddm = (v, pos, neg) => { const a = Math.abs(v), d = Math.floor(a); return (v >= 0 ? pos : neg) + ' ' + String(d).padStart(3, '0') + '° ' + ((a - d) * 60).toFixed(3).padStart(6, '0') + '′'; };
  function fix(it) {
    const lat = 48 - it.y / 100 * 14, lon = -96 + it.x / 100 * 30;
    const dx = it.x - CENTRE.x, dy = it.y - CENTRE.y, brg = (Math.atan2(dx, -dy) / RAD + 360) % 360;
    return { lat: ddm(lat, 'N', 'S'), lon: ddm(lon, 'E', 'W'), rng: (Math.hypot(dx * WW, dy * WH) / 100 / 160).toFixed(1), brg: String(Math.round(brg)).padStart(3, '0') };
  }
  function snap(el, it) {
    if (reduce) return Promise.resolve();
    const mr = map.getBoundingClientRect(), r = (el.querySelector('.st') || el).getBoundingClientRect(), f = fix(it);
    snapEl.style.left = (r.left + r.width / 2 - mr.left) + 'px'; snapEl.style.top = (r.top + r.height / 2 - mr.top) + 'px';
    snapEl.querySelector('.at-snap-tgt').innerHTML = 'TGT  ' + it.title + '<br>' + f.lat + '<br>' + f.lon + '<br>RNG ' + f.rng + ' NM   BRG ' + f.brg + '°T';
    snapEl.querySelector('.at-snap-time').textContent = clock();
    snapEl.className = 'at-snap';
    void snapEl.offsetWidth;
    snapEl.classList.add('is-on');
    return new Promise(res => {
      setTimeout(() => { snapEl.classList.add('is-lock'); }, 380);
      setTimeout(res, 620);
      setTimeout(() => { snapEl.classList.add('is-out'); }, 1200);
    });
  }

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
      '<p class="at-meta"></p><div class="at-wbody"><h2>' + it.title + '</h2><ul>' + it.points.map(p => '<li>' + p + '</li>').join('') + '</ul>' + link + '</div>', it.title);
    w.setAttribute('aria-label', it.title);
    w.querySelector('.at-x').addEventListener('click', () => closeWin(it.id));
    w.querySelectorAll('.at-gal button').forEach(g => g.addEventListener('click', () => {
      w.querySelector('.at-shot img').src = g.dataset.src;
      w.querySelectorAll('.at-gal button').forEach(x => x.classList.toggle('is-on', x === g));
    }));
    const go = w.querySelector('.at-go');
    if (go && it.open === 'modal') go.addEventListener('click', e => { e.preventDefault(); window.openPlay(it.href, it.title, !!it.tabs); });
    // the thumbnail opens the project too (Dec 15)
    const shot = w.querySelector('.at-shot');
    if (go && shot) {
      shot.classList.add('is-link');
      shot.setAttribute('role', 'link');
      shot.setAttribute('aria-label', it.go + ': ' + it.title);
      shot.addEventListener('click', () => go.click());
    }
    return w;
  }
  function place(w, it, nearStar) {
    if (mobile.matches) return;
    const W = map.clientWidth, H = map.clientHeight, ww = w.offsetWidth, wh = w.offsetHeight;
    let left, top;
    if (!nearStar && it.start) { left = it.start.left / 100 * W; top = it.start.top / 100 * H; }
    else {
      const mr = map.getBoundingClientRect(), sr = stars[it.id].getBoundingClientRect();
      const lab = stars[it.id].querySelector('span'), lr = lab && getComputedStyle(lab).opacity !== '0' ? lab.getBoundingClientRect() : sr;
      const sy = sr.top + sr.height / 2 - mr.top, rx = Math.max(sr.right, lr.right) - mr.left, lx = Math.min(sr.left, lr.left) - mr.left;
      const cx = sr.left + sr.width / 2 - mr.left, top0 = sr.top - mr.top, bot0 = sr.bottom - mr.top;
      // keep clear of the clock, the index and any window already open
      const labs = Object.values(stars).map(b => b.querySelector('span')).filter(sp => sp && getComputedStyle(sp).opacity !== '0');
      const avoid = [clockEl.getBoundingClientRect(), stars[it.id].getBoundingClientRect()].concat(Object.values(wins).filter(o => o !== w && !o.hidden).map(o => o.getBoundingClientRect()))
        .concat(Object.values(stars).filter(b => b.classList.contains('is-main')).map(b => b.getBoundingClientRect()), labs.map(sp => sp.getBoundingClientRect()))
        .map(r => [r.left - mr.left, r.top - mr.top, r.right - mr.left, r.bottom - mr.top]);
      const hits = (l, t) => avoid.reduce((n, [a, b, c, d]) => n + Math.max(0, Math.min(l + ww, c) - Math.max(l, a)) * Math.max(0, Math.min(t + wh, d) - Math.max(t, b)), 0);
      const away = stars[it.id].classList.contains('lab-left') ? [lx - ww - 20, sy - wh / 2] : [rx + 20, sy - wh / 2];
      const tries = [away, [cx - ww / 2, bot0 + 14], [cx - ww / 2, top0 - wh - 14], [lx - ww - 20, sy - wh / 2], [rx + 20, sy - wh / 2]];
      // plus a ring of spots around the star, so it can tuck into whatever space is free
      for (let k = 0; k < 16; k++) for (const d of [60, 140, 240]) {
        const ang = k / 16 * Math.PI * 2;
        tries.push([cx + Math.cos(ang) * (d + ww / 2) - ww / 2, sy + Math.sin(ang) * (d + wh / 2) - wh / 2]);
      }
      let best = null;
      tries.forEach(([l, t]) => {
        const L = Math.max(8, Math.min(W - ww - 8, l)), T = Math.max(8, Math.min(H - wh - 8, t));
        const near = Math.hypot(L + ww / 2 - cx, T + wh / 2 - sy);
        const cost = hits(L, T) * 4 + near * 40;   // overlap matters most; then stay close to the star
        if (!best || cost < best[2]) best = [L, T, cost];
      });
      left = best[0]; top = best[1];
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
    // the picture can change the window's height once it loads: place it again then
    const pic = w.querySelector('.at-shot img');
    if (pic && !pic.complete) pic.addEventListener('load', () => place(w, it, nearStar), { once: true });
    const f = fix(it), m = w.querySelector('.at-meta');
    if (m) m.innerHTML = '<span>' + f.lat + ' ' + f.lon + '</span><span>' + clock().slice(-8) + '</span>';
    if (nearStar && !reduce) { w.classList.remove('is-snap'); void w.offsetWidth; w.classList.add('is-snap'); }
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
  // the Atlas index sits right of centre, nearer the clock (Dec 15)
  introWin.style.zIndex = ++z;
  const pinIntro = () => {
    introWin.style.left = Math.max(16, Math.min(map.clientWidth - introWin.offsetWidth - 16, map.clientWidth * .6)) + 'px';
    introWin.style.top = Math.max(16, map.clientHeight * .14) + 'px';
  };
  pinIntro(); requestAnimationFrame(pinIntro);

  toggle.addEventListener('click', () => {
    const turningOn = layer.classList.contains('is-off');
    if (turningOn && introWin.hidden) introWin.hidden = false;
    setOn(turningOn);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('.cafe-modal.open, .at-viewer.open')) return;
    const top = Object.values(wins).filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (top) top.querySelector('.at-x').click();
  });

  // cursor coordinates, in the reference's degree format
  const readout = document.getElementById('at-readout');
  const dms = (v, pos, neg) => { const d = Math.abs(v), deg = Math.floor(d), m = Math.floor((d - deg) * 60), s = ((d - deg) * 3600 % 60).toFixed(1); return deg + '° ' + String(m).padStart(2, '0') + '′ ' + s.padStart(4, '0') + '″ ' + (v >= 0 ? pos : neg); };
  let roPending = false;
  map.addEventListener('pointermove', e => {
    if (roPending) return; roPending = true; requestAnimationFrame(() => { roPending = false; });
    const r = map.getBoundingClientRect(), [wx, wy] = toWorld(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height * .55);
    const u = (cam.x + wx) / WW, v = (cam.y + wy) / WH;
    readout.textContent = dms(48 - v * 14, 'N', 'S') + '  /  ' + dms(-96 + u * 30, 'E', 'W');
  });

  draw();
  // opening: start close on the clock, then ease in and out to the first view
  const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  { const h = home(); Object.assign(cam, h); if (!reduce && !mobile.matches) { cam.s = Math.min(SMAX, h.s * 1.6); apply(); setTimeout(() => flyTo(h.x, h.y, h.s, 2200, easeInOut), 300); } else apply(); }
  let lastW = map.clientWidth;
  new ResizeObserver(() => { if (Math.abs(map.clientWidth - lastW) > 40) { lastW = map.clientWidth; cam.s = Math.min(cam.s, SMAX); apply(); } }).observe(map);
  mobile.addEventListener('change', () => { draw(); Object.assign(cam, home()); apply(); });
  // on load: 비나리 and Rainy Cafe open beside their stars once the opening motion settles
  if (!mobile.matches) setTimeout(() => ITEMS.filter(it => it.onLoad).sort((a, b) => (b.id === 'rainy') - (a.id === 'rainy')).forEach((it, i) => setTimeout(() => openWin(it, true), i * 260)), reduce ? 0 : 2300);
  else introWin.hidden = true;
  introWin.style.zIndex = ++z;

  // ── the canvas viewer: one painting at a time as a real stretched
  // canvas you can turn all the way round. Works from the same project are
  // grouped; flip between them with the thumbnails or ← →.
  const viewer = document.querySelector('.at-viewer');
  const vStage = viewer.querySelector('.av-stage');
  const vInfo = viewer.querySelector('.av-info');
  let vWork = null, vAt = 0, vLast = null, ry = 0, rx = 0, vy = 0, vx = 0, vRaf = 0, vDown = null;

  function canvasHTML(p, work) {
    const back = p.back
      ? '<div class="cv-f cv-back cv-back--art"><img src="' + p.back + '" alt="" draggable="false"></div>'
      // stretcher bars with real depth (Dec 15): the fabric sits just behind
      // the painting; the four bars and a cross-brace stand out to the back,
      // the canvas folds over their outer half and is stapled down
      : '<div class="cv-f cv-fabric"></div>' +
        ['t', 'b', 'l', 'r'].map(s => '<i class="cv-bar cv-bar--' + s + '"></i><i class="cv-in cv-in--' + s + '"></i>').join('') +
        '<i class="cv-brace"></i><i class="cv-brace-side cv-brace-side--a"></i><i class="cv-brace-side cv-brace-side--b"></i>' +
        '<span class="cv-label"><b>' + p.title + '</b><i>' + ISLANDS[work.isle].name + '</i><em>Solbee Lee</em></span>';
    return '<div class="cv-obj" style="--img:url(\'' + p.src + '\')">' +
      '<div class="cv-f cv-front"><img src="' + p.src + '" alt="' + p.title + '" draggable="false"></div>' + back +
      '<div class="cv-f cv-r"></div><div class="cv-f cv-l"></div><div class="cv-f cv-t"></div><div class="cv-f cv-b"></div></div>';
  }
  const setTurn = () => { const o = vStage.querySelector('.cv-obj'); if (o) o.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)'; };
  function sizeCanvas() {
    const o = vStage.querySelector('.cv-obj'), img = o && o.querySelector('.cv-front img');
    if (!img) return;
    const ar = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.25;
    const maxW = vStage.clientWidth * .6, maxH = vStage.clientHeight * .66;
    let w = maxW, h = w * ar;
    if (h > maxH) { h = maxH; w = h / ar; }
    o.style.setProperty('--w', Math.round(w) + 'px'); o.style.setProperty('--h', Math.round(h) + 'px');
    const m = Math.min(w, h);
    o.style.setProperty('--d', Math.round(Math.max(22, m * .08)) + 'px');   // thickness
    o.style.setProperty('--e', Math.round(Math.max(16, m * .085)) + 'px');  // stretcher bar width
    o.classList.toggle('is-wide', w > h);                                   // brace runs across the short side
  }
  function showPiece(i, spin) {
    vAt = (i + vWork.pieces.length) % vWork.pieces.length;
    const p = vWork.pieces[vAt];
    vStage.innerHTML = canvasHTML(p, vWork);
    const img = vStage.querySelector('.cv-front img');
    if (img.complete) sizeCanvas(); else img.addEventListener('load', sizeCanvas);
    vInfo.querySelector('.av-piece').textContent = p.title + (vWork.pieces.length > 1 ? '  ·  ' + (vAt + 1) + ' / ' + vWork.pieces.length : '');
    vInfo.querySelectorAll('.av-thumbs button').forEach((b, k) => b.classList.toggle('is-on', k === vAt));
    // it arrives turned away and settles facing you
    cancelAnimationFrame(vRaf);
    rx = -6; ry = spin && !reduce ? -70 : -14; vy = 0; vx = 0; setTurn();
    if (spin && !reduce) {
      const t0 = performance.now();
      const settle = now => { const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3); ry = -70 + 56 * e; setTurn(); if (k < 1) vRaf = requestAnimationFrame(settle); };
      vRaf = requestAnimationFrame(settle);
    }
  }
  function openViewer(work, i) {
    vWork = work; vLast = document.activeElement;
    vInfo.querySelector('.av-medium').textContent = ISLANDS[work.isle].name + (work.pieces.length > 1 ? ' · ' + work.pieces.length + ' works' : '');
    vInfo.querySelector('h2').textContent = work.title;
    vInfo.querySelector('.av-note').textContent = work.note || '';
    vInfo.querySelector('.av-note').hidden = !work.note;
    const thumbs = vInfo.querySelector('.av-thumbs');
    thumbs.innerHTML = work.pieces.length > 1 ? work.pieces.map((p, k) => '<button type="button" aria-label="Show ' + p.title + '"><img src="' + p.src + '" alt=""></button>').join('') : '';
    thumbs.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => showPiece(k, true)));
    viewer.querySelectorAll('.av-prev, .av-next').forEach(b => { b.hidden = work.pieces.length < 2; });
    viewer.classList.add('open'); document.body.classList.add('av-lock');
    showPiece(i || 0, true);
    viewer.querySelector('.av-x').focus();
  }
  function closeViewer() { viewer.classList.remove('open'); document.body.classList.remove('av-lock'); cancelAnimationFrame(vRaf); vStage.innerHTML = ''; if (vLast) vLast.focus({ preventScroll: true }); }
  viewer.querySelector('.av-x').addEventListener('click', closeViewer);
  viewer.querySelector('.av-prev').addEventListener('click', () => showPiece(vAt - 1, true));
  viewer.querySelector('.av-next').addEventListener('click', () => showPiece(vAt + 1, true));
  new ResizeObserver(sizeCanvas).observe(vStage);
  vStage.addEventListener('pointerdown', e => {
    cancelAnimationFrame(vRaf);
    vDown = { x: e.clientX, y: e.clientY, ry, rx, lx: e.clientX, ly: e.clientY };
    vStage.setPointerCapture(e.pointerId); vStage.classList.add('is-turning');
  });
  vStage.addEventListener('pointermove', e => {
    if (!vDown) return;
    ry = vDown.ry + (e.clientX - vDown.x) * .6;
    rx = Math.max(-65, Math.min(65, vDown.rx - (e.clientY - vDown.y) * .4));
    vy = (e.clientX - vDown.lx) * .6; vx = -(e.clientY - vDown.ly) * .4; vDown.lx = e.clientX; vDown.ly = e.clientY;
    setTurn();
  });
  const vUp = () => {
    if (!vDown) return;
    vDown = null; vStage.classList.remove('is-turning');
    if (reduce) return;
    const glide = () => { vy *= .94; vx *= .88; ry += vy; rx = Math.max(-65, Math.min(65, rx + vx)); setTurn(); if (Math.abs(vy) + Math.abs(vx) > .05) vRaf = requestAnimationFrame(glide); };
    vRaf = requestAnimationFrame(glide);
  };
  vStage.addEventListener('pointerup', vUp);
  vStage.addEventListener('pointercancel', vUp);
  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('open')) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') { e.preventDefault(); ry -= 30; setTurn(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); ry += 30; setTurn(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); rx = Math.max(-65, rx - 15); setTurn(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); rx = Math.min(65, rx + 15); setTurn(); }
    else if (e.key === 'PageDown' || e.key === ']') showPiece(vAt + 1, true);
    else if (e.key === 'PageUp' || e.key === '[') showPiece(vAt - 1, true);
  });
  viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
})();
