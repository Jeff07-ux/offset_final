// design-taste-frontend. Design read: premium agency landing for property and hospitality owners,
// Apple-calm language, dials VARIANCE 7 / MOTION 5 / DENSITY 3. Sans display (Inter Tight), one accent: ink.
// A "Split and bento": asymmetric split hero, vision as an exact four-cell bento with real imagery.
// B "Full-bleed media": photographic hero with a scrim only under the copy, vision as a snap rail.
export default (s) => [
  {
    id: 'taste-a', skill: 'design-taste-frontend', letter: 'a', name: 'Split and bento',
    note: 'Asymmetric split hero with chrome letters over the villa; vision as a four-cell bento (two photos, one ink, one silver)',
    fonts: 'family=Inter+Tight:wght@500;600',
    bodyClass: 'ta',
    css: `
    .ta, .tb { --lx-font-display: "Inter Tight", "Inter", -apple-system, sans-serif; --lx-display-track: -0.035em; }
    .ta-hero { padding-block: clamp(24px, 4vw, 64px) clamp(64px, 7vw, 112px); }
    .ta-hero__grid { display: grid; gap: 40px; align-items: center; }
    .ta-hero__copy { display: flex; flex-direction: column; gap: 28px; }
    .ta-hero__copy .lx-hero-title { font-size: clamp(44px, 5.2vw, 80px); max-width: 13ch; }
    .ta-hero__copy .lx-intro { max-width: 38ch; }
    .ta-hero__media { position: relative; }
    .ta-hero__photo { aspect-ratio: 4 / 5; max-height: 78dvh; width: 100%; }
    .ta-hero__mark { position: absolute; left: -12%; bottom: -8%; width: 62%; filter: drop-shadow(0 24px 30px rgba(17,19,21,.18)); }
    @media (min-width: 1024px) { .ta-hero__grid { grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: clamp(48px, 6vw, 112px); } }
    @media (max-width: 1023px) { .ta-hero__mark { left: 4%; width: 52%; } }
    .ta-vz__head { display: flex; flex-direction: column; gap: 24px; align-items: flex-start; max-width: 720px; margin-bottom: 56px; }
    .ta-bento { display: grid; gap: 20px; }
    .ta-cell { position: relative; overflow: hidden; border-radius: var(--lx-radius); padding: clamp(28px, 3vw, 44px); display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; min-height: 320px; }
    .ta-cell .lx-body { max-width: 34ch; }
    .ta-cell--img { padding: 0; background: var(--lx-white); box-shadow: inset 0 0 0 1px var(--lx-surface); }
    .ta-cell--img figure { flex: 1; min-height: 0; margin: 0; overflow: hidden; }
    .ta-cell--img .ta-cell__txt { padding: 28px clamp(28px, 3vw, 44px) 36px; display: grid; gap: 10px; }
    .ta-cell--ink { background: var(--lx-ink); color: var(--lx-bg); }
    .ta-cell--ink .lx-h3 { color: var(--lx-bg); }
    .ta-cell--ink .lx-body { color: var(--lx-silver); }
    .ta-cell--ink::before { content: ""; position: absolute; inset: auto -20% -60% auto; width: 80%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, rgba(168,176,178,.28), transparent); }
    .ta-cell--silver { background: var(--lx-surface); }
    .ta-cell img { transition: transform 1.2s var(--lx-ease); }
    .ta-cell:hover img { transform: scale(1.03); }
    @media (min-width: 900px) {
      .ta-bento { grid-template-columns: repeat(12, 1fr); grid-auto-rows: 300px; }
      .ta-cell:nth-child(1) { grid-column: span 7; grid-row: span 2; }
      .ta-cell:nth-child(2) { grid-column: span 5; }
      .ta-cell:nth-child(3) { grid-column: span 5; }
      .ta-cell:nth-child(4) { grid-column: span 12; flex-direction: row; min-height: 300px; }
      .ta-cell:nth-child(4) figure { flex: 0 0 58%; }
      .ta-cell:nth-child(4) .ta-cell__txt { align-self: center; }
    }`,
    hero: `
  <header class="ta-hero" aria-label="About OFFSET">
    <div class="lx-wrap ta-hero__grid">
      <div class="ta-hero__copy">
        <h1 data-intro="1" class="lx-hero-title">${s.promise}</h1>
        <p data-intro="2" class="lx-intro">${s.positioning}</p>
        <div data-intro="3">${s.ctas()}</div>
      </div>
      <div class="ta-hero__media" data-intro="0">
        <div class="ta-hero__photo lx-frame"><img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" fetchpriority="high" /></div>
        <span class="sr-only">OFFSET</span>${s.letters('ta-hero__mark')}
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <div class="ta-vz__head">
            <h2 id="web-title" data-words class="lx-h2">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
            <a data-reveal class="lx-btn" href="#web">Plan your website</a>
          </div>
          <div class="ta-bento">
            <article class="ta-cell ta-cell--img" data-lx-in="0"><figure><img class="lx-img" src="${s.layers[0].img}" alt="${s.layers[0].alt}" loading="lazy" /></figure><div class="ta-cell__txt"><h3 class="lx-h3">${s.layers[0].t}</h3><p class="lx-body">${s.layers[0].d}</p></div></article>
            <article class="ta-cell ta-cell--ink" data-lx-in="1"><h3 class="lx-h3">${s.layers[1].t}</h3><p class="lx-body">${s.layers[1].d}</p></article>
            <article class="ta-cell ta-cell--silver" data-lx-in="2"><h3 class="lx-h3">${s.layers[2].t}</h3><p class="lx-body">${s.layers[2].d}</p></article>
            <article class="ta-cell ta-cell--img" data-lx-in="3"><figure><img class="lx-img" src="${s.layers[3].img}" alt="${s.layers[3].alt}" loading="lazy" /></figure><div class="ta-cell__txt"><h3 class="lx-h3">${s.layers[3].t}</h3><p class="lx-body">${s.layers[3].d}</p></div></article>
          </div>
        </div>
      </section>`,
  },
  {
    id: 'taste-b', skill: 'design-taste-frontend', letter: 'b', name: 'Full-bleed media',
    note: 'Photographic hero with a scrim only under the copy; vision as a snap rail of four photographed layers',
    fonts: 'family=Inter+Tight:wght@500;600',
    bodyClass: 'tb',
    css: `
    .tb-hero { padding: 12px; }
    .tb-hero__stage { position: relative; isolation: isolate; min-height: calc(100dvh - 24px); border-radius: var(--lx-radius); overflow: hidden; display: grid; align-content: end; color: var(--lx-bg); }
    .tb-hero__stage > img { position: absolute; inset: 0; z-index: -2; }
    .tb-hero__stage::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(to top, rgba(17,19,21,.72) 0%, rgba(17,19,21,.32) 38%, rgba(17,19,21,0) 62%); }
    .tb-hero__bar { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between; align-items: center; padding: 20px clamp(20px, 3vw, 40px); }
    .tb-hero__mark { width: 132px; filter: drop-shadow(0 6px 14px rgba(17,19,21,.35)); }
    .tb-hero__bar nav { display: flex; gap: 24px; padding: 10px 22px; border-radius: 980px; background: rgba(17,19,21,.38); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
    .tb-hero__bar nav a { color: var(--lx-bg); text-decoration: none; font-size: 14px; opacity: .9; }
    .tb-hero__bar nav a:hover { opacity: 1; text-decoration: underline; text-underline-offset: 4px; }
    .tb-hero__copy { display: grid; gap: 24px; padding: clamp(28px, 4vw, 64px); max-width: 980px; }
    .tb-hero__copy .lx-hero-title { color: var(--lx-bg); font-size: clamp(40px, 5.4vw, 84px); max-width: 15ch; }
    .tb-hero__copy .lx-intro { color: rgba(249,249,247,.86); max-width: 44ch; }
    .tb-hero__copy .lx-link { color: var(--lx-bg); }
    @media (max-width: 720px) { .tb-hero__bar nav { display: none; } }
    .tb-vz__top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px; margin-bottom: 48px; }
    .tb-vz__top > div:first-child { display: grid; gap: 24px; max-width: 680px; justify-items: start; }
    .tb-vz__nav { display: flex; gap: 12px; }
    .tb-vz__nav button { width: 48px; height: 48px; border-radius: 50%; border: 0; background: var(--lx-surface); color: var(--lx-ink); display: grid; place-items: center; cursor: pointer; transition: background-color .3s; }
    .tb-vz__nav button:hover:not(:disabled) { background: var(--lx-silver); }
    .tb-vz__nav button:disabled { opacity: .4; cursor: default; }
    .tb-vz__nav svg { width: 9px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.8; }
    .tb-rail { display: grid; grid-auto-flow: column; grid-auto-columns: min(82vw, 400px); gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding-inline: var(--lx-gutter); scroll-padding-inline: var(--lx-gutter); padding-bottom: 8px; }
    .tb-rail::-webkit-scrollbar { display: none; }
    .tb-card { scroll-snap-align: start; display: grid; gap: 20px; align-content: start; }
    .tb-card .lx-frame { aspect-ratio: 4 / 5; }
    .tb-card .lx-body { margin-top: -10px; }
    @media (min-width: 1440px) { .tb-rail { padding-inline: calc((100vw - 1440px) / 2 + var(--lx-gutter)); } }`,
    hero: `
  <header class="tb-hero" aria-label="About OFFSET">
    <div class="tb-hero__stage">
      <img class="lx-img" src="assets/img/luxe/photo-01.webp" alt="Terracotta villa roof terrace with potted plants under a clear sky" fetchpriority="high" />
      <div class="tb-hero__bar">
        <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('tb-hero__mark').replace('data-tilt ', '')}</h1>
        <nav aria-label="Sections"><a href="#film">Film</a><a href="#photography">Photography</a><a href="#web">Web design</a></nav>
      </div>
      <div class="tb-hero__copy">
        <p data-intro="1" class="lx-hero-title">${s.promise}</p>
        <p data-intro="2" class="lx-intro">${s.positioning}</p>
        <div data-intro="3"><div class="lx-ctas"><a class="lx-btn lx-btn--light" href="#film">Explore our work</a><a class="lx-link" href="#web">Plan your website ${s.chevron}</a></div></div>
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title" data-lx-rail>
        <div class="lx-wrap tb-vz__top">
          <div>
            <h2 id="web-title" data-words class="lx-h2">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
            <a data-reveal class="lx-btn" href="#web">Plan your website</a>
          </div>
          <div class="tb-vz__nav">
            <button type="button" data-rail-prev aria-label="Previous layer"><svg viewBox="0 0 9 15" aria-hidden="true"><path d="M7.5 1.5 1.5 7.5l6 6" /></svg></button>
            <button type="button" data-rail-next aria-label="Next layer"><svg viewBox="0 0 9 15" aria-hidden="true"><path d="m1.5 1.5 6 6-6 6" /></svg></button>
          </div>
        </div>
        <ol class="tb-rail" data-rail-track aria-label="What every website includes">
          ${s.layers.map((l, i) => `<li class="tb-card" data-lx-in="${i}"><div class="lx-frame"><img class="lx-img" src="${l.img}" alt="${l.alt}" loading="lazy" /></div><h3 class="lx-h3">${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n          ')}
        </ol>
      </section>`,
  },
];
