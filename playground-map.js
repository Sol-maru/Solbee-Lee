// Playground: a nautical-style chart where each side project is a gold star.
// The points are real links in study.html (.pg-pt, positioned by --x / --y);
// this script only draws the chart behind them and the stars on them.
// Styles: main.css, "STUDY — PLAYGROUND CHART".
(function () {
  const svg = document.getElementById('pg-chart');
  const points = [...document.querySelectorAll('.pg-pt')];
  if (!svg || !points.length) return;

  const VW = 1200, VH = 600;
  const NS = 'http://www.w3.org/2000/svg';

  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const random = seeded(7);

  // smooth closed blob (Catmull-Rom to Bezier)
  function blob(cx, cy, r, seed) {
    const rr = seeded(seed), n = 14, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rad = r * (1 + (rr() - .5) * .55);
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * .82]);
    }
    let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' '
        + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' '
        + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  function star(cx, cy, R, r, n) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n - Math.PI / 2, rad = i % 2 ? r : R;
      out.push((cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return out.join(' ');
  }

  // compass rose (same drawing as the home hero's, simplified)
  function rose() {
    let s = '<circle r="118" fill="none" stroke="currentColor" stroke-width="1" opacity=".7"/><circle r="108" fill="none" stroke="currentColor" stroke-width=".6" opacity=".45"/>';
    for (let i = 0; i < 72; i++) {
      const a = i * 5 * Math.PI / 180, l = i % 18 === 0 ? 14 : (i % 6 === 0 ? 9 : 4.5);
      s += '<line x1="' + (Math.sin(a) * 118).toFixed(1) + '" y1="' + (-Math.cos(a) * 118).toFixed(1) + '" x2="' + (Math.sin(a) * (118 - l)).toFixed(1) + '" y2="' + (-Math.cos(a) * (118 - l)).toFixed(1) + '" stroke="currentColor" stroke-width=".7" opacity=".6"/>';
    }
    for (let k = 0; k < 8; k++) {
      const L = k % 2 === 0 ? 102 : 66, a = k * Math.PI / 4, ir = 18;
      const f = n => n.toFixed(1);
      const tip = f(Math.sin(a) * L) + ',' + f(-Math.cos(a) * L);
      const p1 = f(Math.sin(a - Math.PI / 8) * ir) + ',' + f(-Math.cos(a - Math.PI / 8) * ir);
      const p2 = f(Math.sin(a + Math.PI / 8) * ir) + ',' + f(-Math.cos(a + Math.PI / 8) * ir);
      s += '<polygon points="0,0 ' + tip + ' ' + p1 + '" fill="currentColor" opacity=".92"/><polygon points="0,0 ' + tip + ' ' + p2 + '" fill="none" stroke="currentColor" stroke-width=".9"/>';
    }
    s += '<g font-family="\'Cormorant Garamond\',Georgia,serif" text-anchor="middle" dominant-baseline="central" fill="currentColor">'
      + '<text x="0" y="-134" font-size="28" font-weight="600">N</text>'
      + '<text x="134" y="0" font-size="18">E</text><text x="0" y="134" font-size="18">S</text><text x="-134" y="0" font-size="18">W</text></g>';
    return s;
  }

  // where the real points are (percent of the map -> chart units)
  const spots = points.map(p => ({
    x: parseFloat(p.style.getPropertyValue('--x')) / 100 * VW,
    y: parseFloat(p.style.getPropertyValue('--y')) / 100 * VH,
  }));
  // each point gets an island; a few unlabelled islets keep the sea from looking empty
  const islands = spots.map((s, i) => ({ x: s.x + (i % 2 ? 14 : -10), y: s.y + 6, r: 82 + i * 12, seed: 3 + i * 9 }))
    .concat([{ x: 118, y: 470, r: 52, seed: 61 }, { x: 1080, y: 470, r: 60, seed: 77 }, { x: 560, y: 150, r: 40, seed: 91 }]);

  let s = '<defs>'
    + '<linearGradient id="pg-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EDCF84"/><stop offset="1" stop-color="#B07F22"/></linearGradient>'
    + '<filter id="pg-grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .18  0 0 0 0 .28  0 0 0 .09 0"/></filter>'
    + '</defs>'
    + '<rect width="' + VW + '" height="' + VH + '" fill="#EFE9D5"/><rect width="' + VW + '" height="' + VH + '" filter="url(#pg-grain)"/>';

  // graticule
  for (let i = 0; i <= 10; i++) { const x = i * 120, b = (i % 2 ? 1 : -1) * 14; s += '<path d="M' + x + ',0 Q' + (x + b) + ',300 ' + x + ',600" fill="none" stroke="#2A5C82" stroke-width=".8" opacity=".32"/>'; }
  for (let j = 0; j <= 5; j++) { const y = j * 120, b = (j % 2 ? 1 : -1) * 16; s += '<path d="M0,' + y + ' Q600,' + (y + b) + ' 1200,' + y + '" fill="none" stroke="#2A5C82" stroke-width=".8" opacity=".32"/>'; }

  // rhumb lines from two roses
  [[1070, 124, 16, .22], [300, 560, 12, .12]].forEach(([cx, cy, n, o]) => {
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n;
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.sin(a) * 1700).toFixed(0) + '" y2="' + (cy - Math.cos(a) * 1700).toFixed(0) + '" stroke="#0B1E2D" stroke-width=".55" opacity="' + o + '"/>';
    }
  });

  // islands, shoal rings, contour hatching
  const paths = islands.map(o => blob(o.x, o.y, o.r, o.seed));
  paths.forEach(d => [46, 30, 15].forEach((w, i) => { s += '<path d="' + d + '" fill="none" stroke="#2A5C82" stroke-width="' + w + '" stroke-linejoin="round" opacity="' + [.05, .07, .11][i] + '"/>'; }));
  paths.forEach(d => { s += '<path d="' + d + '" fill="#F7F3E6" stroke="#0B1E2D" stroke-width="1.4" stroke-linejoin="round"/>'; });
  islands.forEach(o => [.62, .34].forEach((k, i) => { s += '<path d="' + blob(o.x, o.y, o.r * k, o.seed) + '" fill="none" stroke="#0B1E2D" stroke-width=".7" opacity="' + [.28, .2][i] + '"/>'; }));

  // soundings (depth numbers), kept off islands, labels, cartouche and rose
  const placed = [];
  for (let i = 0; i < 160; i++) {
    const x = 40 + random() * (VW - 80), y = 30 + random() * (VH - 60);
    if (x < 370 && y < 120) continue;
    if (Math.hypot(x - 1070, y - 124) < 120) continue;
    if (islands.some(o => Math.hypot((x - o.x) / (o.r * 1.2), (y - o.y) / (o.r * 1.0)) < 1)) continue;
    if (spots.some(p => Math.hypot(x - p.x, y - p.y) < 60)) continue;
    if (y > 540 && x > 300 && x < 900) continue;
    if (placed.some(q => Math.hypot(x - q[0], (y - q[1]) * 1.6) < 30)) continue;   // never let two numbers touch
    placed.push([x, y]);
    s += '<text x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '" font-size="' + (8 + random() * 3).toFixed(1) + '" font-style="italic" fill="#0B1E2D" opacity="' + (.35 + random() * .3).toFixed(2) + '">' + Math.floor(random() * 90 + 4) + '</text>';
  }
  // gold foil specks
  for (let i = 0; i < 44; i++) {
    const x = random() * VW, y = random() * VH, R = 2 + random() * 3.2;
    s += '<polygon points="' + star(x, y, R, R * .38, 4) + '" fill="url(#pg-gold)" opacity="' + (.55 + random() * .4).toFixed(2) + '"/>';
  }

  s += '<g transform="translate(1070 124) scale(.5)" style="color:#0B1E2D">' + rose() + '</g>';
  s += '<g transform="translate(44 36)" font-family="\'Cormorant Garamond\',Georgia,serif"><rect width="300" height="70" fill="#F7F3E6" stroke="#0B1E2D" stroke-width="1.2"/><rect x="5" y="5" width="290" height="60" fill="none" stroke="#0B1E2D" stroke-width=".6"/>'
    + '<text x="150" y="34" text-anchor="middle" font-size="22" font-weight="600" letter-spacing="7" fill="#0B1E2D">PLAYGROUND</text>'
    + '<text x="150" y="54" text-anchor="middle" font-size="13" font-style="italic" fill="#2A5C82">a chart of side projects</text></g>'
    + '<path id="pg-arc" d="M330,566 Q600,528 870,566" fill="none"/>'
    + '<text font-family="\'Cormorant Garamond\',Georgia,serif" font-size="15" letter-spacing="9" fill="#2A5C82" opacity=".65"><textPath href="#pg-arc" startOffset="50%" text-anchor="middle">THE SEA OF SMALL EXPERIMENTS</textPath></text>';

  svg.innerHTML = s;

  // the gold star on each point (HTML anchors sit above the chart)
  points.forEach(point => {
    const holder = point.querySelector('.pg-star');
    if (!holder) return;
    holder.innerHTML = '<circle class="pg-halo" r="19"/>'
      + '<polygon points="' + star(0, 0, 15, 5.2, 8) + '" fill="url(#pg-gold)" stroke="#8A6118" stroke-width=".6"/>'
      + '<circle r="1.8" fill="#FFF6D8"/>';
  });
})();
