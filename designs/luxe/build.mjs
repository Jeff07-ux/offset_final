// Builds the OFFSET luxe variants: luxe-<id>.html at the repo root (ring.js loads its photos by
// relative path, so the pages must live beside index.html) and the luxe.html index.
// Shared parts come straight from index.html so the film section stays byte-identical.
// Run: node designs/luxe/build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const index = readFileSync(join(root, 'index.html'), 'utf8');

const between = (a, b) => {
  const i = index.indexOf(a);
  const j = index.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error(`marker not found: ${a} / ${b}`);
  return index.slice(i, j);
};
const services = between('<!-- SERVICES STRIP', '<main>').trimEnd();
const film = between('<!-- FILM PRODUCTION -->', '<!-- PHOTOGRAPHY -->').trimEnd();
const carousel = between('<!-- Previous CSS carousel', '</section>\n\n      <!-- WEB DESIGN').trimEnd();

const chevron = '<svg viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5 1.5 11.5" /></svg>';

export const shared = {
  positioning: 'We are a creative agency bringing together film production, photography and web design to give real estate and hospitality brands a stronger digital presence.',
  promise: 'We aim to help your business thrive in the real estate market.',
  visionLead: 'We create distinctive websites that bring your brand, content and customer experience together. From thoughtful design and responsive development to SEO-focused structure, relevant content and seamless enquiry journeys, every detail helps your business be found, understood and remembered.',
  layers: [
    { t: 'Design', d: 'Layout, type and imagery that carry your brand and the feel of the place.', img: 'assets/img/luxe/photo-06.webp', alt: 'Living room with a blue abstract painting and soft armchairs' },
    { t: 'Development', d: 'A responsive build that works as well on a phone as on a desktop.', img: 'assets/img/luxe/photo-07.webp', alt: 'Tall black-framed glass doors opening onto a turquoise pool' },
    { t: 'SEO and content', d: 'Clear structure and relevant content, so the right people find you.', img: 'assets/img/luxe/photo-05.webp', alt: 'Courtyard pool between stone walls and climbing plants' },
    { t: 'Enquiries', d: 'A short, seamless path from first look to booking a viewing.', img: 'assets/img/luxe/photo-08.webp', alt: 'Breakfast tray with fruit and orange juice on a grey bed' },
  ],
  chevron,
  link: (href, label) => `<a class="lx-link" href="${href}">${label} ${chevron}</a>`,
  ctas: (light = false) => `<div class="lx-ctas"><a class="lx-btn${light ? ' lx-btn--light' : ''}" href="#film">Explore our work</a><a class="lx-link" href="#web">Plan your website ${chevron}</a></div>`,
  letters: (cls = '') => `<img data-tilt src="assets/img/offset-letters-3d.webp" alt="" class="select-none ${cls}" width="2655" height="2070" />`,
};

const photo = `<!-- PHOTOGRAPHY: ring on the right, larger title with its paragraph underneath -->
      <section id="photography" class="lx-photo photo-section" aria-labelledby="photo-title">
        <div class="lx-wrap lx-photo__grid">
          <div class="lx-photo__copy">
            <h2 id="photo-title" data-light class="lx-photo__title">Photography</h2>
            <p data-reveal class="lx-intro lx-photo__lead">Carefully composed images that reveal the character of a space, from architecture and interiors to the details that make it distinctive.</p>
            <a data-reveal class="lx-btn lx-btn--ghost" href="#photography">See more photos</a>
          </div>
          <div data-reveal="scale" class="photo-ring" data-ring-gallery>
            <canvas class="ring-canvas" tabindex="0" aria-label="A ring of photographs. Scroll sideways or drag to turn it, left and right arrows turn it, Enter opens the front photograph in the gallery."></canvas>
            <div class="ring-numbers" aria-hidden="true"></div>
            <button type="button" class="ring-front-view">Front view</button>
            <p class="ring-caption" aria-live="polite"><span class="ring-count"></span><span class="ring-mask"><span class="ring-title"></span></span></p>
          </div>
        </div>
        ${carousel}
      </section>`;

const foot = `<footer class="lx-foot">
    <div class="lx-wrap">
      <span class="lx-caption">OFFSET. Film, photography and web design for real estate and hospitality.</span>
      <nav aria-label="Footer"><a href="#film">Film Production</a><a href="#photography">Photography</a><a href="#web">Web Design</a></nav>
    </div>
  </footer>`;

function page(v) {
  return `<!doctype html>
<html lang="en">
<script>document.documentElement.classList.add('js')</script>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OFFSET (${v.skill} ${v.letter.toUpperCase()}: ${v.name}) | Film, Photography &amp; Web Design for Real Estate</title>
  <meta name="description" content="OFFSET is a creative agency bringing together film production, photography and web design for real estate and hospitality brands." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Poppins:wght@400;500&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900${v.fonts ? '&' + v.fonts : ''}&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/css/style.css?v=7" />
  <link rel="stylesheet" href="assets/css/ring.css?v=12" />
  <link rel="stylesheet" href="assets/css/luxe/base.css?v=1" />
  <style>
    /* Film Production stays exactly as approved: its original typeface and rhythm */
    .lx #film { font-family: var(--font-sans); letter-spacing: normal; line-height: 1.5; }
    .lx .lx-film { padding-block: calc(var(--lx-section) * .5) 0; }
${v.css}
  </style>
</head>
<body class="lx font-sans overflow-x-hidden ${v.bodyClass || ''}">
  ${v.hero.trim()}

  <div class="relative mx-auto max-w-[1440px]">
    ${services}
  </div>

  <main>
    <div class="lx-film relative mx-auto max-w-[1440px]">
      ${film}
    </div>

      ${photo}

      ${v.vision.trim()}
  </main>

  ${foot}
  <script src="assets/js/ring.js?v=13" defer></script>
  <script src="assets/js/film.js?v=7" defer></script>
  <script src="assets/js/motion.js?v=7" defer></script>
  <script src="assets/js/luxe.js?v=1" defer></script>
</body>
</html>
`;
}

const files = readdirSync(join(here, 'variants')).filter((f) => f.endsWith('.mjs')).sort();
const built = [];
for (const f of files) {
  const mod = await import(pathToFileURL(join(here, 'variants', f)).href);
  for (const v of mod.default(shared)) {
    const out = `luxe-${v.id}.html`;
    writeFileSync(join(root, out), page(v));
    built.push({ ...v, out });
  }
}

const rows = built.map((v) => `    <li><a href="${v.out}"><strong>${v.skill} ${v.letter.toUpperCase()}</strong><em>${v.name}</em><span>${v.note}</span></a></li>`).join('\n');
writeFileSync(join(root, 'luxe.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OFFSET luxe variants</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    body { margin: 0; padding: 96px clamp(22px, 5vw, 96px); background: #F9F9F7; color: #111315; font: 17px/1.47 Inter, -apple-system, sans-serif; letter-spacing: -0.022em; }
    h1 { margin: 0 0 12px; font-size: clamp(40px, 5vw, 64px); font-weight: 600; letter-spacing: -0.025em; line-height: 1.05; }
    p { margin: 0 0 56px; color: #626B70; max-width: 60ch; font-size: 21px; line-height: 1.38; }
    ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
    a { display: grid; gap: 4px; padding: 24px; border-radius: 20px; background: #fff; text-decoration: none; color: inherit; box-shadow: inset 0 0 0 1px #DCE0DF; transition: box-shadow .3s; height: 100%; box-sizing: border-box; }
    a:hover { box-shadow: inset 0 0 0 1px #A8B0B2, 0 12px 32px -16px rgba(17,19,21,.18); }
    strong { font-size: 14px; font-weight: 600; color: #626B70; }
    em { font-style: normal; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
    span { color: #626B70; font-size: 15px; }
  </style>
</head>
<body>
  <h1>OFFSET luxe variants</h1>
  <p>Two homepages per design skill. Client palette, Apple spacing, type scale and buttons. Film Production unchanged; Photography has the ring on the right with a larger title and its paragraph underneath; About and Your vision are new in each.</p>
  <ol>
${rows}
  </ol>
</body>
</html>
`);
console.log(`built ${built.length} pages`);
