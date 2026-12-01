// Home: fair-ticket project list. Clicking a ticket tears it along the
// perforation, the halves fall away, the page fades to navy, then the case
// study opens. Barcodes are drawn here so the markup stays small.
// Styles: main.css, "HOME — FAIR TICKETS". Reduced motion: no tear, just go.
(function () {
  const tickets = [...document.querySelectorAll('.tk')];
  if (!tickets.length) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width: 760px)');   // ticket splits top/bottom on phones

  // barcode stripes (seeded, so each ticket keeps its own code)
  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  tickets.forEach((ticket, i) => {
    const slot = ticket.querySelector('.tk-barcode');
    if (!slot) return;
    const random = seeded(100 + i);
    let x = 0, bars = '';
    while (x < 150) {
      const w = 1 + Math.floor(random() * 3);
      if (random() > .3) bars += '<rect x="' + x + '" y="0" width="' + w + '" height="26"/>';
      x += w + 1 + Math.floor(random() * 2);
    }
    slot.innerHTML = '<svg viewBox="0 0 150 26" preserveAspectRatio="none" focusable="false">' + bars + '</svg>';
  });

  const curtain = document.createElement('div');
  curtain.className = 'tk-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(curtain);

  // ragged edges, different every tear
  function ragged(side) {
    const n = 28, points = [];
    for (let i = 0; i <= n; i++) {
      const depth = (Math.random() * 7).toFixed(1) + 'px';
      const along = (i / n * 100).toFixed(2) + '%';
      if (!stacked.matches) points.push(side === 'main' ? 'calc(100% - ' + depth + ') ' + along : depth + ' ' + along);
      else points.push(side === 'main' ? along + ' calc(100% - ' + depth + ')' : along + ' ' + depth);
    }
    if (!stacked.matches) {
      return side === 'main'
        ? 'polygon(0 0,' + points.join(',') + ',0 100%)'
        : 'polygon(' + points.join(',') + ',100% 100%,100% 0)';
    }
    return side === 'main'
      ? 'polygon(0 0,100% 0,' + points.reverse().join(',') + ')'
      : 'polygon(' + points.join(',') + ',100% 100%,0 100%)';
  }

  function restore(ticket) {
    ticket.classList.remove('is-ripping', 'is-apart');
    ticket.querySelectorAll('.tk-main, .tk-stub').forEach(half => { half.style.clipPath = ''; });
    delete ticket.dataset.busy;
  }

  let leaving = false;
  tickets.forEach(ticket => {
    ticket.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (leaving) return;
      const href = ticket.href;
      if (reduce.matches) { location.href = href; return; }
      leaving = true;
      ticket.dataset.busy = '1';
      ticket.querySelector('.tk-main').style.clipPath = ragged('main');
      ticket.querySelector('.tk-stub').style.clipPath = ragged('stub');
      ticket.classList.add('is-ripping');                          // the tear
      setTimeout(() => ticket.classList.add('is-apart'), 430);       // halves fall away
      setTimeout(() => curtain.classList.add('on'), 650);            // page fades out
      setTimeout(() => { location.href = href; }, 1000);             // case study opens
    });
  });

  // coming back with the browser's Back button: put everything back
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    leaving = false;
    curtain.classList.remove('on');
    tickets.forEach(restore);
  });
})();

// Project names beside the tickets (Nov 24): hovering or focusing a name
// lifts its ticket, the ticket in view marks its name, and clicking a name
// tears that ticket (a modified click just follows the link).
(function () {
  const rows = [...document.querySelectorAll('.tk-row[data-ticket]')];
  const tickets = [...document.querySelectorAll('.tk')];
  if (!rows.length || !tickets.length) return;
  rows.forEach(row => {
    const ticket = tickets[+row.dataset.ticket];
    if (!ticket) return;
    const on = () => ticket.classList.add('is-hot');
    const off = () => ticket.classList.remove('is-hot');
    row.addEventListener('pointerenter', on);
    row.addEventListener('pointerleave', off);
    row.addEventListener('focus', on);
    row.addEventListener('blur', off);
    row.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const r = ticket.getBoundingClientRect();
      const inView = r.top >= 0 && r.bottom <= innerHeight;
      if (!inView) ticket.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => ticket.click(), inView ? 0 : 450);
    });
  });
  // mark the name of the ticket nearest the middle of the screen
  let ticking = false;
  function mark() {
    ticking = false;
    const mid = innerHeight / 2;
    let best = 0, dist = Infinity;
    tickets.forEach((t, i) => {
      const r = t.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
      if (d < dist) { dist = d; best = i; }
    });
    rows.forEach(row => row.classList.toggle('is-current', +row.dataset.ticket === best));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  mark();
})();
