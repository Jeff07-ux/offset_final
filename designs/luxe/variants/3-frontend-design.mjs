// frontend-design. Subject: a studio that films, photographs and builds sites for villas and hotels.
// Spend boldness in one place per page, keep the rest quiet.
// A "Monolith": the chrome OFFSET letters at monument scale are the one bold thing; the vision section
//   swaps a single framed photograph as each layer reaches the middle of the screen.
// B "Letterbox": a cinematic 21:9 strip under the headline; the vision is the page's one dark room,
//   where the silver laptop finally appears.
export default (s) => [
  {
    id: 'frontend-design-a', skill: 'frontend-design', letter: 'a', name: 'Monolith',
    note: 'Chrome letters at monument scale with the statement set in a light serif; vision swaps one photograph per layer as you read',
    fonts: 'family=Newsreader:opsz,wght@6..72,300;6..72,400',
    bodyClass: 'fa',
    css: `
    .fa { --lx-font-serif-light: "Newsreader", Georgia, serif; }
    .fa-hero { padding-block: clamp(16px, 3vw, 40px) clamp(72px, 8vw, 128px); }
    .fa-hero__mark { width: min(880px, 100%); margin: 0 auto; }
    @media (min-width: 1024px) {
      .fa-hero > .lx-wrap { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px; align-items: center; min-height: calc(100dvh - 140px); }
      .fa-hero > .lx-wrap > h1 { grid-column: 2; grid-row: 1; margin-right: -3vw; }
      .fa-hero > .lx-wrap > .fa-hero__grid { grid-column: 1; grid-row: 1; grid-template-columns: 1fr !important; gap: 40px !important; margin-top: 0; }
    }
    .fa-hero__grid { display: grid; gap: 32px; margin-top: clamp(8px, 2vw, 24px); }
    .fa-hero__statement { font: 300 clamp(30px, 2.9vw, 46px)/1.16 var(--lx-font-serif-light); letter-spacing: -0.015em; color: var(--lx-ink); max-width: 24ch; text-wrap: balance; }
    .fa-hero__side { display: grid; gap: 28px; align-content: end; }
    .fa-hero__side .lx-intro { color: var(--lx-ink); }
    @media (min-width: 1024px) { .fa-hero__grid { grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 64px; align-items: end; } }
    .fa-vz__grid { display: grid; gap: 48px; }
    .fa-vz__title { font-size: clamp(48px, 6vw, 96px); }
    .fa-vz__lead { margin-top: 24px; max-width: 52ch; }
    .fa-vz__frame { position: relative; aspect-ratio: 4 / 5; }
    .fa-vz__frame img { position: absolute; inset: 0; opacity: 0; transform: scale(1.06); transition: opacity .8s var(--lx-ease), transform 1.4s var(--lx-ease); }
    .fa-vz__frame img.is-active { opacity: 1; transform: none; }
    .fa-vz__steps { list-style: none; margin: 56px 0 0; padding: 0; }
    .fa-step { min-height: 44vh; display: grid; align-content: center; gap: 14px; padding-block: 24px; color: var(--lx-silver); transition: color .5s var(--lx-ease); }
    .fa-step h3 { font: 300 clamp(36px, 3.6vw, 56px)/1.05 var(--lx-font-serif-light); letter-spacing: -0.02em; }
    .fa-step p { max-width: 38ch; color: inherit; transition: color .5s; }
    .fa-step.is-active { color: var(--lx-ink); }
    .fa-step.is-active p { color: var(--lx-ink-2); }
    .fa-vz__cta { margin-top: 24px; }
    @media (min-width: 1024px) {
      .fa-vz__grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(48px, 7vw, 128px); }
      .fa-vz__stick { position: sticky; top: 12vh; align-self: start; }
    }
    @media (max-width: 1023px) { .fa-vz__stick { position: sticky; top: 12px; z-index: 1; } .fa-vz__frame { aspect-ratio: 16 / 10; } .fa-step { min-height: 52vh; } }`,
    hero: `
  <header class="fa-hero" aria-label="About OFFSET">
    <div class="lx-wrap">
      <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('fa-hero__mark')}</h1>
      <div class="fa-hero__grid">
        <p data-intro="2" class="fa-hero__statement">${s.positioning}</p>
        <div class="fa-hero__side">
          <p data-intro="3" class="lx-intro">${s.promise}</p>
          <div data-intro="4">${s.ctas()}</div>
        </div>
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title" data-lx-steps>
        <div class="lx-wrap">
          <h2 id="web-title" data-words class="lx-h2 fa-vz__title">Your vision. Online.</h2>
          <p data-reveal class="lx-intro fa-vz__lead">${s.visionLead}</p>
          <div class="fa-vz__grid">
            <div class="fa-vz__stick">
              <div class="fa-vz__frame lx-frame" style="margin-top:56px">
                ${s.layers.map((l, i) => `<img class="lx-img" data-step-media="${i}" src="${l.img}" alt="${i === 0 ? 'Photographs of the kind of property we build websites for' : ''}" loading="lazy" />`).join('')}
              </div>
            </div>
            <div>
              <ol class="fa-vz__steps">
                ${s.layers.map((l) => `<li class="fa-step" data-step><h3>${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n                ')}
              </ol>
              <a class="lx-btn fa-vz__cta" href="#web">Plan your website</a>
            </div>
          </div>
        </div>
      </section>`,
  },
  {
    id: 'frontend-design-b', skill: 'frontend-design', letter: 'b', name: 'Letterbox',
    note: 'Headline over a cinematic 21:9 strip that opens as you scroll; vision is the one dark room, where the silver laptop lands',
    bodyClass: 'fb',
    css: `
    .fb-hero { padding-block: clamp(24px, 4vw, 56px) clamp(72px, 8vw, 120px); }
    .fb-hero__top { display: grid; gap: 28px; align-items: end; }
    .fb-hero__mark { width: 168px; margin-bottom: 20px; }
    .fb-hero__top .lx-hero-title { font-size: clamp(44px, 5.6vw, 88px); max-width: 14ch; }
    @media (min-width: 1024px) { .fb-hero__top { grid-template-columns: 1fr auto; } }
    .fb-strip { margin-top: clamp(40px, 4vw, 64px); aspect-ratio: 21 / 9; clip-path: inset(0 calc(8% * (1 - var(--p, 1))) round var(--lx-radius)); border-radius: 0; background: none; }
    .fb-strip img { transform: scale(calc(1.15 - .15 * var(--p, 1))); }
    .fb-hero__foot { display: grid; gap: 24px; margin-top: 40px; }
    .fb-hero__foot .lx-intro { max-width: 46ch; }
    .fb-hero__foot .lx-intro:last-child { color: var(--lx-ink); }
    @media (min-width: 900px) { .fb-hero__foot { grid-template-columns: 1fr 1fr; gap: 64px; } }
    @media (max-width: 720px) { .fb-strip { aspect-ratio: 4 / 3; } }
    .fb-vz { padding: 12px; }
    .fb-room { background: var(--lx-ink); color: var(--lx-bg); border-radius: var(--lx-radius); padding-block: var(--lx-section) clamp(48px, 6vw, 96px); overflow: hidden; }
    .fb-room .lx-h2 { color: var(--lx-bg); font-size: clamp(48px, 6.4vw, 96px); text-align: center; }
    .fb-room__lead { color: var(--lx-silver); text-align: center; max-width: 50ch; margin: 28px auto 0; }
    .fb-room__cta { display: flex; justify-content: center; margin-top: 36px; }
    .fb-room__grid { display: grid; margin-top: clamp(64px, 7vw, 104px); list-style: none; padding: 0; border-top: 1px solid #2A2E31; }
    .fb-room__grid li { padding: 32px 0; border-bottom: 1px solid #2A2E31; display: grid; gap: 10px; }
    .fb-room__grid h3 { color: var(--lx-bg); }
    .fb-room__grid p { color: var(--lx-silver); max-width: 40ch; }
    @media (min-width: 900px) {
      .fb-room__grid { grid-template-columns: 1fr 1fr; border-top: 0; }
      .fb-room__grid li { padding: 36px 48px 36px 0; border-bottom: 0; border-top: 1px solid #2A2E31; }
      .fb-room__grid li:nth-child(even) { padding-left: 48px; border-left: 1px solid #2A2E31; }
    }
    .fb-room__laptop { width: min(820px, 100%); margin: clamp(56px, 6vw, 96px) auto 0; }`,
    hero: `
  <header class="fb-hero" aria-label="About OFFSET">
    <div class="lx-wrap">
      <div class="fb-hero__top">
        <div>
          <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('fb-hero__mark')}</h1>
          <p data-intro="1" class="lx-hero-title">${s.promise}</p>
        </div>
        <div data-intro="3">${s.ctas()}</div>
      </div>
      <div class="fb-strip lx-frame" data-lx-progress="pass" data-intro="2">
        <img class="lx-img" src="assets/img/luxe/photo-02.webp" alt="Turquoise plunge pool with a straw parasol in a garden" fetchpriority="high" />
      </div>
      <div class="fb-hero__foot">
        <p data-reveal class="lx-intro">${s.positioning}</p>
        <p data-reveal class="lx-intro">Film Production, Photography and Web Design, with SEO, visibility, branding and design to carry them.</p>
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="fb-vz" aria-labelledby="web-title">
        <div class="fb-room">
          <div class="lx-wrap">
            <h2 id="web-title" data-words class="lx-h2">Your vision. Online.</h2>
            <p data-reveal class="lx-intro fb-room__lead">${s.visionLead}</p>
            <div data-reveal class="fb-room__cta"><a class="lx-btn lx-btn--light" href="#web">Plan your website</a></div>
            <ul class="fb-room__grid">
              ${s.layers.map((l, i) => `<li data-lx-in="${i}"><h3 class="lx-h3">${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n              ')}
            </ul>
            <img data-laptop src="assets/img/laptop.webp" alt="Closed silver laptop" class="feather-x fb-room__laptop select-none" width="1170" height="216" loading="lazy" />
          </div>
        </div>
      </section>`,
  },
];
