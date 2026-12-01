const water = document.querySelector('.water');
const context = water.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function random(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Ordered (Bayer 4x4) dither thresholds, shared by the sprites and the water.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const quantise = (value, steps, x, y) => Math.max(0, Math.min(1, Math.floor(value * steps + dither(x, y)) / steps));

// Each sprite is painted at its native pixel resolution before being scaled up.
// A full-moon jellyfish seen from slightly above: a tall, round dome bell
// shaded like a sphere (lighter top left, darker underside), a soft lighter
// rim, and the four horseshoe gonads showing faintly through the bell.
function jellyfish(radius, tilt, seed) {
  const sprite = document.createElement('canvas');
  sprite.width = radius * 5;
  sprite.height = radius * 5;
  const brush = sprite.getContext('2d');
  const center = sprite.width / 2;
  const top = radius * 1.45;

  brush.translate(center, top);
  brush.rotate(tilt);

  const above = radius * .96;
  const below = radius * .8;
  const lift = Math.ceil(above) + 2;
  const color = brush.createImageData(radius * 2 + 5, lift + Math.ceil(below) + 3);
  const turn = random(seed) * Math.PI / 2;
  for (let row = 0; row < color.height; row++) {
    for (let col = 0; col < color.width; col++) {
      const x = (col - radius - 2) / radius;
      const y = (row - lift) / (row < lift ? above : below);
      const distance = Math.hypot(x, y);
      if (distance >= 1) continue;

      // Sphere shading: light from the upper left, the underside in shadow.
      const z = Math.sqrt(1 - distance * distance);
      const facing = Math.max(0, -.48 * x - .56 * y + .67 * z);
      const shadow = y > 0 ? 1 - .45 * y : 1;
      const rim = Math.exp(-((distance - .93) ** 2) / .004);

      // Gonads: soft horseshoes, strongest on their outer side and fading
      // toward the centre so they read as shapes seen through the bell.
      let gonads = 0;
      for (let lobe = 0; lobe < 4; lobe++) {
        const angle = turn + Math.PI / 4 + lobe * Math.PI / 2;
        const gx = Math.cos(angle) * .4, gy = Math.sin(angle) * .4;
        const dx = x - gx, dy = y - gy, d = Math.hypot(dx, dy) || 1e-6;
        const outward = (1 + (dx * gx + dy * gy) / (d * .4)) / 2;
        gonads += Math.exp(-((d - .14) ** 2) / .005) * (.25 + .75 * outward) * .28;
      }
      gonads *= .55 + .45 * z;

      const light = quantise((.12 + facing * .55) * shadow + rim * .32 + gonads, 6, col, row);
      const alpha = quantise(.26 + facing * .2 + rim * .34 + gonads * .5, 4, col, row);
      const index = (row * color.width + col) * 4;
      color.data[index] = 60 + light * 86 + gonads * 60;
      color.data[index + 1] = 90 + light * 86 + gonads * 24;
      color.data[index + 2] = 120 + light * 84 + gonads * 50;
      color.data[index + 3] = alpha * 255;
    }
  }

  const bell = document.createElement('canvas');
  bell.width = color.width;
  bell.height = color.height;
  bell.getContext('2d').putImageData(color, 0, 0);
  brush.imageSmoothingEnabled = false;
  brush.drawImage(bell, -radius - 2, -lift);
  return sprite;
}

const animals = [
  // Desktop position, mobile position, pixel radius, tilt, depth opacity.
  [.02, .53, -.07, .49, 82, -.68, .83],
  [.19, .28, .33, .23, 25, .30, .66],
  [.30, .57, .58, .45, 53, -.28, .89],
  [.41, .04, .71, .04, 63, .36, .80],
  [.58, .33, .96, .24, 74, -.38, .93],
  [.73, .13, .27, .07, 28, .46, .65],
  [.97, .38, 1.01, .71, 82, .58, .87],
  [.82, .69, .25, .72, 41, -.58, .67],
  [.50, .77, .57, .88, 60, .42, .81],
  [.19, .91, .02, .94, 52, -.26, .75],
  [.99, .92, .91, .91, 60, -.33, .79],
  [.43, .40, .31, .57, 19, .18, .65],
  [.69, .58, .84, .57, 25, -.58, .64],
].map(([x, y, mobileX, mobileY, radius, tilt, opacity], index) => ({
  x, y, mobileX, mobileY, opacity, sprite: jellyfish(radius, tilt, index + 27),
}));

const field = document.createElement('canvas');
const fieldBrush = field.getContext('2d', { willReadFrequently: true });
let fieldPixels = null;
let image = null;
let pixels = null;
let frame;
let lastDraw = -Infinity;
let visible = true;

const DEEP = [8, 23, 35];    // #081723
const HAZE = [58, 116, 146]; // #3a7492 (brighter light pool, more contrast against DEEP)

// Same light as before (a slow radial haze and a beam that lights the
// jellyfish), but every gradient is stepped and dithered, pixel by pixel.
function draw(time) {
  const { width, height } = water;
  // Constant-speed loop (an ellipse), so the light never eases in or out.
  // One full loop takes about 75 seconds.
  const phase = time / 12000;
  const lightX = width * (.50 + .40 * Math.cos(phase));
  const lightY = height * (.50 + .36 * Math.sin(phase));
  const radius = Math.max(width * .25, height * .25);   // smaller pool of light (Nov 21)

  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i++) {
      const t = Math.hypot(x - lightX, y - lightY) / radius;
      const haze = quantise(Math.max(0, 1 - t) ** 1.35, 6, x, y);
      let r = DEEP[0] + (HAZE[0] - DEEP[0]) * haze;
      let g = DEEP[1] + (HAZE[1] - DEEP[1]) * haze;
      let b = DEEP[2] + (HAZE[2] - DEEP[2]) * haze;

      const a = fieldPixels[i * 4 + 3] / 255;
      if (a > 0) {
        const fr = fieldPixels[i * 4], fg = fieldPixels[i * 4 + 1], fb = fieldPixels[i * 4 + 2];
        // the dim silhouette, then the beam on top of it (clipped to the jellyfish)
        const beam = quantise(t < .04 ? 1 : t < .45 ? 1 - (t - .04) / .41 * .34 : t < 1 ? .66 * (1 - (t - .45) / .55) : 0, 4, x, y);
        for (const amount of [a * .16, Math.min(1, a * beam * 1.15)]) {
          r += (fr - r) * amount; g += (fg - g) * amount; b += (fb - b) * amount;
        }
      }
      pixels[i] = 0xff000000 | (b << 16) | (g << 8) | r;
    }
  }
  context.putImageData(image, 0, 0);
}

function animate(time) {
  frame = null;
  if (!visible) return;
  if (time - lastDraw >= 30) {
    draw(time);
    lastDraw = time;
  }
  frame = requestAnimationFrame(animate);
}

function resize() {
  cancelAnimationFrame(frame);
  const mobile = water.clientWidth <= 640;
  const pixelSize = mobile ? 2 : 3;
  const width = Math.max(1, Math.round(water.clientWidth / pixelSize));
  const height = Math.max(1, Math.round(water.clientHeight / pixelSize));
  water.width = field.width = width;
  water.height = field.height = height;
  fieldBrush.imageSmoothingEnabled = false;

  for (const animal of animals) {
    const scale = mobile ? width / 260 : Math.min(1.55, width / 460);
    const size = Math.round(animal.sprite.width * scale);
    const x = (mobile ? animal.mobileX : animal.x) * width;
    const y = (mobile ? animal.mobileY : animal.y) * height;
    fieldBrush.globalAlpha = animal.opacity;
    fieldBrush.drawImage(animal.sprite, Math.round(x - size / 2), Math.round(y - size * .26), size, size);
  }

  fieldPixels = fieldBrush.getImageData(0, 0, width, height).data;
  image = context.createImageData(width, height);
  pixels = new Uint32Array(image.data.buffer);

  const time = reducedMotion.matches ? 0 : performance.now();
  draw(time);
  lastDraw = time;
  if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible && !frame && !reducedMotion.matches) frame = requestAnimationFrame(animate);
}).observe(water);
new ResizeObserver(resize).observe(water);
reducedMotion.addEventListener('change', resize);
resize();
