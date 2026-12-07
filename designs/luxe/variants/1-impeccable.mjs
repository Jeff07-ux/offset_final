// impeccable: two directions with one committed idea each.
// A "Chrome stage": Apple keynote reveal. The chrome letters stand on a silver floor, the promise is the headline.
// B "Atelier ledger": an editorial spread. The positioning line is the headline, set in the brand serif.
export default (s) => [
  {
    id: 'impeccable-a', skill: 'impeccable', letter: 'a', name: 'Chrome stage',
    note: 'Keynote-style centred reveal on a silver floor; vision as a framed photograph that settles as you scroll, four layers beneath',
    css: `
    .ia-hero { position: relative; overflow: clip; padding-block: clamp(40px, 6vw, 88px) clamp(72px, 8vw, 120px); text-align: center; }
    .ia-hero::after { content: ""; position: absolute; left: 50%; bottom: 0; width: min(1400px, 140vw); height: 46%; translate: -50% 0; z-index: -1;
      background: radial-gradient(50% 60% at 50% 100%, #DCE0DF 0%, rgba(220,224,223,.45) 45%, rgba(249,249,247,0) 75%); }
    .ia-hero__in { display: flex; flex-direction: column; align-items: center; }
    .ia-letters { width: min(420px, 70vw); margin-inline: auto; }
    .ia-promise { max-width: 15ch; margin-top: 8px; font-size: clamp(40px, 5.4vw, 80px); }
    .ia-pos { max-width: 40ch; margin-top: 24px; }
    .ia-hero .lx-ctas { justify-content: center; margin-top: 36px; }
    .ia-vz__head { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 24px; }
    .ia-vz__head .lx-intro { max-width: 46ch; }
    .ia-vz__frame { margin-top: clamp(56px, 6vw, 88px); aspect-ratio: 16 / 8; }
    .ia-vz__frame img { transform: scale(calc(1.12 - .12 * var(--p, 1))); transform-origin: 50% 60%; }
    .ia-vz__layers { display: grid; gap: 40px; margin-top: 56px; list-style: none; padding: 0; }
    .ia-vz__layers li { padding-top: 20px; border-top: 1px solid var(--lx-silver); }
    .ia-vz__layers .lx-body { margin-top: 10px; }
    @media (min-width: 768px) { .ia-vz__layers { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 1068px) { .ia-vz__layers { grid-template-columns: repeat(4, 1fr); gap: 32px; } }
    @media (prefers-reduced-motion: reduce) { .ia-vz__frame img { transform: none; } }`,
    hero: `
  <header class="ia-hero" aria-label="About OFFSET">
    <div class="lx-wrap ia-hero__in">
      <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('ia-letters')}</h1>
      <p data-intro="2" class="lx-hero-title ia-promise">${s.promise}</p>
      <p data-intro="3" class="lx-intro ia-pos">${s.positioning}</p>
      <div data-intro="4">${s.ctas()}</div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <div class="ia-vz__head">
            <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,6.4vw,96px)">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
            <a data-reveal class="lx-btn" href="#web">Plan your website</a>
          </div>
          <figure class="ia-vz__frame lx-frame" data-lx-progress="pass">
            <img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" loading="lazy" />
          </figure>
          <ol class="ia-vz__layers">
            ${s.layers.map((l, i) => `<li data-lx-in="${i}"><h3 class="lx-h3">${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n            ')}
          </ol>
        </div>
      </section>`,
  },
  {
    id: 'impeccable-b', skill: 'impeccable', letter: 'b', name: 'Atelier ledger',
    note: 'Editorial spread with the positioning line as a serif headline; vision as a ledger whose rows change the photograph',
    css: `
    .ib { --lx-font-display: "Bodoni Moda", Georgia, serif; --lx-display-weight: 400; --lx-display-track: -0.01em; }
    .ib-hero { padding-block: clamp(32px, 5vw, 72px) clamp(72px, 8vw, 120px); }
    .ib-hero__grid { display: grid; gap: 40px; }
    .ib-hero__mark { width: min(300px, 60vw); }
    .ib-hero__title { font-size: clamp(36px, 4.6vw, 68px); line-height: 1.08; max-width: 20ch; }
    .ib-hero__side { display: flex; flex-direction: column; justify-content: space-between; gap: 40px; }
    .ib-hero__promise { font-size: var(--lx-t-intro); line-height: 1.38; color: var(--lx-ink); max-width: 24ch; }
    .ib-hero__rule { height: 1px; background: var(--lx-silver); margin-block: clamp(48px, 5vw, 72px) 0; transform-origin: left; }
    @media (min-width: 1024px) {
      .ib-hero__grid { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); align-items: stretch; gap: 64px; }
      .ib-hero__side { align-items: flex-end; text-align: right; }
      .ib-hero__side .lx-ctas { justify-content: flex-end; }
    }
    .ib-vz__grid { display: grid; gap: 48px; }
    .ib .lx-photo__title { font-size: clamp(56px, 6vw, 96px); }
    .ib-vz__intro { display: flex; flex-direction: column; gap: 24px; align-items: flex-start; }
    .ib-vz__media { position: relative; aspect-ratio: 4 / 5; }
    .ib-vz__media img { position: absolute; inset: 0; opacity: 0; transition: opacity .7s var(--lx-ease), transform 1.2s var(--lx-ease); transform: scale(1.04); }
    .ib-vz__media img:first-child { opacity: 1; transform: none; }
    .ib-vz__list { list-style: none; padding: 0; margin: 0; border-top: 1px solid var(--lx-ink); }
    .ib-vz__row { display: grid; grid-template-columns: 56px 1fr; gap: 8px 24px; padding: 28px 0; border-bottom: 1px solid var(--lx-surface); cursor: default; }
    .ib-vz__row b { font: 400 15px/1.6 var(--lx-font-display); color: var(--lx-ink-2); font-variant-numeric: tabular-nums; }
    .ib-vz__row h3 { font: 400 clamp(28px, 2.6vw, 40px)/1.1 var(--lx-font-display); letter-spacing: -0.01em; transition: transform .5s var(--lx-ease); }
    .ib-vz__row p { grid-column: 2; max-width: 44ch; }
    .ib-vz__row:hover h3 { transform: translateX(8px); }
    ${[2, 3, 4].map((n) => `.ib-vz:has(.ib-vz__row:nth-child(${n}):hover) .ib-vz__media img:nth-child(${n}) { opacity: 1; transform: none; }`).join('\n    ')}
    .ib-vz:has(.ib-vz__row:not(:first-child):hover) .ib-vz__media img:first-child { opacity: 0; }
    @media (min-width: 1024px) {
      .ib-vz__grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(48px, 6vw, 112px); align-items: start; }
      .ib-vz__aside { position: sticky; top: 48px; display: grid; gap: 40px; }
      .ib-vz__media { aspect-ratio: 5 / 4; }
    }`,
    bodyClass: 'ib',
    hero: `
  <header class="ib-hero" aria-label="About OFFSET">
    <div class="lx-wrap">
      <div class="ib-hero__grid">
        <div>
          <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('ib-hero__mark')}</h1>
          <p data-intro="1" class="lx-hero-title ib-hero__title">${s.positioning}</p>
        </div>
        <div class="ib-hero__side">
          <p data-intro="3" class="ib-hero__promise">${s.promise}</p>
          <div data-intro="4">${s.ctas()}</div>
        </div>
      </div>
      <div data-wipe="left" class="ib-hero__rule" aria-hidden="true"></div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section ib-vz" aria-labelledby="web-title">
        <div class="lx-wrap ib-vz__grid">
          <div class="ib-vz__aside">
            <div class="ib-vz__intro">
              <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,5.6vw,88px)">Your vision. Online.</h2>
              <p data-reveal class="lx-body">${s.visionLead}</p>
              <a data-reveal class="lx-btn" href="#web">Plan your website</a>
            </div>
            <div class="ib-vz__media lx-frame" aria-hidden="true">
              ${s.layers.map((l) => `<img class="lx-img" src="${l.img}" alt="" loading="lazy" />`).join('')}
            </div>
          </div>
          <ol class="ib-vz__list">
            ${s.layers.map((l, i) => `<li class="ib-vz__row" data-lx-in="${i}"><b>0${i + 1}</b><h3>${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n            ')}
          </ol>
        </div>
      </section>`,
  },
];
