// Playground radar: draws the screen (rings, bearings, sweep, clutter),
// lights each blip as the sweep passes, and fills the readout when a blip
// is hovered or focused. Blips are placed in CSS from --a (bearing) and
// --r (range). Styles: main.css, "STUDY — RADAR".
(function () {
  const screen = document.querySelector('.rd-screen');
  if (!screen) return;
  const canvas = screen.querySelector('.rd-canvas');
  const ctx = canvas.getContext('2d');
  const blips = [...screen.querySelectorAll('.rd-blip')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PERIOD = 7000;                       // one sweep, ms
  let size = 0, dpr = 1, held = null;

  // bearing of each blip, in radians, clockwise from north
  const bearing = b => parseFloat(getComputedStyle(b).getPropertyValue('--a')) * Math.PI / 180;

  // radar clutter: faint specks that come and go
  const clutter = Array.from({ length: 70 }, () => ({
    a: Math.random() * Math.PI * 2, r: .12 + Math.random() * .86, s: Math.random() < .2 ? 2 : 1, t: Math.random()
  }));

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    size = screen.clientWidth;
    canvas.width = canvas.height = Math.round(size * dpr);
    canvas.style.width = canvas.style.height = size + 'px';
  }

  function draw(now) {
    const c = size / 2, R = c * .96;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    // screen
    const bg = ctx.createRadialGradient(c, c, 0, c, c, R);
    bg.addColorStop(0, '#0d2333'); bg.addColorStop(1, '#06121c');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    // range rings
    ctx.strokeStyle = 'rgba(157, 195, 219, .32)'; ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(c, c, R * i / 4, 0, Math.PI * 2); ctx.stroke(); }
    // cross hairs
    ctx.strokeStyle = 'rgba(157, 195, 219, .18)';
    ctx.beginPath(); ctx.moveTo(c - R, c); ctx.lineTo(c + R, c); ctx.moveTo(c, c - R); ctx.lineTo(c, c + R); ctx.stroke();
    // bearing ticks every 10°, longer every 30°
    for (let d = 0; d < 360; d += 10) {
      const a = d * Math.PI / 180 - Math.PI / 2, long = d % 30 === 0;
      ctx.strokeStyle = long ? 'rgba(157, 195, 219, .6)' : 'rgba(157, 195, 219, .3)';
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * R, c + Math.sin(a) * R);
      ctx.lineTo(c + Math.cos(a) * (R - (long ? 10 : 5)), c + Math.sin(a) * (R - (long ? 10 : 5)));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(157, 195, 219, .75)';
    ctx.font = '500 ' + Math.max(9, size * .02) + 'px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['000', 0], ['090', 90], ['180', 180], ['270', 270]].forEach(([t, d]) => {
      const a = d * Math.PI / 180 - Math.PI / 2;
      ctx.fillText(t, c + Math.cos(a) * (R - 22), c + Math.sin(a) * (R - 22));
    });
    // dotted constellation line through the contacts, like a plotted course
    const pts = blips.map(b => {
      const a = bearing(b) - Math.PI / 2, r = parseFloat(getComputedStyle(b).getPropertyValue('--r')) * R;
      return [c + Math.cos(a) * r, c + Math.sin(a) * r];
    });
    ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(232, 200, 115, .35)';
    ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.setLineDash([]);

    // sweep
    const sweep = calm.matches ? Math.PI * .25 : (now % PERIOD) / PERIOD * Math.PI * 2;
    const start = sweep - Math.PI / 2;
    if (ctx.createConicGradient) {
      const g = ctx.createConicGradient(start - .9, c, c);
      g.addColorStop(0, 'rgba(111, 211, 245, 0)');
      g.addColorStop(.9 / (Math.PI * 2), 'rgba(111, 211, 245, .28)');
      g.addColorStop(.9 / (Math.PI * 2) + .0001, 'rgba(111, 211, 245, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, R, start - .9, start); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(160, 230, 255, .85)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(start) * R, c + Math.sin(start) * R); ctx.stroke();

    // clutter, brightest just behind the sweep
    clutter.forEach(p => {
      let behind = (sweep - p.a) % (Math.PI * 2); if (behind < 0) behind += Math.PI * 2;
      const glow = calm.matches ? .25 : Math.max(0, 1 - behind / 2.2) * (.4 + .6 * p.t);
      if (glow < .03) return;
      const a = p.a - Math.PI / 2;
      ctx.fillStyle = 'rgba(140, 220, 245,' + (glow * .7).toFixed(3) + ')';
      ctx.fillRect(c + Math.cos(a) * p.r * R, c + Math.sin(a) * p.r * R, p.s, p.s);
    });

    // blips light up as the sweep passes, then fade
    blips.forEach(b => {
      let behind = (sweep - bearing(b)) % (Math.PI * 2); if (behind < 0) behind += Math.PI * 2;
      const glow = calm.matches ? 1 : Math.max(.28, 1 - behind / (Math.PI * 1.4));
      b.style.setProperty('--glow', glow.toFixed(3));
    });
    if (!calm.matches) requestAnimationFrame(draw);
  }

  // readout
  const idle = document.getElementById('rd-idle'), detail = document.getElementById('rd-detail');
  const status = document.getElementById('rd-status-text');
  function show(b) {
    held = b;
    blips.forEach(x => x.classList.toggle('is-on', x === b));
    screen.classList.add('has-target');
    const deg = Math.round(parseFloat(getComputedStyle(b).getPropertyValue('--a'))) % 360;
    const range = parseFloat(getComputedStyle(b).getPropertyValue('--r'));
    document.getElementById('rd-img').src = b.dataset.img;
    document.getElementById('rd-meta').textContent = b.dataset.code + ' · BRG ' + String(deg).padStart(3, '0') + '° · RNG ' + range.toFixed(2);
    document.getElementById('rd-title').textContent = b.dataset.name;
    document.getElementById('rd-tag').textContent = b.dataset.tag;
    document.getElementById('rd-desc').textContent = b.dataset.desc;
    const go = document.getElementById('rd-go');
    go.href = b.getAttribute('href'); go.textContent = b.dataset.go + ' →';
    go.onclick = e => { e.preventDefault(); b.click(); };
    idle.hidden = true; detail.hidden = false;
    status.textContent = 'Contact locked · ' + b.dataset.code;
  }
  function release() {
    held = null;
    blips.forEach(x => x.classList.remove('is-on'));
    screen.classList.remove('has-target');
    status.textContent = 'Tracking · ' + blips.length + ' contacts';
  }
  blips.forEach(b => {
    b.addEventListener('pointerenter', () => show(b));
    b.addEventListener('focus', () => show(b));
    b.addEventListener('pointerleave', release);
    b.addEventListener('blur', release);
  });
  // the readout keeps the last contact visible after the pointer leaves,
  // so its link stays reachable

  // contacts far to the east label themselves on the left, so names stay on screen
  blips.forEach(b => {
    const a = bearing(b), r = parseFloat(getComputedStyle(b).getPropertyValue('--r'));
    b.classList.toggle('is-west', Math.sin(a) * r > .3);
  });

  new ResizeObserver(() => { resize(); if (calm.matches) draw(0); }).observe(screen);
  resize();
  requestAnimationFrame(draw);
  calm.addEventListener('change', () => requestAnimationFrame(draw));
})();
