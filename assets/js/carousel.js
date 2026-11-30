// Curved 3D photo carousel (shaped after the reference).
// The front photo faces the viewer; neighbours turn away steeply and step back in depth,
// like flat photos hinged edge to edge on a folding screen.
// The mouse wheel turns it while the pointer is over it (the page does not scroll there),
// it can be dragged or swiped with inertia, and the arrow keys step one photo.
// When the motion stops it settles on the nearest photo, which shows in colour.
// It never turns by itself. Only transform and opacity change; the loop pauses offscreen.
(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;

  const ring = root.querySelector('[data-ring]');
  const MIN_PANELS = 9; // panels in the loop (5 visible at a time)
  const PERSPECTIVE = 4; // camera distance in photo widths: lower = stronger depth
  const FRICTION = 0.9; // inertia decay per frame
  const DRAG_RATIO = 1.1; // photo widths dragged per photo moved
  const WHEEL_RATIO = 0.0008; // photos of velocity per wheel pixel
  const MAX_VELOCITY = 0.35; // photos per frame
  const SNAP_EASE = 0.12; // how fast it settles on the nearest photo

  const GAP = 0.06; // space between photos, in photo widths
  // Turn of each slot away from the viewer (front, neighbour, outer, hidden), in degrees.
  // Photos are flat and hinged edge to edge, so the touching edges of two neighbours
  // are always the same height; only the far edges get shorter with depth.
  const ANGLES = [0, 20, 40, 62];
  const OPACITY = [1, 1, 1, 0];
  const FRONT_WIDTH = 1.18; // the focused photo is this much wider than the others
  // Height of each slot's far edge, as a share of the front photo's height.
  // A photo's near edge takes the height of its neighbour's far edge, so the
  // photos stay joined in one line while the far ones get shorter.
  const EDGE_HEIGHTS = [1, 0.86, 0.72, 0.6];

  // Pose of a photo by its distance from the front slot (0 = front, 1 = neighbour, ...).
  // x and z are in photo widths, ry in degrees. Built by chaining flat photos from the front one.
  const POSES = [{ x: 0, z: 0, ry: 0, o: 1, near: 1, far: 1, sx: FRONT_WIDTH }];
  {
    let ex = 0.5 * FRONT_WIDTH; // right edge of the front photo
    let ez = 0;
    for (let k = 1; k < ANGLES.length; k++) {
      const r = (ANGLES[k] * Math.PI) / 180;
      const dx = Math.cos(r);
      const dz = -Math.sin(r);
      const cx = ex + dx * (GAP + 0.5);
      const cz = ez + dz * (GAP + 0.5);
      POSES.push({ x: cx, z: cz, ry: ANGLES[k], o: OPACITY[k], near: EDGE_HEIGHTS[k - 1], far: EDGE_HEIGHTS[k], sx: 1 });
      ex = cx + dx * 0.5;
      ez = cz + dz * 0.5;
    }
  }


  // Turn each <figure><img.bw><img.color></figure> into a flat photo face.
  // The photo URLs move into CSS variables; the alt text becomes the panel's label.
  const originals = [...ring.children];
  originals.forEach((fig) => {
    const bw = fig.querySelector('.bw');
    const color = fig.querySelector('.color');
    // Absolute URLs: a relative url() inside a CSS variable resolves against the stylesheet, not the page
    fig.style.setProperty('--bw', `url("${bw.src}")`);
    fig.style.setProperty('--color', `url("${color.src}")`);
    fig.setAttribute('role', 'img');
    fig.setAttribute('aria-label', color.alt);
    fig.replaceChildren();
    const face = document.createElement('span');
    face.className = 'carousel-strip';
    // Mirror copy of the photo, flipped under it and faded out quickly
    const mirror = document.createElement('span');
    mirror.className = 'carousel-strip carousel-mirror';
    mirror.setAttribute('aria-hidden', 'true');
    fig.append(face, mirror);
  });

  // Clone the panels until the loop is full. Clones are hidden from screen readers.
  const items = [...originals];
  for (let k = 0; items.length < MIN_PANELS; k++) {
    const clone = originals[k % originals.length].cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('role');
    clone.removeAttribute('aria-label');
    ring.append(clone);
    items.push(clone);
  }


  const count = items.length;
  let width = 200;
  let height = 300;
  let pos = 0; // which photo is in front, fractional while moving
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastTime = 0;
  let frame = 0;
  let front = -1;

  const clamp = (v) => Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function pose(offset) {
    const d = Math.min(Math.abs(offset), POSES.length - 1);
    const i = Math.min(Math.floor(d), POSES.length - 2);
    const t = d - i;
    const a = POSES[i];
    const b = POSES[i + 1];
    const s = Math.sign(offset);
    return {
      x: s * lerp(a.x, b.x, t),
      z: lerp(a.z, b.z, t),
      ry: s * lerp(a.ry, b.ry, t), // outer edge turns away from the viewer (convex wall)
      o: lerp(a.o, b.o, t),
      near: lerp(a.near, b.near, t),
      far: lerp(a.far, b.far, t),
      sx: lerp(a.sx, b.sx, t),
    };
  }

  function layout() {
    width = parseFloat(getComputedStyle(root).getPropertyValue('--w')) || 200;
    height = parseFloat(getComputedStyle(root).getPropertyValue('--h')) || 300;
    root.style.perspective = `${Math.round(width * PERSPECTIVE)}px`;

    items.forEach((fig) => {
      fig._w = 0; // force a width update on the next render
      [...fig.children].forEach((face) => {
        face.style.backgroundSize = 'cover';
      });
    });
    render();
  }

  function render() {
    items.forEach((fig, i) => {
      // Shortest signed distance from the front slot, wrapping around the loop
      let offset = (((i - pos) % count) + count) % count;
      if (offset > count / 2) offset -= count;

      const p = pose(offset);
      const visible = p.o > 0.001;
      fig.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      fig.style.opacity = p.o.toFixed(3);
      fig.style.zIndex = String(100 - Math.round(Math.abs(offset) * 10));
      fig.style.transform =
        `translate3d(${(p.x * width).toFixed(2)}px, 0, ${(p.z * width).toFixed(2)}px) rotateY(${p.ry.toFixed(2)}deg) scaleY(${p.near.toFixed(4)})`;

      // Wider focused photo: change the real width (not a scale) so the photo is not stretched
      const w = width * p.sx;
      if (fig._w !== w) {
        fig._w = w;
        [...fig.children].forEach((el) => {
          el.style.width = `${w}px`;
          el.style.left = `${-w / 2}px`;
        });
      }

      // Taper the photo from its near edge to its shorter far edge
      const cut = ((1 - p.far / p.near) / 2) * 100;
      const face = fig.firstElementChild;
      const mirror = face.nextElementSibling;
      // Flip the mirror about the photo's bottom edge. With a tapered photo that edge slopes,
      // so the mirror is skewed by twice the taper to stay attached along the whole edge.
      const slope = Math.atan((2 * (cut / 100) * height) / w) * (180 / Math.PI);
      mirror.style.transformOrigin = offset > 0 ? '0 100%' : '100% 100%';
      mirror.style.transform = `skewY(${(offset > 0 ? -slope : slope).toFixed(2)}deg) scaleY(-1)`;
      if (cut < 0.01) {
        face.style.clipPath = mirror.style.clipPath = '';
      } else if (offset > 0) {
        face.style.clipPath = mirror.style.clipPath =
          `polygon(0 0, 100% ${cut.toFixed(2)}%, 100% ${(100 - cut).toFixed(2)}%, 0 100%)`;
      } else {
        face.style.clipPath = mirror.style.clipPath =
          `polygon(0 ${cut.toFixed(2)}%, 100% 0, 100% 100%, 0 ${(100 - cut).toFixed(2)}%)`;
      }
    });

    const next = ((Math.round(pos) % count) + count) % count;
    if (next !== front) {
      items[front]?.classList.remove('is-front');
      items[next].classList.add('is-front');
      front = next;
    }
  }

  function tick(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 16.667, 3) : 1;
    lastTime = time;

    if (!dragging) {
      if (Math.abs(velocity) > 0.002) {
        // Coasting after a wheel, drag or key press
        pos += velocity * dt;
        velocity *= Math.pow(FRICTION, dt);
      } else {
        velocity = 0;
        // Settle so the focused photo faces the viewer straight on
        const target = Math.round(pos);
        const diff = target - pos;
        pos = Math.abs(diff) < 0.0005 ? target : pos + diff * Math.min(1, SNAP_EASE * dt);
      }
    }

    render();
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (frame) return;
    lastTime = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  // Mouse wheel / trackpad: turn the carousel instead of scrolling the page
  root.addEventListener('wheel', (e) => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1; // lines / pages to px
    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
    velocity = clamp(velocity + delta * WHEEL_RATIO);
  }, { passive: false });

  // Dragging (mouse) and swiping (touch); vertical swipes still scroll the page
  root.addEventListener('pointerdown', (e) => {
    dragging = true;
    velocity = 0;
    lastX = e.clientX;
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const delta = -(e.clientX - lastX) / (width * DRAG_RATIO);
    lastX = e.clientX;
    pos += delta;
    velocity = clamp(delta);
  });
  const endDrag = () => { dragging = false; };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  // Keyboard: one photo per key press (inertia sums to roughly one step)
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    velocity = (e.key === 'ArrowLeft' ? -1 : 1) * (1 - FRICTION);
  });

  // Run only while visible
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    .observe(root);

  addEventListener('resize', layout);
  layout();
})();
