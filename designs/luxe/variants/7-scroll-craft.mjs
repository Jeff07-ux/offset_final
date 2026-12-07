// scroll-craft. Self-authored under explicit creative delegation ("use all the design skills").
// Journey: recognition (about) > substance (film, unchanged) > range (photography) > commitment (vision).
// Feeling curve: poise > curiosity > attention > resolution. Peak lives in the vision section of each.
// A "Depth planes": four planes in the hero (photo, chrome letters occluding its edge, copy, light) move at
//   different rates; the vision is a sticky stack where each layer lands on top of the last.
// B "Curtain": the hero photograph opens from a framed card to full bleed as you scroll; the vision pans
//   sideways through the four layers while the page holds still.
const stackCss = (n) => Array.from({ length: n }, (_, i) => `.sa-card:nth-child(${i + 1}) { top: calc(12vh + ${i * 28}px); }`).join('\n    ');
export default (s) => [
  {
    id: 'scroll-craft-a', skill: 'scroll-craft', letter: 'a', name: 'Depth planes',
    note: 'Hero in four depth planes (photo, chrome letters overlapping it, copy, light); vision as a sticky stack of layer cards',
    bodyClass: 'sa',
    css: `
    .sa-hero { position: relative; min-height: 100dvh; padding: clamp(24px, 4vw, 56px) var(--lx-gutter) 0; overflow: clip; display: grid; grid-template-rows: auto 1fr; }
    .sa-hero__copy { position: relative; z-index: 3; display: grid; gap: 22px; max-width: 620px; }
    .sa-hero__copy .lx-hero-title { font-size: clamp(40px, 4.8vw, 76px); }
    .sa-hero__scene { position: relative; min-height: 52vh; margin-top: clamp(24px, 3vw, 40px); }
    .sa-plane-photo { position: absolute; left: 0; right: 0; bottom: 0; height: 88%; z-index: 1; border-radius: 32px 32px 0 0; }
    .sa-plane-letters { position: absolute; z-index: 2; right: 4%; top: -22%; width: min(560px, 50vw); filter: drop-shadow(0 30px 34px rgba(17,19,21,.28)); }
    .sa-plane-light { position: absolute; z-index: 2; inset: auto -10% 40% -10%; height: 40%; pointer-events: none; background: radial-gradient(50% 50% at 60% 50%, rgba(249,249,247,.55), transparent 70%); mix-blend-mode: soft-light; }
    @media (max-width: 900px) { .sa-plane-letters { top: -14%; width: 64vw; right: 2%; } .sa-hero__scene { min-height: 46vh; } }
    .sa-vz__head { display: grid; gap: 24px; max-width: 760px; margin-bottom: clamp(48px, 5vw, 80px); }
    .sa-stack { list-style: none; padding: 0; margin: 0; display: grid; gap: 28px; }
    .sa-card { position: sticky; display: grid; overflow: hidden; border-radius: var(--lx-radius); min-height: min(70vh, 620px); box-shadow: 0 -12px 40px -24px rgba(17,19,21,.3); }
    ${stackCss(4)}
    .sa-card:nth-child(odd) { background: var(--lx-white); box-shadow: inset 0 0 0 1px var(--lx-surface), 0 -12px 40px -24px rgba(17,19,21,.3); }
    .sa-card:nth-child(2) { background: var(--lx-ink); color: var(--lx-bg); }
    .sa-card:nth-child(4) { background: var(--lx-surface); }
    .sa-card:nth-child(2) .lx-body { color: var(--lx-silver); }
    .sa-card__txt { padding: clamp(32px, 4vw, 64px); display: grid; align-content: end; gap: 14px; }
    .sa-card__txt h3 { font-size: clamp(32px, 3.6vw, 56px); font-weight: 600; letter-spacing: -0.03em; line-height: 1.04; }
    .sa-card__txt .lx-body { max-width: 36ch; font-size: var(--lx-t-intro); line-height: 1.38; }
    .sa-card figure { margin: 0; min-height: 260px; }
    @media (min-width: 900px) { .sa-card { grid-template-columns: 5fr 6fr; } }
    .sa-vz__cta { display: flex; justify-content: center; margin-top: 64px; }
    @media (prefers-reduced-motion: reduce) { .sa-card { position: relative; top: auto !important; } }`,
    hero: `
  <header class="sa-hero" aria-label="About OFFSET">
    <div class="sa-hero__copy" data-depth="-0.12">
      <p data-intro="2" class="lx-hero-title">${s.promise}</p>
      <p data-intro="3" class="lx-intro">${s.positioning}</p>
      <div data-intro="4">${s.ctas()}</div>
    </div>
    <div class="sa-hero__scene">
      <div class="sa-plane-photo lx-frame" data-depth="0.18" data-intro="1"><img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" fetchpriority="high" /></div>
      <h1 class="sa-plane-letters" data-depth="-0.06" data-intro="0"><span class="sr-only">OFFSET</span>${s.letters()}</h1>
      <div class="sa-plane-light" data-depth="0.3" aria-hidden="true"></div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <div class="sa-vz__head">
            <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,6.4vw,96px)">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
          </div>
          <ol class="sa-stack">
            ${s.layers.map((l) => `<li class="sa-card"><div class="sa-card__txt"><h3>${l.t}</h3><p class="lx-body">${l.d}</p></div><figure><img class="lx-img" src="${l.img}" alt="${l.alt}" loading="lazy" /></figure></li>`).join('\n            ')}
          </ol>
          <div class="sa-vz__cta" data-reveal><a class="lx-btn" href="#web">Plan your website</a></div>
        </div>
      </section>`,
  },
  {
    id: 'scroll-craft-b', skill: 'scroll-craft', letter: 'b', name: 'Curtain',
    note: 'The hero photograph opens from a framed card to full bleed as you scroll; vision pans sideways through the layers',
    bodyClass: 'sb',
    css: `
    .sb-hero { position: relative; height: 200vh; }
    .sb-hero__stick { position: sticky; top: 0; height: 100vh; height: 100dvh; display: grid; place-items: center; overflow: hidden; }
    .sb-hero__photo { position: absolute; inset: 0; clip-path: inset(calc(var(--sb-top, 36%) * (1 - var(--p, 0))) calc(var(--sb-side, 24%) * (1 - var(--p, 0))) calc(8% * (1 - var(--p, 0))) round calc(32px * (1 - var(--p, 0)))); }
    .sb-hero__photo img { transform: scale(calc(1.18 - .18 * var(--p, 0))); }
    .sb-hero__photo::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(17,19,21,.6), rgba(17,19,21,0) 55%); opacity: var(--p, 0); }
    .sb-hero__top { position: absolute; top: clamp(24px, 4vw, 56px); left: 0; right: 0; text-align: center; padding-inline: var(--lx-gutter); opacity: calc(1 - var(--p, 0) * 2.2); }
    .sb-hero__mark { width: min(180px, 40vw); margin: 0 auto 4px; }
    @media (max-width: 720px) { .sb-hero__photo { --sb-top: 42%; --sb-side: 6%; } }
    .sb-hero__top .lx-hero-title { font-size: clamp(26px, 2.8vw, 44px); max-width: 30ch; margin-inline: auto; }
    .sb-hero__end { position: absolute; left: var(--lx-gutter); right: var(--lx-gutter); bottom: clamp(32px, 5vw, 72px); display: grid; gap: 24px; max-width: 720px; color: var(--lx-bg);
      opacity: clamp(0, calc(var(--p, 0) * 2.5 - 1.4), 1); transform: translateY(calc((1 - var(--p, 0)) * 40px)); }
    .sb-hero__end .lx-intro { color: rgba(249,249,247,.92); font-size: clamp(21px, 2vw, 30px); }
    .sb-hero__end .lx-link { color: var(--lx-bg); }
    .sb-pan { position: relative; height: 320vh; }
    .sb-pan__stick { position: sticky; top: 0; height: 100vh; height: 100dvh; overflow: hidden; display: grid; align-content: center; gap: clamp(32px, 4vw, 56px); }
    .sb-pan__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 24px; }
    .sb-pan__head > div { display: grid; gap: 16px; max-width: 640px; }
    .sb-pan__vp { overflow: hidden; }
    .sb-pan__track { display: flex; gap: 24px; width: max-content; padding-inline: var(--lx-gutter); transform: translateX(calc(var(--pan, 0px) * -1 * var(--p, 0))); will-change: transform; }
    .sb-panel { width: min(78vw, 560px); display: grid; gap: 18px; }
    .sb-panel .lx-frame { aspect-ratio: 16 / 11; }
    .sb-panel .lx-body { max-width: 40ch; margin-top: -6px; }
    .sb-panel--lead { width: min(78vw, 420px); align-content: center; }
    .sb-panel--lead .lx-intro { color: var(--lx-ink); }
    .sb-bar { height: 2px; background: var(--lx-surface); border-radius: 2px; overflow: hidden; }
    .sb-bar i { display: block; height: 100%; background: var(--lx-ink); transform-origin: left; transform: scaleX(var(--p, 0)); }
    @media (prefers-reduced-motion: reduce) {
      .sb-hero, .sb-pan { height: auto; }
      .sb-hero__stick, .sb-pan__stick { position: relative; height: auto; min-height: 100dvh; }
      .sb-hero__top { opacity: 0; }
      .sb-pan__vp { overflow-x: auto; }
      .sb-pan__track { transform: none; }
    }`,
    hero: `
  <header class="sb-hero" aria-label="About OFFSET" data-lx-progress="pin">
    <div class="sb-hero__stick">
      <div class="sb-hero__photo"><img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" fetchpriority="high" /></div>
      <div class="sb-hero__top">
        <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('sb-hero__mark').replace('data-tilt ', '')}</h1>
        <p data-intro="1" class="lx-hero-title">${s.promise}</p>
      </div>
      <div class="sb-hero__end">
        <p class="lx-intro">${s.positioning}</p>
        ${s.ctas(true)}
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="sb-pan" aria-labelledby="web-title" data-lx-progress="pin">
        <div class="sb-pan__stick">
          <div class="lx-wrap sb-pan__head">
            <div>
              <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,6vw,92px)">Your vision. Online.</h2>
            </div>
            <a class="lx-btn" href="#web">Plan your website</a>
          </div>
          <div class="sb-pan__vp">
            <ol class="sb-pan__track" data-lx-pan>
              <li class="sb-panel sb-panel--lead"><p class="lx-intro">${s.visionLead}</p></li>
              ${s.layers.map((l) => `<li class="sb-panel"><div class="lx-frame"><img class="lx-img" src="${l.img}" alt="${l.alt}" loading="lazy" /></div><h3 class="lx-h3">${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n              ')}
            </ol>
          </div>
          <div class="lx-wrap"><div class="sb-bar" aria-hidden="true"><i></i></div></div>
        </div>
      </section>`,
  },
];
