// Motion for the web design section variants (index-vision-a/b/c.html). Runs beside motion.js.
// A: the photo starts as a black and white "vision" and turns into a site once the stage is in view.
//    The two buttons let the visitor flip between both states at any time.
// B: the light walks the journey line, marker to marker, as each step reaches the middle of the screen.
// C: the preview gains one layer for each step that has passed the middle of the screen, and loses
//    it again when you scroll back up.
// No scroll listeners: IntersectionObserver callbacks re-read positions. Reduced motion jumps to the end state.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // ---------- A: before / after ----------
  document.querySelectorAll('[data-vz-stage]').forEach((stage) => {
    const buttons = [...stage.querySelectorAll('[data-vz-set]')];
    const set = (state) => {
      stage.dataset.state = state;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vzSet === state)));
    };
    let touched = false;
    buttons.forEach((b) => b.addEventListener('click', () => { touched = true; set(b.dataset.vzSet); }));

    if (reduced || !hasIO) { set('online'); return; }
    set('vision');
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        // A short hold on the raw photo, so the change reads as a change
        timer = setTimeout(() => { if (!touched) set('online'); io.disconnect(); }, 900);
      } else clearTimeout(timer);
    }, { threshold: 0.6 });
    io.observe(stage);
  });

  // Index of the last item whose top has passed the given share of the screen height (-1 if none)
  const passed = (items, share) => {
    let n = -1;
    items.forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight * share) n = i; });
    return n;
  };

  // ---------- B: journey ----------
  document.querySelectorAll('[data-vz-journey]').forEach((journey) => {
    const steps = [...journey.querySelectorAll('.vz-step')];
    const markers = steps.map((s) => s.querySelector('.vz-step__marker'));
    const line = journey.querySelector('.vz-b__line');
    const dot = journey.querySelector('.vz-b__dot');
    let reached = reduced || !hasIO ? steps.length - 1 : -1;

    function place() {
      steps.forEach((s, i) => s.classList.toggle('is-on', i <= reached));
      if (!dot || !line) return;
      const m = markers[Math.max(0, reached)];
      const l = line.getBoundingClientRect();
      const r = m.getBoundingClientRect();
      const horizontal = l.width > l.height;
      // Centre of the marker, measured from the dot's resting place on the line
      dot.style.setProperty('--x', horizontal ? `${(r.left + r.width / 2 - l.left - 11).toFixed(1)}px` : '0px');
      dot.style.setProperty('--y', horizontal ? '0px' : `${(r.top + r.height / 2 - l.top - 11).toFixed(1)}px`);
    }
    addEventListener('resize', place);
    addEventListener('load', place);
    place();
    if (reduced || !hasIO) return;

    const io = new IntersectionObserver(() => {
      // The journey only moves forward: a visitor who has reached a step keeps it
      reached = Math.max(reached, passed(steps, 0.62));
      place();
    }, { rootMargin: '0px 0px -38% 0px', threshold: 0 });
    steps.forEach((s) => io.observe(s));
  });

  // ---------- C: layers ----------
  document.querySelectorAll('[data-vz-layers]').forEach((wrap) => {
    const preview = wrap.querySelector('.vz-c__preview');
    const layers = [...wrap.querySelectorAll('.vz-layer')];
    const show = (n) => {
      preview.dataset.layer = String(n);
      layers.forEach((l, i) => l.classList.toggle('is-on', i < n));
    };
    if (reduced || !hasIO) { show(layers.length); return; }

    // Desktop reads against the middle of the screen; on phones the stuck preview covers the top half
    const share = () => (innerWidth >= 1024 ? 0.55 : 0.78);
    const update = () => show(passed(layers, share()) + 1);
    // A thin band at that line: every layer that crosses it, either way, triggers a re-read
    const s = share() * 100;
    const io = new IntersectionObserver(update, {
      rootMargin: `-${s}% 0px -${(100 - s - 0.5).toFixed(1)}% 0px`,
      threshold: 0,
    });
    layers.forEach((l) => io.observe(l));
    addEventListener('resize', update);
    update();
  });
})();
