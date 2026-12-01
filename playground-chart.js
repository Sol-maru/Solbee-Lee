// Playground chart: an antique star chart, after Bee's reference (a
// printed celestial map: sage paper, curved blue grid, teal engraved
// figures, gold foil stars, letter-spaced blue labels). The plate is a
// cropped corner of a larger chart, so its round edge cuts across it.
// The canvas is drawn once per size (no animation); the project stars are
// HTML links placed by --a / --r, and the readout fills on hover or focus.
// Styles: main.css, "STUDY — ANTIQUE CHART".
(function () {
  const screen = document.querySelector('.rd-screen');
  if (!screen) return;
  const canvas = screen.querySelector('.rd-canvas');
  const ctx = canvas.getContext('2d');
  const blips = [...screen.querySelectorAll('.rd-blip')];

  const INK = '47, 88, 160';        // printed blue
  const TEAL = '52, 150, 160';      // engraved figures

  // seeded random, so the plate looks the same on every visit
  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function star(x, y, r, points, inner) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = i * Math.PI / points - Math.PI / 2, rr = i % 2 ? r * inner : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  function foil(x, y, r) {
    const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#9C7428'); g.addColorStop(.45, '#F2D58C'); g.addColorStop(.6, '#C99A3E'); g.addColorStop(1, '#8A6420');
    return g;
  }

  // a ribbon of engraved hatching along a curve: a body of fine parallel
  // strokes, and a feathered edge of short strokes, like the figures on
  // old star charts
  function engraved(rand, pts, width, angle) {
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
      const dx = q[0] - o[0], dy = q[1] - o[1], len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len, w = width(i / (pts.length - 1));
      left.push([p[0] + nx * w, p[1] + ny * w]); right.push([p[0] - nx * w, p[1] - ny * w]);
    }
    const outline = left.concat(right.reverse());
    ctx.save();
    ctx.beginPath(); outline.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(' + TEAL + ', .42)'; ctx.lineWidth = .8;
    const span = Math.hypot(canvas.width, canvas.height);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let s = -span; s < span; s += 3.2) {
      const j = (rand() - .5) * 1.2;
      ctx.globalAlpha = .55 + rand() * .45;
      ctx.beginPath();
      ctx.moveTo(ca * -span - sa * (s + j), sa * -span + ca * (s + j));
      ctx.lineTo(ca * span - sa * (s + j), sa * span + ca * (s + j));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // stippled shading toward one side
    ctx.fillStyle = 'rgba(' + TEAL + ', .35)';
    for (let i = 0; i < pts.length * 6; i++) {
      const k = Math.floor(rand() * pts.length), p = left[Math.min(k, left.length - 1)];
      ctx.fillRect(p[0] + (rand() - .5) * 18, p[1] + (rand() - .5) * 18, 1, 1);
    }
    ctx.restore();
    // feathered edge
    ctx.strokeStyle = 'rgba(' + TEAL + ', .5)'; ctx.lineWidth = .7;
    outline.forEach(([x, y], i) => {
      if (i % 2) return;
      const a = rand() * Math.PI * 2, l = 2 + rand() * 6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    });
  }
  function curve(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
                u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return out;
  }

  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = screen.clientWidth, H = screen.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rand = seeded(7);

    // paper, with a little grain
    ctx.fillStyle = '#E3E0CF'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 26; i++) {
      ctx.fillStyle = rand() < .5 ? 'rgba(80, 70, 40, .05)' : 'rgba(255, 255, 250, .18)';
      ctx.fillRect(rand() * W, rand() * H, 1, 1);
    }

    // the chart is a big circle; we only see a corner of it
    const cx = W * .7, cy = H * .7, R = Math.hypot(W * .7, H * .7) * .8;   // edge cuts across the top-left corner
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(205, 214, 198, .55)'; ctx.fillRect(0, 0, W, H);       // the chart's sage field

    // curved grid: meridians and parallels of a stereographic net, with
    // both poles off the plate so every line curves
    const fx = W * .48, fy1 = -H * 1.1, fy2 = H * 2.1, mid = (fy1 + fy2) / 2, d = (fy2 - fy1) / 2;
    ctx.strokeStyle = 'rgba(' + INK + ', .62)'; ctx.lineWidth = 1.1;
    for (let th = -75; th <= 75; th += 15) {
      const k = d * Math.tan(th * Math.PI / 180);
      ctx.beginPath(); ctx.arc(fx + k, mid, Math.hypot(k, d), 0, Math.PI * 2); ctx.stroke();
    }
    [-1.6, -1.1, -.75, -.5, -.3, -.14, .14, .3, .5, .75, 1.1, 1.6].forEach(t => {
      const c = mid + d / Math.tanh(t), r = Math.abs(d / Math.sinh(t));
      ctx.beginPath(); ctx.arc(fx, c, r, 0, Math.PI * 2); ctx.stroke();
    });

    // engraved figures (abstract: a long sweeping body, a wing, flowing hair)
    engraved(rand, curve([-W * .1, H * .95], [W * .2, H * .62], [W * .42, H * .82], [W * .7, H * .5], 70), t => (H * .075) * Math.sin(Math.PI * t) * (1 + .35 * Math.sin(t * 17)) + 5, .6);
    engraved(rand, curve([W * .2, H * .2], [W * .3, H * .36], [W * .4, H * .22], [W * .54, H * .38], 50), t => (H * .06) * Math.sin(Math.PI * t) ** .7 * (1 + .4 * Math.sin(t * 23)) + 4, -.5);
    ctx.strokeStyle = 'rgba(' + TEAL + ', .4)'; ctx.lineWidth = .8;
    for (let i = 0; i < 46; i++) {                                                // hair-like strands, right side
      const y0 = H * (.05 + i * .012), sway = 18 + rand() * 30;
      ctx.beginPath();
      ctx.moveTo(W * 1.02, y0);
      ctx.bezierCurveTo(W * .9, y0 + sway, W * .84, y0 + sway * 1.6, W * (.74 + rand() * .06), y0 + sway * 2.6 + H * .12);
      ctx.stroke();
    }
    ctx.restore();

    // the chart's edge: a double ring with a degree scale
    ctx.strokeStyle = 'rgba(' + INK + ', .8)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = .9;
    ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, Math.PI * 2); ctx.stroke();
    for (let deg = 0; deg < 360; deg += 2) {
      const a = deg * Math.PI / 180, long = deg % 10 === 0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * (R + (long ? 16 : 7)), cy + Math.sin(a) * (R + (long ? 16 : 7)));
      ctx.stroke();
      if (deg % 30 === 0) {
        ctx.save();
        ctx.translate(cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30));
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = 'rgba(' + INK + ', .85)';
        ctx.font = '500 12px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(deg) + '°', 0, 0);
        ctx.restore();
      }
    }

    // scattered gold foil stars; a few are eight-pointed bursts
    for (let i = 0; i < Math.round(W * H / 5200); i++) {
      const x = rand() * W, y = rand() * H, big = rand() < .1, r = big ? 7 + rand() * 5 : 1.6 + rand() * 3.4;
      ctx.fillStyle = foil(x, y, r);
      star(x, y, r, big ? 8 : (rand() < .5 ? 5 : 6), big ? .32 : .45);
      ctx.fill();
    }
    // a soft cluster, top centre, like the foil scatter in the photo
    for (let i = 0; i < 40; i++) {
      const x = W * (.35 + rand() * .3), y = H * (.02 + rand() * .14), r = 1.4 + rand() * 3;
      ctx.fillStyle = foil(x, y, r); star(x, y, r, 5, .45); ctx.fill();
    }

    // printed region names
    ctx.fillStyle = 'rgba(' + INK + ', .82)';
    ctx.font = '600 ' + Math.max(11, W * .016) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    [['SINUS', 'IRIDUM', .2, .56], ['MARE', 'INCOGNITUM', .82, .9]].forEach(([a, b, x, y]) => {
      ctx.save(); ctx.translate(W * x, H * y); ctx.rotate(-.06);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
      ctx.fillText(a, 0, 0); ctx.fillText(b, 0, Math.max(14, W * .021));
      ctx.restore();
    });

    // light falloff toward the edges, like a photographed print
    const v = ctx.createRadialGradient(W * .5, H * .45, Math.min(W, H) * .3, W * .5, H * .5, Math.max(W, H) * .8);
    v.addColorStop(0, 'rgba(60, 50, 20, 0)'); v.addColorStop(1, 'rgba(60, 50, 20, .16)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // readout
  const idle = document.getElementById('rd-idle'), detail = document.getElementById('rd-detail');
  const status = document.getElementById('rd-status-text');
  const count = status.textContent;
  function show(b) {
    blips.forEach(x => x.classList.toggle('is-on', x === b));
    const deg = Math.round(parseFloat(getComputedStyle(b).getPropertyValue('--a'))) % 360;
    document.getElementById('rd-img').src = b.dataset.img;
    document.getElementById('rd-meta').textContent = 'No. ' + b.dataset.code + ' · ' + b.dataset.latin + ' · ' + deg + '°';
    document.getElementById('rd-title').textContent = b.dataset.name;
    document.getElementById('rd-tag').textContent = b.dataset.tag;
    document.getElementById('rd-desc').textContent = b.dataset.desc;
    const go = document.getElementById('rd-go');
    go.href = b.getAttribute('href'); go.textContent = b.dataset.go + ' →';
    go.onclick = e => { e.preventDefault(); b.click(); };
    idle.hidden = true; detail.hidden = false;
    status.textContent = 'Entry No. ' + b.dataset.code;
  }
  function release() {
    blips.forEach(x => x.classList.remove('is-on'));
    status.textContent = count;
  }
  blips.forEach(b => {
    b.addEventListener('pointerenter', () => show(b));
    b.addEventListener('focus', () => show(b));
    b.addEventListener('pointerleave', release);
    b.addEventListener('blur', release);
    // labels go to the left of stars on the east side, so they stay on the plate
    const a = parseFloat(getComputedStyle(b).getPropertyValue('--a')) * Math.PI / 180;
    b.classList.toggle('is-west', Math.sin(a) * parseFloat(getComputedStyle(b).getPropertyValue('--r')) > .3);
  });

  let pending = null;
  new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(draw); }).observe(screen);
  if (document.fonts) document.fonts.ready.then(draw);
})();
