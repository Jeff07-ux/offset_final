// ui-ux-pro-max. Design-system query "luxury real estate creative agency minimal" returned:
// pattern Hero-Centric (one primary CTA, sticky nav CTA), style Glassmorphism, type Cinzel + Josefin Sans.
// The client palette overrides its teal colours. Body stays Inter for Apple-scale legibility.
// A "Frosted": full-bleed hero with a frosted glass panel and a sticky glass nav; vision as a segmented control.
// B "Cinzel keynote": centred Cinzel headline over a silver product stage; vision as an Apple-style accordion.
export default (s) => [
  {
    id: 'ui-ux-pro-max-a', skill: 'ui-ux-pro-max', letter: 'a', name: 'Frosted',
    note: 'Full-bleed photo hero under a frosted glass panel and sticky glass nav; vision as a segmented control that switches layers',
    bodyClass: 'ua',
    css: `
    .ua-nav { position: fixed; top: 14px; left: 50%; translate: -50% 0; z-index: 50; display: flex; align-items: center; gap: clamp(14px, 2vw, 28px); padding: 6px 6px 6px 22px; border-radius: 980px;
      background: rgba(249,249,247,.62); backdrop-filter: blur(20px) saturate(170%); -webkit-backdrop-filter: blur(20px) saturate(170%);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,.5), 0 10px 30px -12px rgba(17,19,21,.25); }
    .ua-nav a:not(.lx-btn) { font-size: 14px; color: var(--lx-ink); text-decoration: none; }
    .ua-nav a:not(.lx-btn):hover { text-decoration: underline; text-underline-offset: 4px; }
    .ua-nav .lx-btn { min-height: 38px; padding: 8px 18px; font-size: 14px; }
    @media (max-width: 640px) { .ua-nav a:not(.lx-btn) { display: none; } .ua-nav { padding-left: 6px; } }
    .ua-hero { position: relative; isolation: isolate; min-height: 100dvh; display: grid; align-items: end; padding: clamp(96px, 10vw, 140px) var(--lx-gutter) clamp(24px, 4vw, 56px); overflow: hidden; }
    .ua-hero > img { position: absolute; inset: 0; z-index: -1; transform: translateY(calc((var(--p, .5) - .5) * 160px)) scale(1.06); }
    .ua-glass { position: relative; isolation: isolate; max-width: 640px; padding: clamp(28px, 3.4vw, 48px); border-radius: 32px; display: grid; gap: 22px;
      background: linear-gradient(135deg, rgba(249,249,247,.78), rgba(249,249,247,.56)); backdrop-filter: blur(26px) saturate(160%); -webkit-backdrop-filter: blur(26px) saturate(160%);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 0 0 1px rgba(255,255,255,.35), 0 30px 80px -30px rgba(17,19,21,.45); }
    .ua-glass__mark { width: 150px; }
    .ua-glass .lx-hero-title { font-size: clamp(36px, 4vw, 60px); }
    .ua-glass .lx-intro { color: #3E4549; }
    @media (prefers-reduced-transparency: reduce) { .ua-glass, .ua-nav { background: var(--lx-bg); backdrop-filter: none; -webkit-backdrop-filter: none; } }
    .ua-vz__head { text-align: center; display: grid; justify-items: center; gap: 24px; }
    .ua-vz__head .lx-intro { max-width: 50ch; }
    .ua-seg { position: relative; display: inline-grid; grid-template-columns: repeat(4, auto); margin: 56px auto 0; padding: 4px; border-radius: 980px; background: var(--lx-surface); }
    .ua-seg [role="tab"] { position: relative; z-index: 1; min-height: 40px; padding: 8px clamp(12px, 1.6vw, 22px); border: 0; border-radius: 980px; background: transparent; font: 500 14px/1 var(--lx-font-text); color: var(--lx-ink-2); cursor: pointer; transition: color .3s; white-space: nowrap; }
    .ua-seg [role="tab"][aria-selected="true"] { color: var(--lx-ink); background: var(--lx-white); box-shadow: 0 2px 8px -2px rgba(17,19,21,.18); }
    .ua-seg-wrap { display: flex; justify-content: center; }
    @media (max-width: 640px) { .ua-seg { grid-template-columns: repeat(2, auto); border-radius: 22px; } .ua-seg [role="tab"] { border-radius: 18px; } }
    .ua-panel { display: grid; gap: 32px; margin-top: 40px; align-items: center; }
    .ua-panel[hidden] { display: none; }
    .ua-panel .lx-frame { aspect-ratio: 16 / 10; }
    .ua-panel.is-active .lx-frame img { animation: ua-in .9s var(--lx-ease); }
    .ua-panel.is-active .ua-panel__txt { animation: ua-txt .7s var(--lx-ease); }
    .ua-panel__txt { display: grid; gap: 14px; max-width: 420px; }
    .ua-panel__txt .lx-h3 { font-size: clamp(28px, 2.8vw, 40px); }
    @keyframes ua-in { from { opacity: 0; transform: scale(1.04); } }
    @keyframes ua-txt { from { opacity: 0; transform: translateY(12px); } }
    @media (min-width: 900px) { .ua-panel { grid-template-columns: 7fr 4fr; gap: 64px; } }
    @media (prefers-reduced-motion: reduce) { .ua-panel.is-active .lx-frame img, .ua-panel.is-active .ua-panel__txt { animation: none; } .ua-hero > img { transform: scale(1.06); } }`,
    hero: `
  <nav class="ua-nav" aria-label="Sections"><a href="#film">Film</a><a href="#photography">Photography</a><a href="#web">Web design</a><a class="lx-btn" href="#web">Plan your website</a></nav>
  <header class="ua-hero" aria-label="About OFFSET" data-lx-progress="pass">
    <img class="lx-img" src="assets/img/luxe/photo-05.webp" alt="" fetchpriority="high" />
    <div class="ua-glass" data-intro="1">
      <h1><span class="sr-only">OFFSET</span>${s.letters('ua-glass__mark').replace('data-tilt ', '')}</h1>
      <p class="lx-hero-title">${s.promise}</p>
      <p class="lx-intro">${s.positioning}</p>
      ${s.ctas()}
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <div class="ua-vz__head">
            <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,6.4vw,96px)">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
          </div>
          <div class="ua-seg-wrap"><div class="ua-seg" role="tablist" aria-label="What every website includes" data-lx-tabs>
            ${s.layers.map((l, i) => `<button type="button" role="tab" id="ua-tab-${i}" aria-controls="ua-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l.t}</button>`).join('')}
          </div></div>
          ${s.layers.map((l, i) => `<div class="ua-panel${i === 0 ? ' is-active' : ''}" role="tabpanel" id="ua-panel-${i}" aria-labelledby="ua-tab-${i}"${i ? ' hidden' : ''}>
            <div class="lx-frame"><img class="lx-img" src="${l.img}" alt="${l.alt}" loading="lazy" /></div>
            <div class="ua-panel__txt"><h3 class="lx-h3">${l.t}</h3><p class="lx-intro">${l.d}</p><div><a class="lx-btn" href="#web">Plan your website</a></div></div>
          </div>`).join('\n          ')}
        </div>
      </section>`,
  },
  {
    id: 'ui-ux-pro-max-b', skill: 'ui-ux-pro-max', letter: 'b', name: 'Cinzel keynote',
    note: 'Centred Cinzel headline with the chrome letters on a silver product stage; vision as an accordion that changes the photograph',
    fonts: 'family=Cinzel:wght@400;500',
    bodyClass: 'ub',
    css: `
    .ub { --lx-font-display: "Cinzel", Georgia, serif; --lx-display-weight: 400; --lx-display-track: 0.01em; }
    .ub-hero { padding-block: clamp(48px, 7vw, 104px) clamp(64px, 7vw, 112px); text-align: center; }
    .ub-hero .lx-hero-title { font-size: clamp(34px, 4.4vw, 66px); line-height: 1.12; max-width: 20ch; margin-inline: auto; }
    .ub-hero .lx-intro { max-width: 44ch; margin: 28px auto 0; }
    .ub-hero .lx-ctas { justify-content: center; margin-top: 36px; }
    .ub-stage { position: relative; margin-top: clamp(48px, 6vw, 88px); border-radius: 36px; background: linear-gradient(180deg, #E6E9E8 0%, var(--lx-surface) 100%); padding: clamp(32px, 5vw, 80px) 24px clamp(24px, 3vw, 48px); overflow: hidden; }
    .ub-stage::after { content: ""; position: absolute; left: 50%; bottom: 10%; width: 60%; height: 14%; translate: -50% 0; background: radial-gradient(closest-side, rgba(17,19,21,.16), transparent); filter: blur(8px); }
    .ub-stage img { position: relative; z-index: 1; width: min(620px, 86%); margin-inline: auto; }
    .ub-vz__grid { display: grid; gap: 48px; align-items: center; }
    .ub .lx-photo__title { font-size: clamp(48px, 5vw, 84px); }
    .ub-vz__intro { display: grid; gap: 24px; margin-bottom: 40px; }
    .ub-acc { border-top: 1px solid var(--lx-surface); }
    .ub-acc details { border-bottom: 1px solid var(--lx-surface); }
    .ub-acc summary { list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 72px; cursor: pointer; font: 600 var(--lx-t-h3)/1.14 var(--lx-font-text); letter-spacing: -0.015em; }
    .ub-acc summary::-webkit-details-marker { display: none; }
    .ub-acc summary::after { content: ""; width: 12px; height: 12px; flex: none; background: linear-gradient(currentColor, currentColor) center/12px 1.6px no-repeat, linear-gradient(currentColor, currentColor) center/1.6px 12px no-repeat; transition: transform .4s var(--lx-ease); }
    .ub-acc details[open] summary::after { transform: rotate(45deg); }
    .ub-acc details p { padding-bottom: 24px; max-width: 40ch; }
    .ub-acc details[open] p { animation: ub-open .5s var(--lx-ease); }
    @keyframes ub-open { from { opacity: 0; transform: translateY(-6px); } }
    .ub-vz__media { position: relative; aspect-ratio: 4 / 5; }
    .ub-vz__media img { position: absolute; inset: 0; opacity: 0; transition: opacity .7s var(--lx-ease); }
    .ub-vz__media img:first-child { opacity: 1; }
    ${[2, 3, 4].map((n) => `.ub-vz:has(details:nth-child(${n})[open]) .ub-vz__media img:nth-child(${n}) { opacity: 1; }`).join('\n    ')}
    .ub-vz:has(details:not(:first-child)[open]) .ub-vz__media img:first-child { opacity: 0; }
    @media (min-width: 1024px) { .ub-vz__grid { grid-template-columns: 5fr 6fr; gap: clamp(48px, 7vw, 128px); } }
    @media (prefers-reduced-motion: reduce) { .ub-acc details[open] p { animation: none; } }`,
    hero: `
  <header class="ub-hero" aria-label="About OFFSET">
    <div class="lx-wrap">
      <p data-intro="1" class="lx-hero-title">${s.promise}</p>
      <p data-intro="2" class="lx-intro">${s.positioning}</p>
      <div data-intro="3">${s.ctas()}</div>
      <div class="ub-stage" data-intro="4">
        <h1><span class="sr-only">OFFSET</span>${s.letters()}</h1>
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section ub-vz" aria-labelledby="web-title">
        <div class="lx-wrap ub-vz__grid">
          <div>
            <div class="ub-vz__intro">
              <h2 id="web-title" data-words class="lx-h2">Your vision. Online.</h2>
              <p data-reveal class="lx-body">${s.visionLead}</p>
            </div>
            <div class="ub-acc">
              ${s.layers.map((l, i) => `<details name="ub-layers"${i === 0 ? ' open' : ''}><summary>${l.t}</summary><p class="lx-body">${l.d}</p></details>`).join('\n              ')}
            </div>
            <a class="lx-btn" href="#web" style="margin-top:40px">Plan your website</a>
          </div>
          <div class="ub-vz__media lx-frame" aria-hidden="true">
            ${s.layers.map((l) => `<img class="lx-img" src="${l.img}" alt="" loading="lazy" />`).join('')}
          </div>
        </div>
      </section>`,
  },
];
