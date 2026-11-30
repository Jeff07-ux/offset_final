// Glowing dot that rides the wavy line on the right edge of the page.
// The dot stays level with the middle of the screen and glides along the line as the user scrolls.
// A critically damped spring moves it: quick to react, never overshoots, and the same feel at
// 60 Hz or 144 Hz. While moving fast it stretches along the line. Only transform changes.
(() => {
  const svg = document.querySelector('[data-wave]');
  const dot = document.querySelector('[data-wave-dot]');
  if (!svg || !dot) return;

  const path = svg.querySelector('path');
  const container = svg.parentElement; // the positioned wrapper the dot also sits in
  const STIFFNESS = 16; // spring speed: higher = reacts faster and tighter to the scroll
  const STRETCH = 0.7; // how much the dot stretches at high speed (0 = never)
  const VIEWPORT_ANCHOR = 0.5; // 0 = top of the screen, 1 = bottom
  const SAMPLES = 400; // points sampled along the line
  const DOT_SIZE = 10;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // The line is drawn in a 120 x 1000 viewBox stretched to the page, so sample it once in
  // viewBox units and scale to pixels on layout.
  const total = path.getTotalLength();
  const samples = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const p = path.getPointAtLength((total * i) / SAMPLES);
    samples.push({ x: p.x, y: p.y });
  }

  let scaleX = 1;
  let scaleY = 1;
  let offsetLeft = 0;
  let offsetTop = 0;
  let wrapTop = 0;
  let pageHeight = 1;
  let currentY = null;
  let velocity = 0; // px per second
  let lastTime = 0;
  let frame = 0;

  function layout() {
    const box = svg.getBoundingClientRect();
    const wrap = container.getBoundingClientRect();
    scaleX = box.width / 120;
    scaleY = box.height / 1000;
    offsetLeft = box.left - wrap.left;
    offsetTop = box.top - wrap.top;
    wrapTop = wrap.top + scrollY; // cached so scrolling never forces a layout read
    pageHeight = box.height;
    requestTick();
  }

  // x on the line for a given y (both in viewBox units); the line always runs downward
  function xAtY(y) {
    let lo = 0;
    let hi = samples.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].y < y) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
    return a.x + (b.x - a.x) * t;
  }

  function targetY() {
    // Page y (inside the line) level with the anchor point of the screen
    const y = scrollY + innerHeight * VIEWPORT_ANCHOR - wrapTop - offsetTop;
    return Math.max(0, Math.min(pageHeight, y));
  }

  function tick(time) {
    frame = 0;
    if (!svg.getClientRects().length) return; // line hidden (small screens)

    const target = targetY();
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = time;

    if (currentY === null || reducedMotion.matches) {
      currentY = target;
      velocity = 0;
    } else {
      // Critically damped spring, integrated in small steps for stability
      const steps = Math.ceil(dt / (1 / 240));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const accel = STIFFNESS * STIFFNESS * (target - currentY) - 2 * STIFFNESS * velocity;
        velocity += accel * h;
        currentY += velocity * h;
      }
    }

    const settled = Math.abs(target - currentY) < 0.05 && Math.abs(velocity) < 1;
    if (settled) {
      currentY = target;
      velocity = 0;
    }

    const x = xAtY(currentY / scaleY) * scaleX + offsetLeft;
    const y = currentY + offsetTop;
    // Stretch along the line with speed, keeping the area roughly the same
    const sy = 1 + Math.min(Math.abs(velocity) / 2500, 1) * STRETCH;
    const sx = 1 / Math.sqrt(sy);
    dot.style.transform =
      `translate3d(${(x - DOT_SIZE / 2).toFixed(2)}px, ${(y - DOT_SIZE / 2).toFixed(2)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    dot.style.opacity = '1';

    // Keep animating only while the dot is still moving
    if (settled) lastTime = 0;
    else requestTick();
  }

  function requestTick() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', layout);
  addEventListener('load', layout); // images change the page height
  new ResizeObserver(layout).observe(container);
  layout();
})();
