// Compass cursor (all pages since Dec 15): a small compass needle follows
// the mouse and points at the nearest link or button. Mouse/trackpad only;
// touch and keyboard users keep the normal pointer. Styles: main.css,
// "Compass cursor". The needle element is made here if a page lacks it.
(function () {
  let compass = document.querySelector('.compass');
  if (!compass) {
    compass = document.createElement('span');
    compass.className = 'compass';
    compass.setAttribute('aria-hidden', 'true');
    compass.innerHTML = '<span></span>';
    document.body.appendChild(compass);
  }
  const pointerMode = matchMedia('(any-pointer: fine) and (forced-colors: none)');
  const controlSelector = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], .at-star';
  let pointer = null, queued = false, controls = [], stale = true;

  // the list of controls is cached and refreshed when the page changes
  new MutationObserver(() => { stale = true; }).observe(document.body, { childList: true, subtree: true });

  function update() {
    queued = false;
    if (!pointer) return;
    if (stale) { controls = [...document.querySelectorAll(controlSelector)]; stale = false; }
    const { x, y } = pointer;
    let closest = Infinity, heading = null;
    for (const control of controls) {
      const rect = control.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;                       // hidden
      const left = Math.max(0, rect.left), top = Math.max(0, rect.top);
      const right = Math.min(innerWidth, rect.right), bottom = Math.min(innerHeight, rect.bottom);
      if (left >= right || top >= bottom) continue;                      // off screen
      const dx = Math.max(left - x, 0, x - right), dy = Math.max(top - y, 0, y - bottom);
      const distance = dx * dx + dy * dy;
      if (distance >= closest) continue;
      if (control.closest('[inert], [aria-disabled="true"], [hidden]') || control.disabled) continue;
      closest = distance;
      const tx = (left + right) / 2 - x, ty = (top + bottom) / 2 - y;
      heading = tx || ty ? Math.atan2(tx, -ty) : null;
    }
    if (heading !== null) compass.style.setProperty('--heading', heading + 'rad');
    compass.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    document.documentElement.classList.add('has-compass');
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  function hide() { pointer = null; document.documentElement.classList.remove('has-compass'); }

  addEventListener('pointermove', e => {
    if (!pointerMode.matches || e.pointerType !== 'mouse') return hide();
    pointer = { x: e.clientX, y: e.clientY };
    request();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  addEventListener('pointercancel', hide);
  addEventListener('blur', hide);
  addEventListener('keydown', hide);
  addEventListener('scroll', request, { passive: true, capture: true });
  addEventListener('resize', request);
  pointerMode.addEventListener('change', hide);
})();
