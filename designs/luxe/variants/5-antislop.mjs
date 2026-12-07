// antislop: every element passes the purpose test. No glow, no badges, no decorative dots, no loops added,
// no scroll effects added (MOTION dial 2: entrance reveals already on the page, hover states, nothing else).
// One accent: ink. Radius scale: 20px for photographs, pill for buttons, nothing else rounded.
// A "Plain statement": the positioning line is the headline, one wide photograph, a definition list for the layers.
// B "Two columns": promise beside a real interior, layers as a short list with the photograph each one is about.
export default (s) => [
  {
    id: 'antislop-a', skill: 'antislop', letter: 'a', name: 'Plain statement',
    note: 'Restraint: the positioning line is the headline, one wide photograph, no effects; vision as a two-column definition list',
    bodyClass: 'aa',
    css: `
    .aa, .ab { --lx-radius: 20px; }
    .aa-hero { padding-block: clamp(32px, 5vw, 72px) clamp(72px, 8vw, 120px); }
    .aa-hero__mark { width: 200px; margin-bottom: clamp(32px, 4vw, 56px); }
    .aa-hero .lx-hero-title { font-size: clamp(34px, 4.2vw, 64px); font-weight: 500; max-width: 26ch; line-height: 1.1; }
    .aa-hero__row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px 48px; margin-top: 36px; }
    .aa-hero__row .lx-intro { color: var(--lx-ink); max-width: 34ch; }
    .aa-hero__photo { margin-top: clamp(48px, 5vw, 80px); aspect-ratio: 21 / 9; }
    @media (max-width: 720px) { .aa-hero__photo { aspect-ratio: 4 / 3; } }
    .aa-vz { display: grid; gap: 28px; justify-items: start; }
    .aa-vz .lx-intro { max-width: 52ch; }
    .aa-dl { display: grid; margin-top: 56px; width: 100%; border-top: 1px solid var(--lx-ink); }
    .aa-dl > div { display: grid; gap: 8px; padding-block: 28px; }
    .aa-dl dt { font-weight: 600; font-size: var(--lx-t-h3); letter-spacing: -0.015em; line-height: 1.14; }
    .aa-dl dd { margin: 0; color: var(--lx-ink-2); max-width: 46ch; }
    @media (min-width: 900px) {
      .aa-dl { grid-template-columns: 1fr 1fr; column-gap: 64px; }
      .aa-dl > div { grid-template-columns: 200px 1fr; gap: 24px; }
    }`,
    hero: `
  <header class="aa-hero" aria-label="About OFFSET">
    <div class="lx-wrap">
      <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('aa-hero__mark').replace('data-tilt ', '')}</h1>
      <p data-intro="1" class="lx-hero-title">${s.positioning}</p>
      <div class="aa-hero__row" data-intro="2">
        <p class="lx-intro">${s.promise}</p>
        ${s.ctas()}
      </div>
      <div class="aa-hero__photo lx-frame" data-intro="3"><img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" fetchpriority="high" width="1600" height="900" /></div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap aa-vz">
          <h2 id="web-title" data-reveal class="lx-h2">Your vision. Online.</h2>
          <p data-reveal class="lx-intro">${s.visionLead}</p>
          <a data-reveal class="lx-btn" href="#web">Plan your website</a>
          <dl class="aa-dl">
            ${s.layers.map((l) => `<div><dt>${l.t}</dt><dd>${l.d}</dd></div>`).join('\n            ')}
          </dl>
        </div>
      </section>`,
  },
  {
    id: 'antislop-b', skill: 'antislop', letter: 'b', name: 'Two columns',
    note: 'The promise beside a real interior; vision as a sticky summary and a short list, each layer with its own photograph',
    bodyClass: 'ab',
    css: `
    .ab-hero { padding-block: clamp(32px, 5vw, 72px) clamp(72px, 8vw, 120px); }
    .ab-hero__grid { display: grid; gap: 48px; align-items: center; }
    .ab-hero__copy { display: grid; gap: 28px; justify-items: start; }
    .ab-hero__mark { width: 180px; }
    .ab-hero .lx-hero-title { font-size: clamp(40px, 4.8vw, 72px); max-width: 14ch; }
    .ab-hero .lx-intro { max-width: 40ch; }
    .ab-hero__photo { aspect-ratio: 4 / 5; max-height: 80dvh; }
    @media (min-width: 1024px) { .ab-hero__grid { grid-template-columns: 1fr 1fr; gap: clamp(48px, 6vw, 112px); } }
    .ab-vz__title { font-size: clamp(48px, 6.4vw, 96px); margin-bottom: clamp(48px, 5vw, 80px); }
    .ab-vz__grid { display: grid; gap: 48px; }
    .ab-vz__sum { display: grid; gap: 28px; justify-items: start; align-content: start; }
    .ab-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 40px; }
    .ab-list li { display: grid; grid-template-columns: 112px 1fr; gap: 24px; align-items: start; }
    .ab-list .lx-frame { aspect-ratio: 1; border-radius: 14px; }
    .ab-list .lx-body { margin-top: 8px; max-width: 42ch; }
    @media (min-width: 1024px) {
      .ab-vz__grid { grid-template-columns: 5fr 6fr; gap: clamp(48px, 7vw, 128px); }
      .ab-vz__sum { position: sticky; top: 15vh; }
      .ab-list li { grid-template-columns: 160px 1fr; gap: 32px; }
    }`,
    hero: `
  <header class="ab-hero" aria-label="About OFFSET">
    <div class="lx-wrap ab-hero__grid">
      <div class="ab-hero__copy">
        <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('ab-hero__mark').replace('data-tilt ', '')}</h1>
        <p data-intro="1" class="lx-hero-title">${s.promise}</p>
        <p data-intro="2" class="lx-intro">${s.positioning}</p>
        <div data-intro="3">${s.ctas()}</div>
      </div>
      <div class="ab-hero__photo lx-frame" data-intro="2"><img class="lx-img" src="assets/img/luxe/photo-06.webp" alt="Living room with a blue abstract painting and soft armchairs" fetchpriority="high" /></div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <h2 id="web-title" data-reveal class="lx-h2 ab-vz__title">Your vision. Online.</h2>
          <div class="ab-vz__grid">
            <div class="ab-vz__sum">
              <p data-reveal class="lx-intro">${s.visionLead}</p>
              <a data-reveal class="lx-btn" href="#web">Plan your website</a>
            </div>
            <ul class="ab-list">
              ${s.layers.map((l) => `<li data-reveal><div class="lx-frame"><img class="lx-img" src="${l.img}" alt="${l.alt}" loading="lazy" /></div><div><h3 class="lx-h3">${l.t}</h3><p class="lx-body">${l.d}</p></div></li>`).join('\n              ')}
            </ul>
          </div>
        </div>
      </section>`,
  },
];
