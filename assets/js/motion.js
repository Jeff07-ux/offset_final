// Scroll motion for the OFFSET page.
// - Hero: intro on load, then depth on scroll. Text, letters and the light arc move at different
//   rates, and the chrome letters tilt gently toward the pointer.
// - Sections: one-shot reveals (fade-rise, image wipes, strip stagger, word rise).
// - Signature: each section heading "lights up" from the right-edge line side as the glowing
//   dot reaches its level, and the dot flares at that moment.
// - Peak: the laptop lands, tilting up from flat as it scrolls into view.
// Only transform, translate, opacity and clip-path change. Reduced motion shows everything at rest.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Hero intro ----------
  document.querySelectorAll('[data-intro]').forEach((el) => {
    el.style.setProperty('--i', el.dataset.intro || 0);
  });
  // Two frames so the hidden state paints before the transition starts
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  // ---------- Split helpers ----------
  document.querySelectorAll('[data-strip]').forEach((ul) => {
    [...ul.children].forEach((li, i) => li.style.setProperty('--i', i));
  });
  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`)
      .join(' ');
  });
  // Stagger reveals that share a parent
  const groups = new Map();
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const list = groups.get(el.parentElement) || [];
    el.style.setProperty('--d', `${list.length * 120}ms`);
    list.push(el);
    groups.set(el.parentElement, list);
  });

  // ---------- One-shot reveals ----------
  const reveal = (el) => el.classList.add('is-in');
  const revealTargets = document.querySelectorAll('[data-reveal], [data-wipe], [data-strip], [data-words]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach(reveal);
  } else {
    // A clip-path wipe hides its element from IntersectionObserver too, so wipes are watched
    // through their parent, which is never clipped.
    const watched = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          (watched.get(e.target) || []).forEach(reveal);
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    revealTargets.forEach((el) => {
      const probe = el.hasAttribute('data-wipe') ? el.parentElement : el;
      watched.set(probe, [...(watched.get(probe) || []), el]);
      io.observe(probe);
    });
  }

  // ---------- Signature: headings lit by the travelling dot ----------
  const dot = document.querySelector('[data-wave-dot]');
  const lights = [...document.querySelectorAll('[data-light]')];
  function light(el) {
    if (el.classList.contains('is-lit')) return;
    el.classList.add('is-lit');
    if (dot) {
      dot.classList.remove('is-flare');
      void dot.offsetWidth; // restart the flare animation
      dot.classList.add('is-flare');
    }
  }
  if (reduced || !('IntersectionObserver' in window)) {
    lights.forEach((el) => el.classList.add('is-lit'));
  } else {
    // A 1px band at the middle of the screen: the same height the dot rides at
    const lio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          light(e.target);
          lio.unobserve(e.target);
        }
      });
    }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
    lights.forEach((el) => {
      // Headings already above the middle on load (deep links, reloads) light at once
      if (el.getBoundingClientRect().top < innerHeight / 2) el.classList.add('is-lit');
      else lio.observe(el);
    });
  }

  // Fast scrolls (jumps, keyboard End, anchor links) can skip past an observer band in one frame.
  // A light sweep on scroll catches anything already passed. The lists only ever shrink.
  let pendingReveal = [...revealTargets].filter((el) => !el.classList.contains('is-in'));
  let pendingLight = lights.filter((el) => !el.classList.contains('is-lit'));
  let sweepFrame = 0;
  function sweep() {
    sweepFrame = 0;
    const vh = innerHeight;
    pendingReveal = pendingReveal.filter((el) => {
      if (el.classList.contains('is-in')) return false;
      if (el.getBoundingClientRect().top < vh * 0.88) { reveal(el); return false; }
      return true;
    });
    pendingLight = pendingLight.filter((el) => {
      if (el.classList.contains('is-lit')) return false;
      if (el.getBoundingClientRect().top < vh / 2) { light(el); return false; }
      return true;
    });
    if (!pendingReveal.length && !pendingLight.length) removeEventListener('scroll', onSweep);
  }
  const onSweep = () => { if (!sweepFrame) sweepFrame = requestAnimationFrame(sweep); };
  if (!reduced) {
    addEventListener('scroll', onSweep, { passive: true });
    addEventListener('load', onSweep);
  }

  if (reduced) return;

  // ---------- Scroll-linked: hero depth + laptop landing ----------
  const hero = document.querySelector('header');
  const depth = [...document.querySelectorAll('[data-depth]')].map((el) => ({ el, rate: parseFloat(el.dataset.depth) }));
  const letters = document.querySelector('[data-hero-letters]');
  const laptop = document.querySelector('[data-laptop]');
  let heroH = 1;
  let laptopTop = 0;
  let maxScroll = 1;
  let frame = 0;

  function layout() {
    heroH = hero ? hero.offsetHeight : 1;
    if (laptop) {
      laptop.style.transform = 'none';
      laptopTop = laptop.getBoundingClientRect().top + scrollY;
    }
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    update();
  }

  function update() {
    frame = 0;
    const y = scrollY;

    // Hero layers: only while the hero is on screen
    if (y < heroH * 1.2) {
      depth.forEach(({ el, rate }) => {
        el.style.translate = `0 ${(y * rate).toFixed(1)}px`;
      });
      if (letters) {
        const p = Math.min(1, y / heroH);
        letters.style.scale = (1 + p * 0.08).toFixed(4);
      }
    }

    // Peak: the laptop lands, from tilted flat and low to upright as it rises into view
    if (laptop) {
      const start = laptopTop - innerHeight; // laptop top touches the bottom of the screen
      // Finish by the bottom of the page at the latest, since the laptop is the last thing on it
      const end = Math.max(start + 1, Math.min(laptopTop - innerHeight * 0.72, maxScroll));
      const p = Math.max(0, Math.min(1, (y - start) / (end - start)));
      const e = 1 - Math.pow(1 - p, 3);
      laptop.style.transform =
        `perspective(1100px) translate3d(0, ${((1 - e) * 140).toFixed(1)}px, 0) rotateX(${((1 - e) * 62).toFixed(2)}deg) scale(${(0.82 + 0.18 * e).toFixed(4)})`;
      laptop.style.opacity = (0.15 + 0.85 * e).toFixed(3);
    }
  }

  const request = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', layout);
  addEventListener('load', layout);
  layout();

  // ---------- Pointer tilt on the chrome letters (mouse only) ----------
  const tiltEl = document.querySelector('[data-tilt]');
  if (tiltEl && finePointer && hero) {
    let tx = 0, ty = 0, cx = 0, cy = 0, tf = 0;
    const MAX = 7; // degrees
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!tf) tf = requestAnimationFrame(tilt);
    });
    hero.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!tf) tf = requestAnimationFrame(tilt);
    });
    function tilt() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      tiltEl.style.transform =
        `perspective(1200px) rotateY(${(cx * MAX).toFixed(2)}deg) rotateX(${(-cy * MAX * 0.7).toFixed(2)}deg)`;
      tf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tilt) : 0;
    }
  }
})();
