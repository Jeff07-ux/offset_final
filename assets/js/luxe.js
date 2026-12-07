// Shared behaviour for the OFFSET luxe variants (luxe-*.html).
// Small, attribute-driven helpers; each page uses only the ones its markup asks for.
//   [data-lx-in]                 one-shot fade-rise when the element enters the screen
//   [data-lx-progress="pass"]    sets --p 0..1 while the element crosses the screen
//   [data-lx-progress="pin"]     sets --p 0..1 while a tall element scrolls past a sticky child
//   [data-lx-pan]                inside a "pin" element: sets --pan to the track's overflow in px
//   [data-lx-tabs]               tablist with role=tab buttons controlling role=tabpanel panels
//   [data-lx-steps]              marks the [data-step] at the screen's middle and the matching [data-step-media]
// Only transform, opacity and clip-path are animated. Reduced motion leaves everything at rest.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Reveals ----------
  const ins = document.querySelectorAll('[data-lx-in]');
  ins.forEach((el, i) => el.style.setProperty('--lx-d', `${(el.dataset.lxIn || 0) * 0.1}s`));
  if (reduced || !('IntersectionObserver' in window)) {
    ins.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    ins.forEach((el) => io.observe(el));
  }

  // ---------- Tabs (segmented control) ----------
  document.querySelectorAll('[data-lx-tabs]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
      });
      list.style.setProperty('--tab-i', tabs.indexOf(tab));
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  });

  // ---------- Rails: previous / next buttons scroll a scroll-snap track by one card ----------
  document.querySelectorAll('[data-lx-rail]').forEach((rail) => {
    const track = rail.querySelector('[data-rail-track]');
    if (!track) return;
    const prev = rail.querySelector('[data-rail-prev]');
    const next = rail.querySelector('[data-rail-next]');
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 20 : track.clientWidth);
    const sync = () => {
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  });

  // ---------- Steps: the item at the middle of the screen is active ----------
  document.querySelectorAll('[data-lx-steps]').forEach((root) => {
    const steps = [...root.querySelectorAll('[data-step]')];
    const media = [...root.querySelectorAll('[data-step-media]')];
    const activate = (i) => {
      steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
      media.forEach((m) => m.classList.toggle('is-active', m.dataset.stepMedia === String(i)));
    };
    activate(0);
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) activate(steps.indexOf(e.target));
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
  });

  // ---------- Scroll progress ----------
  const prog = [...document.querySelectorAll('[data-lx-progress]')];
  if (!prog.length) return;
  if (reduced) { prog.forEach((el) => el.style.setProperty('--p', 1)); return; }
  let frame = 0;
  const pans = () => prog.forEach((el) => {
    const pan = el.querySelector('[data-lx-pan]');
    if (pan) el.style.setProperty('--pan', `${Math.max(0, pan.scrollWidth - pan.parentElement.clientWidth)}px`);
  });
  function update() {
    frame = 0;
    const vh = innerHeight;
    prog.forEach((el) => {
      const r = el.getBoundingClientRect();
      let p;
      if (el.dataset.lxProgress === 'pin') p = -r.top / Math.max(1, r.height - vh);
      else p = (vh - r.top) / (vh + r.height);
      el.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4));
    });
  }
  const req = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { pans(); req(); });
  addEventListener('load', () => { pans(); req(); });
  pans(); update();
})();
