// Photography ring for the OFFSET page.
//
// The photographs hang by their top edges from a dotted circular rail, seen almost level.
// Scrolling or dragging turns the ring, and the paper trails and flares with speed.
// A vertical mouse drag (or the up and down arrows) tilts the camera until the ring is seen from above.
// Clicking a print opens a full-screen gallery: the print flies to the centre of the screen,
// filling the page; the side arrows, arrow keys and swipes change photo, and closing flies it back.
// Nothing moves on load and nothing turns by itself: all motion answers input.
//
// Plain JavaScript and WebGL2, no libraries. If WebGL2 is missing, or the photos cannot be used
// as textures (for example when the page is opened from file://), the old CSS carousel is shown.
(() => {
  const root = document.querySelector('[data-ring-gallery]');
  if (!root) return;

  // ---------- Photographs ----------
  // w/h are the pixel sizes of the webp files in assets/img/ring.
  const PHOTOS = [
    { title: 'Terracotta roof', alt: 'Terracotta villa roof terrace with potted plants under a clear blue sky', w: 899, h: 1600 },
    { title: 'Garden pool', alt: 'Turquoise plunge pool with a straw parasol and lounge chair in a garden', w: 1067, h: 1600 },
    { title: 'Rattan lamp', alt: 'Woven rattan floor lamp beside a pale wall and wooden shelf', w: 899, h: 1600 },
    { title: 'Pool edge', alt: 'Close view of a turquoise pool edge with a carved wooden step', w: 899, h: 1600 },
    { title: 'Courtyard pool', alt: 'Dark-tiled courtyard pool between stone walls and climbing plants', w: 1067, h: 1600 },
    { title: 'Ink canvas', alt: 'Bright living room with a blue abstract painting and soft armchairs', w: 951, h: 1600 },
    { title: 'Breakfast tray', alt: 'Breakfast tray with fruit and orange juice on a grey bed', w: 1067, h: 1600 },
    { title: 'Glass doors', alt: 'Tall black-framed glass doors opening onto a turquoise pool', w: 894, h: 1600 },
  ].map((p, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { ...p, src: `assets/img/ring/ring-${n}.webp` };
  });
  const N = PHOTOS.length;
  const START = 2; // rest on print 03 first

  // ---------- Colours (OFFSET theme) ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  // A page can recolour the ring for a dark background with --ring-page, --ring-gl-ink and --ring-dot on the root
  const ringVars = getComputedStyle(root);
  const pick = (name, fallback) => ringVars.getPropertyValue(name).trim() || fallback;
  const PAGE = hex(pick('--ring-page', '#ffffff'));
  const INK = hex(pick('--ring-gl-ink', '#1d1a18'));
  const DOT = hex(pick('--ring-dot', '#d9c6bd'));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = root.querySelector('.ring-canvas');
  const numbersLayer = root.querySelector('.ring-numbers');
  const countEl = root.querySelector('.ring-count');
  const titleEl = root.querySelector('.ring-title');
  const frontBtn = root.querySelector('.ring-front-view');

  // ---------- Fallback to the previous CSS carousel ----------
  let failed = false;
  let raf = 0, lastFrame = 0, visible = false, dirty = true;
  function fallback() {
    if (failed) return;
    failed = true;
    stopLoop();
    root.hidden = true;
    const old = document.querySelector('[data-carousel]');
    if (old) {
      old.hidden = false;
      old.classList.add('is-in');
      const s = document.createElement('script');
      s.src = 'assets/js/carousel.js';
      document.body.append(s);
    }
  }

  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) { fallback(); return; }

  // ---------- Math helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const smoothRange = (a, b, x) => smooth((x - a) / (b - a));
  const approach = (rate, dt) => 1 - Math.exp(-rate * dt);
  const DEG = Math.PI / 180;
  const TAN15 = Math.tan(15 * DEG);
  const RING_SPAN = 0.75; // wide screens: ring radius as a share of the section width
  const VISIBLE_HALF = 0.46; // wide screens: half the ring's visible width, as a share of the width
  let tanHalf = TAN15;
  const PRINT_SHARE = 0.8; // tallest print as a share of the canvas height
  const RAIL_TOP = 0.1; // front of the rail, as a share of the canvas height from the top // half the vertical field of view, as a tangent

  // CSS cubic-bezier, solved for x
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t;
    const sy = (t) => ((ay * t + by) * t + cy) * t;
    const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const e = sx(t) - x;
        const d = dx(t);
        if (Math.abs(e) < 1e-6) break;
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      t = clamp01(t);
      let lo = 0, hi = 1;
      for (let i = 0; i < 20 && Math.abs(sx(t) - x) > 1e-6; i++) {
        if (sx(t) < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return sy(t);
    };
  }
  const STEP_EASE = bezier(0.45, 0, 0.12, 1);

  function perspective(fovy, aspect, near, far, shiftNdc) {
    const t = 1 / Math.tan(fovy / 2);
    return new Float32Array([
      t / aspect, 0, 0, 0,
      0, t, 0, 0,
      0, shiftNdc, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0,
    ]);
  }
  function lookAt(e, c) {
    let fx = c[0] - e[0], fy = c[1] - e[1], fz = c[2] - e[2];
    let l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
    // s = f x up(0,1,0)
    let sx = -fz, sy = 0, sz = fx;
    l = Math.hypot(sx, sy, sz); sx /= l; sz /= l;
    // u = s x f
    const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx;
    return new Float32Array([
      sx, ux, -fx, 0,
      sy, uy, -fy, 0,
      sz, uz, -fz, 0,
      -(sx * e[0] + sy * e[1] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), fx * e[0] + fy * e[1] + fz * e[2], 1,
    ]);
  }
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }

  // ---------- Shaders ----------
  const CURVE = `
    vec3 curve(float x, out vec3 n) {
      if (uK < 1e-6) { n = vec3(0.0, 0.0, 1.0); return vec3(x, 0.0, uR); }
      float a = uK * x;
      n = vec3(sin(a), 0.0, cos(a));
      float s = sin(a * 0.5);
      return vec3(sin(a) / uK, 0.0, uR - 2.0 * s * s / uK);
    }`;

  const PRINT_VS = `#version 300 es
    precision highp float;
    in vec2 aUV;
    uniform mat4 uVP;
    uniform float uK, uR, uC, uW, uH, uSway, uFlare, uHem;
    out vec2 vUV; out vec3 vN; out vec3 vP;
    ${CURVE}
    void main() {
      float L = pow(aUV.y, 1.7);
      vec3 n;
      vec3 p = curve(uC + (aUV.x - 0.5) * uW + uSway * L, n);
      p += n * uFlare * L;
      p.y = -uH * aUV.y + uHem * aUV.y * aUV.y;
      vUV = aUV; vN = n; vP = p;
      gl_Position = uVP * vec4(p, 1.0);
    }`;
  const PRINT_FS = `#version 300 es
    precision highp float;
    in vec2 vUV; in vec3 vN; in vec3 vP;
    uniform sampler2D uTex;
    uniform vec4 uCrop;
    uniform vec3 uEye, uPage;
    out vec4 o;
    void main() {
      vec3 c = texture(uTex, uCrop.xy + vUV * uCrop.zw).rgb;
      c *= 0.9 + 0.12 * dot(vN, normalize(vec3(-0.45, 0.35, 0.82)));
      if (dot(vN, uEye - vP) < 0.0) {
        // Back of the paper: the photo shows through, washed toward the page colour
        float g = smoothstep(0.35, 0.9, uPage.g);
        c = mix(c, uPage, mix(0.22, 0.70, g)) + (1.0 - g) * 0.09;
      }
      o = vec4(c, 1.0);
    }`;

  const DOT_VS = `#version 300 es
    precision highp float;
    in vec2 aD;
    in vec2 aInst; // rail position from the front, lean in pixels
    uniform mat4 uVP;
    uniform float uK, uR, uU, uZ;
    out vec3 vP; out float vNz;
    ${CURVE}
    void main() {
      vec3 n;
      vec3 p = curve(aInst.x, n);
      vec3 t = vec3(n.z, 0.0, -n.x);
      float r = 3.3 * uU;
      p += t * (aD.x * r + aInst.y * (aD.y + 1.0) * 0.5) + n * uZ;
      p.y = 12.5 * uU + aD.y * r;
      vP = p; vNz = n.z;
      gl_Position = uVP * vec4(p, 1.0);
    }`;
  const DOT_FS = `#version 300 es
    precision highp float;
    in vec3 vP; in float vNz;
    uniform vec3 uCol;
    uniform float uClip, uU;
    out vec4 o;
    void main() {
      if (uClip > 0.5) {
        float m = 8.0 * uU;
        if (vNz < 0.5 || abs(vP.x) > m || abs(vP.y - 12.5 * uU) > m) discard;
      }
      o = vec4(uCol, 1.0);
    }`;

  const FLAT_VS = `#version 300 es
    precision highp float;
    in vec3 aPos; uniform mat4 uVP;
    void main() { gl_Position = uVP * vec4(aPos, 1.0); }`;
  const FLAT_FS = `#version 300 es
    precision highp float;
    uniform vec3 uCol; out vec4 o;
    void main() { o = vec4(uCol, 1.0); }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(p, i).name;
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }

  let printProg, dotProg, flatProg;
  try {
    printProg = program(PRINT_VS, PRINT_FS);
    dotProg = program(DOT_VS, DOT_FS);
    flatProg = program(FLAT_VS, FLAT_FS);
  } catch (err) {
    console.warn('Photography ring:', err);
    fallback();
    return;
  }

  // Print mesh: 12 columns x 14 rows
  const printVao = gl.createVertexArray();
  let printIndexCount = 0;
  {
    const COLS = 12, ROWS = 14;
    const uv = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) uv.push(c / COLS, r / ROWS);
    const idx = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + 1, d = a + COLS + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    printIndexCount = idx.length;
    gl.bindVertexArray(printVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(printProg.p, 'aUV');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  }

  // Dot mesh: a ten-sided polygon, drawn once per dot (instanced)
  const dotVao = gl.createVertexArray();
  const dotInstBuf = gl.createBuffer();
  {
    const v = [];
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2, a1 = ((i + 1) / 10) * Math.PI * 2;
      v.push(0, 0, Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1));
    }
    gl.bindVertexArray(dotVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    let loc = gl.getAttribLocation(dotProg.p, 'aD');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, dotInstBuf);
    loc = gl.getAttribLocation(dotProg.p, 'aInst');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(loc, 1);
  }

  // Marker: two squares, rebuilt on layout
  const flatVao = gl.createVertexArray();
  const flatBuf = gl.createBuffer();
  gl.bindVertexArray(flatVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, flatBuf);
  {
    const loc = gl.getAttribLocation(flatProg.p, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
  }
  gl.bindVertexArray(null);

  // ---------- Textures ----------
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const textures = PHOTOS.map(() => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([217, 198, 189, 255]));
    return t;
  });
  PHOTOS.forEach((photo, i) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (failed) return;
      try {
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        dirty = true;
        kick();
      } catch (err) {
        // Browsers refuse file:// images as textures. Serve the page over http to see the ring.
        console.warn('Photography ring: photos cannot be used as textures, showing the carousel instead.', err);
        fallback();
      }
    };
    img.src = photo.src;
  });
  for (const t of textures) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // ---------- Number labels ----------
  // One label per print; the ring may hang each photograph more than once on wide screens
  let numberEls = [];

  // ---------- Layout ----------
  const HEIGHTS = [1, 0.74, 0.88, 0.66, 0.82];
  const GAP = 32;
  let W = 1, H = 1, dpr = 1;
  let S = 1, H0 = 504, U = 1, D = 1;
  let prints = [];
  let NP = 0; // prints on the ring (N photos x copies)
  let numberHide = new Float32Array(0);
  function buildPrints(copies) {
    if (NP === N * copies) return;
    prints = [];
    for (let c = 0; c < copies; c++) {
      PHOTOS.forEach((p, i) => {
        prints.push({
          pi: i,
          aspect: p.w / p.h,
          h1: Math.round((504 * HEIGHTS[i % HEIGHTS.length]) / 4) * 4,
          w: 0, h: 0, c: 0, d: 0, crop: [0, 0, 1, 1],
          sway: 0, swayV: 0, flare: 0, flareV: 0,
          hide: false,
        });
      });
    }
    // Keep the same photograph in front when the count changes
    if (NP) {
      const photo = mod(Math.round(pos + glideOffset()), N);
      glides = [];
      pos = goal = target = photo;
      vel = 0;
    }
    NP = prints.length;
    numberLayerReset();
    numberHide = new Float32Array(NP);
  }
  function numberLayerReset() {
    numbersLayer.replaceChildren();
    numberEls = prints.map((p) => {
      const el = document.createElement('span');
      el.textContent = String(p.pi + 1).padStart(2, '0');
      numbersLayer.append(el);
      return el;
    });
  }
  let C = 1, R = 1; // circumference and radius
  let dots = []; // absolute rail positions
  let dotData = new Float32Array(0);

  function layout() {
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, canvas.clientWidth);
    H = Math.max(1, canvas.clientHeight);
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    // Length of one set of photographs at scale 1
    let set1 = 0, printSum1 = 0;
    PHOTOS.forEach((p, i) => {
      const w = Math.round((Math.round((504 * HEIGHTS[i % HEIGHTS.length]) / 4) * 4 * clamp(p.w / p.h, 0.5, 1.5)) / 8) * 8;
      set1 += w + GAP;
      printSum1 += w;
    });
    const narrow = W < 700 || (W / H <= 1.05 && W < 900);
    let C1;
    if (narrow) {
      buildPrints(1);
      C1 = Math.max(set1, 2 * Math.PI * 340);
      S = Math.min((PRINT_SHARE * H) / 504, (0.62 * W) / (C1 / (2 * Math.PI)));
    } else {
      // Wide: the ring spans most of the section; the photographs repeat to fill it
      S = (PRINT_SHARE * H) / 504;
      const want1 = (2 * Math.PI * RING_SPAN * W) / S;
      const copies = clamp(Math.round(want1 / set1), 1, 5);
      buildPrints(copies);
      C1 = Math.max(set1 * copies, want1);
    }
    const w1 = prints.map((p) => Math.round((p.h1 * clamp(p.aspect, 0.5, 1.5)) / 8) * 8);
    const total1 = (printSum1 * NP) / N;
    H0 = 504 * S;
    U = Math.max(S, 0.68);
    if (narrow) {
      tanHalf = TAN15;
    } else {
      // Pull the lens back (narrower field of view) so the ring's sides reach the section edges:
      // the ring's half-width on screen is R*D/(D+R), and it should be VISIBLE_HALF of the width.
      const r = (C1 * S) / (2 * Math.PI);
      const half = VISIBLE_HALF * W;
      tanHalf = r > half * 1.05 ? Math.min(TAN15, H / 2 / ((half * r) / (r - half))) : TAN15;
    }
    D = H / 2 / tanHalf;

    // Widths, heights and centres; spare length goes evenly into the gaps
    const gap = (C1 - total1) / NP;
    let x = 0;
    prints.forEach((p, i) => {
      p.w = w1[i] * S;
      p.h = p.h1 * S;
      p.c = x + p.w / 2;
      x += p.w + gap * S;
      // Cover crop
      const b = p.w / p.h;
      if (p.aspect > b) { const f = b / p.aspect; p.crop = [(1 - f) * 0.5, 0, f, 1]; }
      else { const f = p.aspect / b; p.crop = [0, (1 - f) * 0.4, 1, f]; }
    });
    C = C1 * S;
    R = C / (2 * Math.PI);
    prints.forEach((p, i) => {
      const next = i + 1 < NP ? prints[i + 1].c : prints[0].c + C;
      p.d = next - p.c;
    });

    // Rail dots: one exactly over every print centre
    dots = [];
    prints.forEach((p) => {
      const m = Math.max(1, Math.round(p.d / (16 * U)));
      for (let j = 0; j < m; j++) dots.push(p.c + (p.d * j) / m);
    });
    dotData = new Float32Array(dots.length * 2);

    // Marker squares at the front
    const m = 8 * U, yc = 12.5 * U, mi = m - 3.5 * U;
    const quad = (h, z) => [-h, yc - h, z, h, yc - h, z, -h, yc + h, z, -h, yc + h, z, h, yc - h, z, h, yc + h, z];
    gl.bindBuffer(gl.ARRAY_BUFFER, flatBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...quad(m, R + 1.5), ...quad(mi, R + 2.5)]), gl.STATIC_DRAW);

    // A layout change must not kick the paper
    posHistory = null;
    snapCamera();
    dirty = true;
    void rect;
  }

  // ---------- Ring position ----------
  let pos = START, vel = 0, goal = START, target = START;
  let stiffness = 30;
  let glides = []; // { amount, t0, dur }
  let mode = 'wheel'; // wheel | drag

  // Auto-turn: the ring drifts on its own at a slow, constant speed, in the direction the visitor
  // last turned it. A drag holds it; a sideways scroll or a key hands over for a moment. It picks up
  // again while the ring is still coasting, so the turn never comes to a full stop (hovering does
  // not pause it). Off under reduced motion.
  const AUTO_SPEED = 0.26; // prints per second
  const AUTO_EASE = 2.4;   // how fast the drift picks back up (about 1 s)
  let autoV = 0, autoDir = 1, autoPausedUntil = 0, resumeTimer = 0;
  function autoWanted() {
    return !reduced && !dragging && !press && !viewer.open && performance.now() > autoPausedUntil;
  }
  function pauseAuto(ms, dir) {
    if (dir) autoDir = Math.sign(dir);
    autoPausedUntil = performance.now() + ms;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(kick, ms + 20);
  }
  let wheelTimer = 0;
  let time = 0;

  function glideOffset() {
    let o = 0;
    for (const g of glides) o += g.amount * STEP_EASE(clamp01((time - g.t0) / g.dur));
    return o;
  }
  const ringPos = () => pos + glideOffset();
  const mod = (a, n) => ((a % n) + n) % n;

  function toPixels(p) {
    const i = Math.floor(p);
    const k = mod(i, NP);
    const loops = Math.floor(i / NP);
    return loops * C + prints[k].c + prints[k].d * (p - i);
  }
  const wrap = (x) => x - Math.round(x / C) * C; // into [-C/2, C/2]
  function stepDistance() { return prints[mod(Math.round(ringPos()), NP)].d || 1; }

  // ---------- Camera ----------
  const cam = {
    pitch: { x: 0, v: 0, g: 0, w: 5 },
    lift: { x: 0, v: 0, g: 0, w: 3.2 },
    dist: { x: 0, v: 0, g: 0, w: 3 },
  };
  let tilt = 0; // target pitch in radians
  const steepOf = (p) => 1 - Math.cos(p);
  // Camera target height. Level, it puts the front of the rail RAIL_TOP of the way down the canvas.
  const liftFor = (p) => {
    const level = clamp(((0.5 - RAIL_TOP) * H) / H0 - 0.0714, 0.3, 0.546);
    return -H0 * (level - 0.322 * steepOf(p));
  };
  function distFor(p) {
    const s = Math.abs(Math.sin(p));
    let d = Math.max(R + D, (2 * R * s + H0 * Math.cos(p)) / (0.8 * 2 * tanHalf));
    if (W < H) d = Math.max(d, (2 * R * s) / (0.8 * 2 * tanHalf * (W / H)));
    return d;
  }
  function snapCamera() {
    cam.pitch.x = cam.pitch.g = tilt; cam.pitch.v = 0;
    cam.lift.x = cam.lift.g = liftFor(tilt); cam.lift.v = 0;
    cam.dist.x = cam.dist.g = distFor(tilt); cam.dist.v = 0;
  }
  function springStep(s, targetValue, dt) {
    s.g += (targetValue - s.g) * approach(5, dt);
    s.v += (s.w * s.w * (s.g - s.x) - 2 * s.w * s.v) * dt;
    s.x += s.v * dt;
  }

  let VP = new Float32Array(16);
  let eye = [0, 0, 1];
  function buildCamera() {
    const p = cam.pitch.x;
    const lift = cam.lift.x;
    const dist = cam.dist.x;
    const shift = 0.0714 * H0 * (1 - steepOf(p));
    eye = [0, lift + Math.sin(p) * dist, Math.cos(p) * dist];
    const proj = perspective(2 * Math.atan(tanHalf), W / H, 20, 40000, (2 * shift) / H);
    VP = mul(proj, lookAt(eye, [0, lift, 0]));
  }
  // World point to canvas pixels (x, y) and view depth (w)
  function project(x, y, z) {
    const m = VP;
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
    const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
    const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [((cx / cw + 1) / 2) * W, ((1 - cy / cw) / 2) * H, cw];
  }

  // Same placement as the print vertex shader, on the CPU (closed ring)
  function curve(x) {
    const k = 1 / R, a = k * x, s = Math.sin(a / 2);
    return [Math.sin(a) / k, R - (2 * s * s) / k, Math.sin(a), Math.cos(a)];
  }
  function printPoint(p, rel, u, v, draw) {
    const L = Math.pow(v, 1.7);
    const [x, z, nx, nz] = curve(rel + (u - 0.5) * p.w + draw.sway * L);
    return [x + nx * draw.flare * L, -p.h * v + draw.hem * v * v, z + nz * draw.flare * L];
  }

  // ---------- Paper physics ----------
  let posHistory = null; // [x(t-1), x(t-2)]
  let ripple = 0, rippleV = 0;
  const rippleHist = new Float32Array(256);
  let rippleHead = 0;
  let lastStepDt = 1 / 120;

  function physics(dt) {
    const X = toPixels(ringPos());
    if (!posHistory) posHistory = [X, X];
    const [x1, x2] = posHistory;
    const acc = clamp((X - 2 * x1 + x2) / (dt * dt), -30000, 30000);
    const spin = (X - x1) / dt / R;
    posHistory = [X, x1];
    if (reduced) return;
    for (const p of prints) {
      const w = 2 * Math.PI * Math.sqrt(H0 / p.h);
      p.swayV += (0.85 * acc - w * w * p.sway - 2 * 0.34 * w * p.swayV) * dt;
      p.sway = clamp(p.sway + p.swayV * dt, -0.6 * p.h, 0.6 * p.h);
      p.flareV += (spin * spin * R - w * w * p.flare - 2 * 0.7 * w * p.flareV) * dt;
      p.flare = clamp(p.flare + p.flareV * dt, 0, 0.8 * p.h);
    }
    const rw = 2 * Math.PI * 2.4;
    rippleV += (0.1 * acc - rw * rw * ripple - 2 * 0.3 * rw * rippleV) * dt;
    ripple += rippleV * dt;
    rippleHead = (rippleHead + 1) % 256;
    rippleHist[rippleHead] = ripple;
    lastStepDt = dt;
  }
  function drawState(p) {
    const sw = 0.2 * p.h * Math.tanh(p.sway / (0.2 * p.h));
    const fl = 0.34 * p.h * Math.tanh(p.flare / (0.34 * p.h));
    return { sway: sw, flare: fl, hem: ((sw * sw + fl * fl) / (2 * p.h)) * 0.7 };
  }

  // ---------- Simulation ----------
  function step(dt) {
    time += dt;
    // Glides that finished fold into the spring
    glides = glides.filter((g) => {
      if (time - g.t0 < g.dur) return true;
      pos += g.amount; goal += g.amount; target += g.amount;
      return false;
    });
    // Auto-turn eases in (about 2 s) instead of jumping to full speed
    autoV += ((autoWanted() ? AUTO_SPEED * autoDir : 0) - autoV) * approach(AUTO_EASE, dt);
    if (Math.abs(autoV) > 1e-5 && mode === 'wheel') target += autoV * dt;
    if (reduced) {
      pos = goal = target; vel = 0;
    } else {
      if (mode === 'wheel') goal += (target - goal) * approach(5, dt);
      else goal = target;
      const k = stiffness;
      vel += (k * (goal - pos) - 2 * Math.sqrt(k) * vel) * dt;
      pos += vel * dt;
    }
    if (reduced) {
      snapCamera();
    } else {
      springStep(cam.pitch, tilt, dt);
      springStep(cam.lift, liftFor(cam.pitch.x), dt);
      springStep(cam.dist, distFor(cam.pitch.x), dt);
    }
    physics(dt);
  }

  function isSettled() {
    if (glides.length || dragging || Math.abs(autoV) > 1e-4 || autoWanted()) return false;
    const still = Math.abs(goal - target) < 1e-4 && Math.abs(pos - goal) < 1e-4 && Math.abs(vel) < 1e-4;
    const camStill = [cam.pitch, cam.lift, cam.dist].every((s) => Math.abs(s.v) < 1e-3)
      && Math.abs(cam.pitch.x - tilt) < 1e-4;
    const paperStill = prints.every((p) => Math.abs(p.sway) < 0.05 && Math.abs(p.flare) < 0.05 && Math.abs(p.swayV) < 0.5 && Math.abs(p.flareV) < 0.5)
      && Math.abs(ripple) < 1e-3 && Math.abs(rippleV) < 1e-2;
    return still && camStill && paperStill;
  }

  // ---------- Render ----------
  let frontIndex = -1;
  let shownIndex = -1;

  function render(frameDt) {
    buildCamera();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);

    const X = toPixels(ringPos());

    // Prints
    gl.useProgram(printProg.p);
    gl.bindVertexArray(printVao);
    const u = printProg.u;
    gl.uniformMatrix4fv(u.uVP, false, VP);
    gl.uniform1f(u.uK, 1 / R);
    gl.uniform1f(u.uR, R);
    gl.uniform3fv(u.uEye, eye);
    gl.uniform3fv(u.uPage, PAGE);
    gl.uniform1i(u.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);
    prints.forEach((p, i) => {
      if (p.hide) return;
      const d = drawState(p);
      gl.uniform1f(u.uC, wrap(p.c - X));
      gl.uniform1f(u.uW, p.w);
      gl.uniform1f(u.uH, p.h);
      gl.uniform1f(u.uSway, d.sway);
      gl.uniform1f(u.uFlare, d.flare);
      gl.uniform1f(u.uHem, d.hem);
      gl.uniform4fv(u.uCrop, p.crop);
      gl.bindTexture(gl.TEXTURE_2D, textures[p.pi]);
      gl.drawElements(gl.TRIANGLES, printIndexCount, gl.UNSIGNED_SHORT, 0);
    });

    // Rail dots
    const size = 6.6 * U;
    for (let j = 0; j < dots.length; j++) {
      const rel = wrap(dots[j] - X);
      const ang = Math.abs(rel / R);
      const delaySteps = Math.min(255, Math.round(((ang / Math.PI) * 0.5) / lastStepDt));
      const r = reduced ? 0 : rippleHist[mod(rippleHead - delaySteps, 256)];
      dotData[j * 2] = rel;
      dotData[j * 2 + 1] = Math.tanh(r) * 0.9 * 0.6 * size;
    }
    gl.useProgram(dotProg.p);
    gl.bindVertexArray(dotVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, dotInstBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dotData, gl.DYNAMIC_DRAW);
    const du = dotProg.u;
    gl.uniformMatrix4fv(du.uVP, false, VP);
    gl.uniform1f(du.uK, 1 / R);
    gl.uniform1f(du.uR, R);
    gl.uniform1f(du.uU, U);
    gl.uniform1f(du.uZ, 0);
    gl.uniform1f(du.uClip, 0);
    gl.uniform3fv(du.uCol, DOT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, dots.length);

    // Marker: ink square with a page-coloured centre, fixed at the front
    gl.useProgram(flatProg.p);
    gl.bindVertexArray(flatVao);
    gl.uniformMatrix4fv(flatProg.u.uVP, false, VP);
    gl.uniform3fv(flatProg.u.uCol, INK);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.uniform3fv(flatProg.u.uCol, PAGE);
    gl.drawArrays(gl.TRIANGLES, 6, 6);

    // Dots inside the marker are drawn again in front, in the page colour
    gl.useProgram(dotProg.p);
    gl.bindVertexArray(dotVao);
    gl.uniform1f(du.uZ, 3.5);
    gl.uniform1f(du.uClip, 1);
    gl.uniform3fv(du.uCol, PAGE);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, dots.length);
    gl.bindVertexArray(null);

    updateNumbers(X, frameDt);
    updateCaption();
  }

  // Screen box of a print (canvas pixels), its centre depth and facing
  function printBox(p, X) {
    const rel = wrap(p.c - X);
    const d = drawState(p);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, depth = 0;
    for (const u of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) {
      const w = printPoint(p, rel, u, v, d);
      const s = project(w[0], w[1], w[2]);
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
      if (u === 0.5 && v === 0.5) depth = s[2];
    }
    return { x0, y0, x1, y1, depth, cos: Math.cos(rel / R), rel };
  }

  function updateNumbers(X, dt) {
    const boxes = prints.map((p) => printBox(p, X));
    const front = mod(Math.round(ringPos()), NP);
    const blockers = [countEl.parentElement, frontBtn.classList.contains('is-shown') ? frontBtn : null]
      .filter(Boolean)
      .map((el) => el.getBoundingClientRect());
    const cr = canvas.getBoundingClientRect();
    const sx = cr.width / W, sy = cr.height / H;
    prints.forEach((p, i) => {
      const el = numberEls[i];
      const rel = wrap(p.c - p.w / 2 + 8 * U - X);
      const [x, z] = curve(rel);
      const s = project(x, 30 * U, z);
      const cosA = Math.cos(rel / R);
      // How far the number is behind a nearer, front-facing print
      let hideGoal = 0;
      boxes.forEach((b, j) => {
        if (j === i || prints[j].hide) return;
        const inside = Math.min(s[0] - b.x0, b.x1 - s[0], s[1] - b.y0, b.y1 - s[1]);
        const h = smooth((inside + 6) / 16) * clamp01((b.cos - 0.08) / 0.3) * clamp01((s[2] - b.depth - 4) / 60);
        hideGoal = Math.max(hideGoal, h);
      });
      numberHide[i] += (hideGoal - numberHide[i]) * (reduced ? 1 : approach(11, dt));
      let op = (0.28 + 0.72 * smooth((cosA + 0.2) / 0.7)) * (1 - numberHide[i]) * (p.hide ? 0 : 1);
      const left = s[0], top = s[1] - 8 - 14;
      if (left < 0 || left + 20 > W || top < 0 || top + 14 > H || s[2] <= 0) op = 0;
      // Never over the caption or the front-view button
      const ax = cr.left + left * sx, ay = cr.top + top * sy;
      for (const b of blockers) {
        if (ax < b.right + 4 && ax + 20 > b.left - 4 && ay < b.bottom + 4 && ay + 14 > b.top - 4) op = 0;
      }
      el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      el.style.opacity = op.toFixed(3);
      el.classList.toggle('is-front', i === front);
    });
    frontIndex = front;
  }

  let captionReady = false;
  function updateCaption() {
    if (frontIndex < 0 || !prints[frontIndex]) return;
    const i = prints[frontIndex].pi;
    if (i === shownIndex) return;
    shownIndex = i;
    countEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    titleEl.textContent = PHOTOS[i].title;
    if (captionReady && !reduced) {
      titleEl.classList.remove('is-rising');
      void titleEl.offsetWidth;
      titleEl.classList.add('is-rising');
    }
    captionReady = true;
  }

  // ---------- Loop ----------
  function frame(now) {
    raf = 0;
    if (failed) return;
    const dt = clamp(lastFrame ? (now - lastFrame) / 1000 : 1 / 60, 1 / 240, 1 / 30);
    lastFrame = now;
    if (!viewer.open) {
      step(dt / 2);
      step(dt / 2);
    }
    render(dt);
    dirty = false;
    frontBtn.classList.toggle('is-shown', Math.abs(tilt) > 0.5 * DEG);
    if (visible && !viewer.open && (!isSettled() || dirty)) raf = requestAnimationFrame(frame);
    else lastFrame = 0;
  }
  function kick() {
    if (!raf && visible && !failed) raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    cancelAnimationFrame(raf);
    raf = 0;
    lastFrame = 0;
  }

  // ---------- Input: wheel ----------
  canvas.addEventListener('wheel', (e) => {
    // Only sideways scrolling (trackpad swipe, tilted wheel) turns the ring;
    // vertical wheel and trackpad movement scroll the page as usual.
    if (e.ctrlKey || viewer.open || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? H : 1;
    const delta = e.deltaX * unit;
    // Drift resumes as soon as the scroll stops, while the ring is still easing to its stop
    pauseAuto(140, delta);
    if (mode !== 'wheel') { mode = 'wheel'; stiffness = 30; }
    target += delta / stepDistance();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { if (reduced) target = Math.round(target); kick(); }, 160);
    kick();
  }, { passive: false });

  // ---------- Input: drag, tap ----------
  let dragging = false;
  let press = null; // { id, x, y, t0Target, t0Tilt, moved, touch, samples }
  canvas.addEventListener('pointerdown', (e) => {
    if (viewer.open || (e.pointerType === 'mouse' && e.button !== 0)) return;
    press = {
      id: e.pointerId, x: e.clientX, y: e.clientY,
      startTarget: target, startTilt: tilt,
      moved: false, touch: e.pointerType !== 'mouse',
      samples: [[performance.now(), e.clientX]],
    };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) {
      if (!press && e.pointerType === 'mouse') canvas.classList.toggle('is-pointing', hitTest(e.clientX, e.clientY) >= 0);
      return;
    }
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      // On touch screens a mostly vertical swipe scrolls the page, so only horizontal drags turn the ring
      if (press.touch && Math.abs(dy) > Math.abs(dx)) { press = null; return; }
      press.moved = true;
      dragging = true;
      canvas.classList.add('is-dragging');
      // Bring glides into the spring so dragging starts from what is on screen
      const g = glideOffset();
      glides = [];
      pos += g; goal = target = pos;
      press.startTarget = target;
      mode = 'drag';
      stiffness = 140;
    }
    const scaleX = W / canvas.getBoundingClientRect().width;
    target = press.startTarget - (dx * scaleX) / stepDistance();
    if (!press.touch) tilt = clamp(press.startTilt + 0.28 * DEG * dy, -78 * DEG, 84 * DEG);
    press.samples.push([performance.now(), e.clientX]);
    if (press.samples.length > 12) press.samples.shift();
    kick();
  });
  function endPress(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    canvas.classList.remove('is-dragging');
    if (!p.moved) {
      if (!cancelled) {
        const i = hitTest(e.clientX, e.clientY);
        if (i >= 0) openViewer(prints[i].pi, i);
      }
      return;
    }
    dragging = false;
    // Release speed in prints per second (positive = target increasing)
    const now = performance.now();
    const recent = p.samples.filter((s) => now - s[0] < 120);
    let speed = 0;
    if (recent.length > 1) {
      const a = recent[0], b = recent[recent.length - 1];
      const scaleX = W / canvas.getBoundingClientRect().width;
      if (b[0] > a[0]) speed = (-(b[1] - a[1]) * scaleX / stepDistance()) / ((b[0] - a[0]) / 1000);
    }
    mode = 'wheel';
    stiffness = 30;
    goal = target;
    if (Math.abs(speed) > 0.4) {
      const sign = Math.sign(speed);
      let proj = target + speed * 0.3;
      if ((proj - target) * sign < 0) proj = target;
      let r = Math.round(proj);
      // Go one print further if rounding would stop too close ahead of where the drag let go
      if ((r - target) * sign < 0.14 * Math.abs(speed)) r += sign;
      target = r;
      autoDir = sign;
    } else {
      target = Math.round(target);
    }
    // The fling coasts on the spring; the drift picks up underneath it before it settles
    pauseAuto(Math.abs(speed) > 0.4 ? 250 : 400);
    kick();
  }
  canvas.addEventListener('pointerup', (e) => endPress(e, false));
  canvas.addEventListener('pointercancel', (e) => endPress(e, true));
  canvas.addEventListener('pointerleave', () => canvas.classList.remove('is-pointing'));

  // Which print is under a viewport point (front-facing only, nearest first)
  function hitTest(clientX, clientY) {
    if (W < 2) return -1;
    const cr = canvas.getBoundingClientRect();
    const px = ((clientX - cr.left) * W) / cr.width;
    const py = ((clientY - cr.top) * H) / cr.height;
    const X = toPixels(ringPos());
    let best = -1, bestDepth = Infinity;
    prints.forEach((p, i) => {
      if (p.hide) return;
      const rel = wrap(p.c - X);
      if (Math.cos(rel / R) < 0.15) return;
      const d = drawState(p);
      const G = 6, V = 7;
      const pts = [];
      for (let v = 0; v <= V; v++) for (let u = 0; u <= G; u++) {
        const w = printPoint(p, rel, u / G, v / V, d);
        pts.push(project(w[0], w[1], w[2]));
      }
      for (let v = 0; v < V; v++) for (let u = 0; u < G; u++) {
        const a = pts[v * (G + 1) + u], b = pts[v * (G + 1) + u + 1];
        const c = pts[(v + 1) * (G + 1) + u + 1], dd = pts[(v + 1) * (G + 1) + u];
        if (inQuad(px, py, a, b, c, dd)) {
          const depth = (a[2] + c[2]) / 2;
          if (depth < bestDepth) { bestDepth = depth; best = i; }
        }
      }
    });
    return best;
  }
  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos2 = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos2);
  }
  const inQuad = (px, py, a, b, c, d) => inTri(px, py, a, b, c) || inTri(px, py, a, c, d);

  // ---------- Input: keyboard ----------
  function glide(amount) {
    if (mode !== 'wheel') { mode = 'wheel'; stiffness = 30; }
    const dur = reduced ? 0.01 : Math.min(2.2, 1.5 + 0.2 * (Math.abs(amount) - 1));
    glides.push({ amount, t0: time, dur });
    kick();
  }
  canvas.addEventListener('keydown', (e) => {
    pauseAuto(1000, e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0);
    if (viewer.open) return;
    switch (e.key) {
      case 'ArrowLeft': e.preventDefault(); glide(-1); break;
      case 'ArrowRight': e.preventDefault(); glide(1); break;
      case 'ArrowUp': e.preventDefault(); tilt = clamp(tilt - 12 * DEG, -78 * DEG, 84 * DEG); kick(); break;
      case 'ArrowDown': e.preventDefault(); tilt = clamp(tilt + 12 * DEG, -78 * DEG, 84 * DEG); kick(); break;
      case 'Enter':
      case ' ': e.preventDefault(); { const k = mod(Math.round(ringPos()), NP); openViewer(prints[k].pi, k); } break;
      default:
    }
  });
  frontBtn.addEventListener('click', () => { tilt = 0; kick(); canvas.focus({ preventScroll: true }); });

  // ---------- Gallery viewer ----------
  const viewer = buildViewer();

  function buildViewer() {
    const el = document.createElement('div');
    el.className = 'viewer';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Photography gallery');
    el.innerHTML = `
      <div class="viewer-bg"></div>
      <div class="viewer-stage"></div>
      <div class="viewer-chrome viewer-head">
        <p class="viewer-caption" aria-live="polite"><span class="viewer-count"></span><span class="viewer-title"></span></p>
        <button type="button" class="viewer-close" aria-label="Close gallery and return to the ring">
          <span>Close</span>
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" /></svg>
        </button>
      </div>
      <button type="button" class="viewer-chrome viewer-arrow viewer-prev" aria-label="Previous photograph">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5L5 8l5.5 5.5" /></svg>
      </button>
      <button type="button" class="viewer-chrome viewer-arrow viewer-next" aria-label="Next photograph">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5L11 8l-5.5 5.5" /></svg>
      </button>`;
    document.body.append(el);

    const v = {
      open: false, busy: false, index: 0, opened: -1,
      el, bg: el.querySelector('.viewer-bg'), stage: el.querySelector('.viewer-stage'),
      chrome: [...el.querySelectorAll('.viewer-chrome')],
      count: el.querySelector('.viewer-count'), title: el.querySelector('.viewer-title'),
      closeBtn: el.querySelector('.viewer-close'),
      img: null,
    };

    el.querySelector('.viewer-prev').addEventListener('click', () => show(v.index - 1, -1));
    el.querySelector('.viewer-next').addEventListener('click', () => show(v.index + 1, 1));
    v.closeBtn.addEventListener('click', () => closeViewer());

    el.addEventListener('keydown', (e) => {
      if (!v.open) return;
      if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(v.index - 1, -1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(v.index + 1, 1); return; }
      if (e.key === 'Tab') {
        // Keep focus inside the gallery
        const f = [...el.querySelectorAll('button')].filter((b) => b.offsetParent !== null);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });

    // Swipe on the photo area
    let sw = null;
    v.stage.addEventListener('pointerdown', (e) => {
      if (!v.open) return;
      sw = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    v.stage.addEventListener('pointerup', (e) => {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      sw = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(v.index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    v.stage.addEventListener('pointercancel', () => { sw = null; });
    // The page must not scroll behind the gallery
    el.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

    return v;
  }

  // Where the photo sits on screen: as large as possible, aspect kept, never cropped
  function fitRect(i) {
    const vw = innerWidth, vh = innerHeight;
    const a = PHOTOS[i].w / PHOTOS[i].h;
    let w = vw, h = vw / a;
    if (h > vh) { h = vh; w = vh * a; }
    return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  }
  function placeImg(img, r) {
    img.style.width = `${r.w}px`;
    img.style.height = `${r.h}px`;
    img.style.left = `${r.x}px`;
    img.style.top = `${r.y}px`;
  }
  function makeImg(i) {
    const img = document.createElement('img');
    img.className = 'viewer-photo';
    img.src = PHOTOS[i].src;
    img.alt = PHOTOS[i].alt;
    img.draggable = false;
    placeImg(img, fitRect(i));
    return img;
  }
  // The print's box on screen (viewport pixels), or null if it does not face the viewer
  function printScreenRect(i) {
    const p = prints[i];
    const X = toPixels(ringPos());
    const b = printBox(p, X);
    if (b.cos < 0.15) return null;
    const cr = canvas.getBoundingClientRect();
    const sx = cr.width / W, sy = cr.height / H;
    const r = { x: cr.left + b.x0 * sx, y: cr.top + b.y0 * sy, w: (b.x1 - b.x0) * sx, h: (b.y1 - b.y0) * sy };
    if (r.y + r.h < 0 || r.y > innerHeight) return null;
    return r;
  }
  // The copy of a photograph that faces the viewer most
  function bestPrintFor(photo) {
    const X = toPixels(ringPos());
    let best = -1, bestCos = -2;
    prints.forEach((p, k) => {
      if (p.pi !== photo) return;
      const c = Math.cos(wrap(p.c - X) / R);
      if (c > bestCos) { bestCos = c; best = k; }
    });
    return best;
  }
  const fromTo = (from, to) =>
    `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.w / to.w}, ${from.h / to.h})`;

  function setCaption(i) {
    viewer.count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    viewer.title.textContent = PHOTOS[i].title;
  }

  let scrollLock = null;
  function lockScroll() {
    const sb = innerWidth - document.documentElement.clientWidth;
    scrollLock = { overflow: document.documentElement.style.overflow, pad: document.body.style.paddingRight };
    document.documentElement.style.overflow = 'hidden';
    if (sb > 0) document.body.style.paddingRight = `${sb}px`;
  }
  function unlockScroll() {
    if (!scrollLock) return;
    document.documentElement.style.overflow = scrollLock.overflow;
    document.body.style.paddingRight = scrollLock.pad;
    scrollLock = null;
  }

  const dur = (ms) => (reduced ? 1 : ms);

  function openViewer(i, printIndex) {
    if (viewer.open || viewer.busy) return;
    viewer.open = true;
    viewer.busy = true;
    viewer.index = i;
    viewer.opened = i;
    clearTimeout(wheelTimer);
    target = Math.round(target);
    dragging = false;

    const from = printScreenRect(printIndex);
    lockScroll();
    viewer.el.hidden = false;
    viewer.stage.replaceChildren();
    const img = makeImg(i);
    viewer.stage.append(img);
    viewer.img = img;
    setCaption(i);

    // The print leaves the ring and becomes the gallery photo
    prints[printIndex].hide = true;
    render(1 / 60);

    const to = fitRect(i);
    const ease = 'cubic-bezier(.22,1,.36,1)';
    viewer.bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur(550), easing: 'ease', fill: 'forwards' });
    if (from) {
      img.animate([{ transform: fromTo(from, to) }, { transform: 'none' }], { duration: dur(950), easing: ease });
    } else {
      img.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: dur(700), easing: ease });
    }
    viewer.chrome.forEach((c, k) => {
      c.animate(
        [{ opacity: 0, transform: c.classList.contains('viewer-arrow') ? 'none' : 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: dur(700), delay: dur(380 + k * 60), easing: ease, fill: 'forwards' },
      );
    });
    setTimeout(() => { viewer.busy = false; }, dur(950));
    viewer.closeBtn.focus({ preventScroll: true });
  }

  function show(i, dir) {
    if (!viewer.open) return;
    i = mod(i, N);
    if (i === viewer.index) return;
    if (dir === undefined) dir = mod(i - viewer.index, N) <= N / 2 ? 1 : -1;
    viewer.index = i;
    setCaption(i);
    const old = viewer.img;
    const img = makeImg(i);
    viewer.stage.append(img);
    viewer.img = img;
    const ease = 'cubic-bezier(.22,1,.36,1)';
    img.animate(
      [{ opacity: 0, transform: `translateX(${dir * 36}px)` }, { opacity: 1, transform: 'none' }],
      { duration: dur(650), easing: ease },
    );
    if (old) {
      old.getAnimations().forEach((a) => a.finish());
      const a = old.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 36}px)` }],
        { duration: dur(500), easing: ease, fill: 'forwards' },
      );
      a.onfinish = () => old.remove();
    }
  }

  function closeViewer() {
    if (!viewer.open || viewer.busy) return;
    viewer.busy = true;
    const i = viewer.index;
    // Show the ring exactly as it was left; the photo flies back to its own print
    const back = bestPrintFor(i);
    prints.forEach((p, j) => { p.hide = j === back; });
    render(1 / 60);
    const img = viewer.img;
    viewer.stage.querySelectorAll('.viewer-photo').forEach((o) => { if (o !== img) o.remove(); });
    img.getAnimations().forEach((a) => a.finish());
    const now = fitRect(i);
    placeImg(img, now);
    const to = printScreenRect(back);
    const ease = 'cubic-bezier(.65,.04,.4,1)';
    viewer.chrome.forEach((c) => {
      c.getAnimations().forEach((a) => a.cancel());
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur(240), easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    });
    const flight = to
      ? img.animate([{ transform: 'none' }, { transform: fromTo(to, now) }], { duration: dur(850), easing: ease, fill: 'forwards' })
      : img.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: dur(500), easing: ease, fill: 'forwards' });
    viewer.bg.getAnimations().forEach((a) => a.cancel());
    viewer.bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur(600), delay: dur(to ? 250 : 0), easing: 'ease', fill: 'forwards' });
    flight.onfinish = () => {
      prints.forEach((p) => { p.hide = false; });
      viewer.open = false;
      viewer.busy = false;
      viewer.el.hidden = true;
      viewer.stage.replaceChildren();
      viewer.img = null;
      viewer.bg.getAnimations().forEach((a) => a.cancel());
      viewer.chrome.forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
      unlockScroll();
      canvas.focus({ preventScroll: true });
      dirty = true;
      kick();
    };
  }

  addEventListener('resize', () => {
    if (failed) return;
    layout();
    if (viewer.open && viewer.img) {
      viewer.stage.querySelectorAll('.viewer-photo').forEach((o) => { if (o !== viewer.img) o.remove(); });
      placeImg(viewer.img, fitRect(viewer.index));
    }
    if (viewer.open) render(1 / 60);
    kick();
  });

  // ---------- Context loss ----------
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stopLoop(); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  // ---------- Start ----------
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { dirty = true; kick(); } else stopLoop();
  }).observe(root);
  // Re-measure once the reveal transform and fonts have settled
  new ResizeObserver(() => { if (!failed) { layout(); kick(); } }).observe(root);
  layout();
})();
