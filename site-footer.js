// Footer wax seal. A single evergreen wax seal with a lily pressed into
// it sits at the corner of the signature space. Each time the footer
// scrolls into view it is pressed again, at a slightly different angle.
// Styles: main.css, "FOOTER — CONTACT + WAX SEAL".
(function () {
  var pad = document.getElementById('foot-stamp-pad');
  var slot = document.getElementById('foot-stamp-slot');
  if (!pad || !slot || !('IntersectionObserver' in window)) return;

  // The lily: six petals (three behind, three in front), midribs, stamens.
  // Drawn three times — a highlight, a shadow, then the face — so it reads
  // as pressed into the wax rather than printed on it.
  function lilyShapes() {
    var out = '';
    for (var i = 0; i < 3; i++) out += '<path transform="rotate(' + (i * 120 + 60) + ' 60 60)" d="M60 60 C52 51 50 37 60 24 C70 37 68 51 60 60 Z"/>';
    for (var j = 0; j < 3; j++) out += '<path transform="rotate(' + (j * 120) + ' 60 60)" d="M60 60 C50 51 48 34 60 20 C72 34 70 51 60 60 Z"/>';
    return out;
  }
  function lilyLines() {
    var out = '';
    for (var i = 0; i < 6; i++) out += '<path transform="rotate(' + (i * 60) + ' 60 60)" d="M60 56 L60 ' + (i % 2 ? 31 : 27) + '"/>';
    for (var k = 0; k < 6; k++) out += '<path transform="rotate(' + (k * 60 + 30) + ' 60 60)" d="M60 60 Q61 53 60 46"/>';
    return out;
  }
  function seal() {
    // an uneven blob: wax that spread a little further on one side
    var blob = 'M60 6 C74 4 90 10 100 22 C111 33 116 48 113 63 C112 78 104 93 92 102 C80 112 64 116 49 112 C34 110 20 100 13 87 C4 74 3 57 8 43 C12 28 24 16 38 10 C45 7 52 6 60 6 Z';
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<radialGradient id="waxBody" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#3f7a4c"/><stop offset="0.55" stop-color="#23512e"/><stop offset="1" stop-color="#12301b"/></radialGradient>' +
      '<radialGradient id="waxDish" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1c4426"/><stop offset="0.8" stop-color="#245230"/><stop offset="1" stop-color="#2f6a3d"/></radialGradient>' +
      '</defs>' +
      '<path d="' + blob + '" fill="url(#waxBody)"/>' +
      // raised rim catching the light, then the pressed dish
      '<circle cx="60" cy="60" r="43" fill="none" stroke="#5c9a69" stroke-width="2.4" opacity="0.7" transform="translate(-0.8 -0.8)"/>' +
      '<circle cx="60" cy="60" r="43" fill="none" stroke="#0c2414" stroke-width="2.4" opacity="0.6" transform="translate(0.9 0.9)"/>' +
      '<circle cx="60" cy="60" r="42" fill="url(#waxDish)"/>' +
      // lily: highlight, shadow, face
      '<g fill="#6aa877" opacity="0.75" transform="translate(-0.9 -0.9)">' + lilyShapes() + '</g>' +
      '<g fill="#0c2414" opacity="0.7" transform="translate(1 1)">' + lilyShapes() + '</g>' +
      '<g fill="#2f6a3d">' + lilyShapes() + '</g>' +
      '<g fill="none" stroke="#14351d" stroke-width="1.3" stroke-linecap="round">' + lilyLines() + '</g>' +
      '<circle cx="60" cy="60" r="3.2" fill="#14351d"/>' +
      // soft shine on the wax
      '<ellipse cx="40" cy="26" rx="20" ry="8" fill="#fff" opacity="0.12" transform="rotate(-28 40 26)"/>' +
      '</svg>';
  }

  function press() {
    var el = document.createElement('span');
    el.className = 'foot-stamp foot-seal';
    el.innerHTML = seal();
    el.style.setProperty('--rot', (Math.random() * 24 - 12).toFixed(1) + 'deg');
    slot.innerHTML = '';          // only ever one seal
    slot.appendChild(el);
  }

  var inside = false;
  new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !inside) { inside = true; press(); }
      else if (!entry.isIntersecting) { inside = false; }
    });
  }, { threshold: 0.5 }).observe(pad);
})();
