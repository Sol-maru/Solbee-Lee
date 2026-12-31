// Contents rail for case-study pages. Reads every section label
// ("01 — Why I Built This"), builds a sticky list down the left side,
// and marks the section currently being read. Styles: main.css,
// "CASE STUDIES — CONTENTS RAIL".
(function () {
  var container = document.querySelector('.page-case .archive-container');
  var labels = document.querySelectorAll('.page-case .archive-section > .archive-section-label');
  if (!container || labels.length < 3) return;

  var nav = document.createElement('nav');
  nav.className = 'case-toc';
  nav.setAttribute('aria-label', 'Contents');
  var heading = document.createElement('p');
  heading.className = 'case-toc-title';
  heading.textContent = 'Contents';
  var list = document.createElement('ol');
  // Back link (Dec 14): a copy sits above "Contents"; the one in the hero
  // is hidden on wide screens (main.css), where this rail shows.
  var heroBack = document.getElementById('case-back-link');
  if (heroBack) {
    var back = heroBack.cloneNode(true);
    back.removeAttribute('id');
    back.className = 'case-toc-back';
    nav.appendChild(back);
  }
  nav.appendChild(heading);
  // Depth rail (Dec 14): a ring at the top, a rope paid out
  // behind the anchor, and the anchor sinking as you read. The anchor
  // lines up with the section being read.
  var body = document.createElement('div');
  body.className = 'case-toc-body';
  var rail = document.createElement('div');
  rail.className = 'case-toc-rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<span class="ctr-ring"></span>' +
    '<span class="ctr-line"></span><span class="ctr-rope"></span>' +
    '<img class="ctr-anchor" src="IMG_/anchor-small.webp" alt="" draggable="false">';
  body.appendChild(rail);
  body.appendChild(list);
  nav.appendChild(body);

  var items = [];
  Array.prototype.forEach.call(labels, function (label, i) {
    var section = label.parentNode;
    if (!section.id) section.id = 'section-' + (i + 1);
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + section.id;
    // Drop the "01 — " prefix; the list order already carries it.
    a.textContent = label.textContent.replace(/^\s*\d+\s*[—–-]\s*/, '').trim();
    li.appendChild(a);
    list.appendChild(li);
    items.push({ section: section, link: a });
  });

  container.insertBefore(nav, container.firstChild);
  document.body.classList.add('has-toc');

  // each row is as tall as its share of the page, so a long section is a
  // long stretch of rope (like a depth gauge)
  function sizeRows() {
    var hs = items.map(function (item, i) {
      var top = item.section.getBoundingClientRect().top;
      var next = i + 1 < items.length ? items[i + 1].section.getBoundingClientRect().top : container.getBoundingClientRect().bottom;
      return Math.max(1, next - top);
    });
    var total = hs.reduce(function (a, b) { return a + b; }, 0);
    var room = Math.min(window.innerHeight * 0.58, 560);
    items.forEach(function (item, i) {
      item.link.parentNode.style.minHeight = Math.max(30, hs[i] / total * room).toFixed(0) + 'px';
    });
  }
  sizeRows();
  window.addEventListener('load', function () { sizeRows(); update(); });
  window.addEventListener('resize', sizeRows);
  var rope = rail.querySelector('.ctr-rope');
  var anchor = rail.querySelector('.ctr-anchor');
  var ticking = false;
  function update() {
    ticking = false;
    var line = window.innerHeight * 0.35;
    var current = 0;
    items.forEach(function (item, i) {
      if (item.section.getBoundingClientRect().top <= line) current = i;
    });
    // how far into the current section, 0..1 (the last one runs to the page end)
    var top = items[current].section.getBoundingClientRect().top;
    var end = current + 1 < items.length ? items[current + 1].section.getBoundingClientRect().top
      : container.getBoundingClientRect().bottom - window.innerHeight + line;
    var f = Math.max(0, Math.min(1, (line - top) / Math.max(1, end - top)));
    if (items[0].section.getBoundingClientRect().top > line) f = 0;
    // anchor y: from this item's row towards the next one (or the rail's end)
    var railBox = rail.getBoundingClientRect();
    var rowY = function (i) { var r = items[i].link.getBoundingClientRect(); return r.top + r.height / 2 - railBox.top - 8; };
    var y0 = rowY(current), y1 = current + 1 < items.length ? rowY(current + 1) : railBox.height - 40;
    var before = items[0].section.getBoundingClientRect().top > line;
    var y = before ? 0 : y0 + (y1 - y0) * f;
    anchor.style.transform = 'translate(-50%, ' + y.toFixed(1) + 'px)';
    rope.style.height = Math.max(0, y).toFixed(1) + 'px';
    nav.classList.toggle('is-sinking', y > 2);
    items.forEach(function (item, i) {
      item.link.classList.toggle('is-current', i === current);
      if (i === current) item.link.setAttribute('aria-current', 'true');
      else item.link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
