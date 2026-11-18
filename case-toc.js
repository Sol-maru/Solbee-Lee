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
  nav.appendChild(heading);
  nav.appendChild(list);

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

  var ticking = false;
  function update() {
    ticking = false;
    var line = window.innerHeight * 0.35;
    var current = 0;
    items.forEach(function (item, i) {
      if (item.section.getBoundingClientRect().top <= line) current = i;
    });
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
