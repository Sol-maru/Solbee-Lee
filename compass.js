const compass = document.querySelector('.compass');
const pointerMode = matchMedia('(any-pointer: fine) and (forced-colors: none)');
const controlSelector = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"]';
let pointer;

function updateCompass() {
  if (!pointer) return;
  const { x, y } = pointer;
  let closest = Infinity;
  let heading = null;

  for (const control of document.querySelectorAll(controlSelector)) {
    if (control.closest('[inert], [aria-disabled="true"]') || control.matches(':disabled')) continue;
    if (getComputedStyle(control).visibility !== 'visible') continue;
    const rect = control.getBoundingClientRect();
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const right = Math.min(innerWidth, rect.right);
    const bottom = Math.min(innerHeight, rect.bottom);
    if (left >= right || top >= bottom) continue;
    const dx = Math.max(left - x, 0, x - right);
    const dy = Math.max(top - y, 0, y - bottom);
    const distance = dx * dx + dy * dy;
    if (distance >= closest) continue;
    closest = distance;
    const targetX = (left + right) / 2 - x;
    const targetY = (top + bottom) / 2 - y;
    heading = targetX || targetY ? Math.atan2(targetX, -targetY) : null;
  }

  if (heading !== null) compass.style.setProperty('--heading', heading + 'rad');
  compass.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  document.documentElement.classList.add('has-compass');
}

function hideCompass() {
  pointer = null;
  document.documentElement.classList.remove('has-compass');
}

window.addEventListener('pointermove', event => {
  if (!pointerMode.matches || event.pointerType !== 'mouse') {
    hideCompass();
    return;
  }
  pointer = { x: event.clientX, y: event.clientY };
  updateCompass();
}, { passive: true });
document.documentElement.addEventListener('pointerleave', hideCompass);
window.addEventListener('pointercancel', hideCompass);
window.addEventListener('blur', hideCompass);
window.addEventListener('keydown', hideCompass);
window.addEventListener('scroll', updateCompass, { passive: true, capture: true });
window.addEventListener('resize', updateCompass);
pointerMode.addEventListener('change', hideCompass);
