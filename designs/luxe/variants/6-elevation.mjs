// design-elevation: Tailwind tokens translated to the client palette (gray-900 = #111315, gray-500 = #626B70,
// gray-300 = #A8B0B2, gray-200 = #DCE0DF), Apple scale contrast, one radius scale (rounded-3xl 24px, pill buttons),
// shadow-sm only where a tile sits on the page. Functional pattern first, then perception.
// A "Apple tiles": a hero tile plus two section tiles; vision with a monumental headline over a laptop stage.
// B "Surface band": silver hero band with the letters beside the copy; vision as a four-step build line.
export default (s) => [
  {
    id: 'elevation-a', skill: 'design-elevation', letter: 'a', name: 'Apple tiles',
    note: 'Apple-homepage tiles: one hero tile and two section tiles; vision with a monumental headline and the laptop on a silver stage',
    bodyClass: 'ea',
    css: `
    .ea, .eb { --lx-radius: 24px; }
    .ea-hero { padding: 12px; display: grid; gap: 12px; }
    .ea-tile { position: relative; overflow: hidden; border-radius: var(--lx-radius); text-align: center; }
    .ea-tile--main { background: var(--lx-white); box-shadow: 0 1px 2px rgba(17,19,21,.06), inset 0 0 0 1px rgba(220,224,223,.7); padding: clamp(48px, 6vw, 88px) 24px 0; }
    .ea-tile--main .lx-hero-title { font-size: clamp(40px, 5.2vw, 80px); max-width: 15ch; margin-inline: auto; }
    .ea-tile--main .lx-intro { max-width: 44ch; margin: 20px auto 0; }
    .ea-tile--main .lx-ctas { justify-content: center; margin-top: 28px; }
    .ea-tile__mark { width: min(520px, 80vw); margin: 24px auto -6%; }
    .ea-pair { display: grid; gap: 12px; }
    .ea-tile--half { min-height: 520px; display: grid; align-content: start; justify-items: center; gap: 8px; padding: 56px 24px 0; color: var(--lx-bg); }
    .ea-tile--half > img { position: absolute; inset: 0; z-index: 0; transition: transform 1.2s var(--lx-ease); }
    .ea-tile--half::after { content: ""; position: absolute; inset: 0; z-index: 0; background: linear-gradient(180deg, rgba(17,19,21,.55) 0%, rgba(17,19,21,0) 45%); }
    .ea-tile--half > :not(img) { position: relative; z-index: 1; }
    .ea-tile--half h2 { font-size: clamp(32px, 3.4vw, 48px); font-weight: 600; letter-spacing: -0.025em; line-height: 1.08; }
    .ea-tile--half p { font-size: var(--lx-t-intro); color: rgba(249,249,247,.88); }
    .ea-tile--half .lx-link { color: var(--lx-bg); }
    .ea-tile--half:hover > img { transform: scale(1.03); }
    @media (min-width: 900px) { .ea-pair { grid-template-columns: 1fr 1fr; } .ea-tile--half { min-height: 620px; } }
    .ea-vz__title { font-size: clamp(56px, 10vw, 168px); letter-spacing: -0.045em; line-height: .95; text-align: center; }
    .ea-vz__lead { text-align: center; max-width: 52ch; margin: 32px auto 0; }
    .ea-vz__stage { margin-top: clamp(56px, 6vw, 96px); border-radius: var(--lx-radius); background: linear-gradient(180deg, var(--lx-bg) 0%, var(--lx-surface) 100%); padding: clamp(40px, 6vw, 96px) clamp(24px, 4vw, 72px) clamp(32px, 4vw, 56px); }
    .ea-vz__stage img { width: min(860px, 100%); margin-inline: auto; }
    .ea-vz__rows { display: grid; gap: 32px; margin-top: clamp(48px, 5vw, 72px); list-style: none; padding: 0; }
    .ea-vz__rows li { display: grid; gap: 8px; }
    .ea-vz__rows h3 { font-size: 21px; font-weight: 600; letter-spacing: -0.015em; }
    @media (min-width: 900px) { .ea-vz__rows { grid-template-columns: repeat(4, 1fr); } }
    .ea-vz__cta { display: flex; justify-content: center; margin-top: 56px; }`,
    hero: `
  <header class="ea-hero" aria-label="About OFFSET">
    <div class="ea-tile ea-tile--main">
      <p data-intro="1" class="lx-hero-title">${s.promise}</p>
      <p data-intro="2" class="lx-intro">${s.positioning}</p>
      <div data-intro="3">${s.ctas()}</div>
      <h1 data-intro="4"><span class="sr-only">OFFSET</span>${s.letters('ea-tile__mark')}</h1>
    </div>
    <div class="ea-pair">
      <a class="ea-tile ea-tile--half" href="#film" style="text-decoration:none" data-reveal>
        <img class="lx-img" src="assets/video/offset-wresort-poster.webp" alt="" loading="lazy" />
        <h2>Film Production</h2><p>Cinematic tours and brand stories.</p><span class="lx-link">Watch the films ${s.chevron}</span>
      </a>
      <a class="ea-tile ea-tile--half" href="#photography" style="text-decoration:none" data-reveal>
        <img class="lx-img" src="assets/img/ring/ring-02.webp" alt="" loading="lazy" />
        <h2>Photography</h2><p>Architecture, interiors and detail.</p><span class="lx-link">See the photographs ${s.chevron}</span>
      </a>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <h2 id="web-title" data-words class="lx-h2 ea-vz__title">Your vision. Online.</h2>
          <p data-reveal class="lx-intro ea-vz__lead">${s.visionLead}</p>
          <div class="ea-vz__stage" data-reveal="scale">
            <img data-laptop src="assets/img/laptop.webp" alt="Closed silver laptop" class="feather-x select-none" width="1170" height="216" loading="lazy" />
            <ul class="ea-vz__rows">
              ${s.layers.map((l, i) => `<li data-lx-in="${i}"><h3>${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="ea-vz__cta" data-reveal><a class="lx-btn" href="#web">Plan your website</a></div>
        </div>
      </section>`,
  },
  {
    id: 'elevation-b', skill: 'design-elevation', letter: 'b', name: 'Surface band',
    note: 'Silver hero band with the chrome letters beside the copy; vision as a four-step build line over a wide photograph',
    bodyClass: 'eb',
    css: `
    .eb-hero { padding: 12px 12px 0; }
    .eb-band { background: var(--lx-surface); border-radius: var(--lx-radius); padding: clamp(40px, 6vw, 96px) var(--lx-gutter); }
    .eb-band__grid { display: grid; gap: 32px; align-items: center; max-width: var(--lx-wide); margin-inline: auto; }
    .eb-band__mark { width: min(600px, 100%); filter: drop-shadow(0 30px 40px rgba(17,19,21,.12)); }
    .eb-band__copy { display: grid; gap: 24px; justify-items: start; }
    .eb-band__copy .lx-hero-title { font-size: clamp(40px, 4.6vw, 72px); max-width: 14ch; }
    .eb-band__copy .lx-intro { color: #4A5256; max-width: 40ch; }
    @media (min-width: 1024px) { .eb-band__grid { grid-template-columns: 6fr 5fr; gap: clamp(40px, 5vw, 96px); } }
    .eb-vz__head { display: grid; gap: 24px; max-width: 760px; }
    .eb-line { list-style: none; padding: 0; margin: clamp(56px, 6vw, 88px) 0 0; display: grid; gap: 32px; position: relative; counter-reset: eb; }
    .eb-line li { position: relative; padding-left: 40px; display: grid; gap: 8px; }
    .eb-line li::before { counter-increment: eb; content: counter(eb); position: absolute; left: 0; top: 0; width: 26px; height: 26px; border-radius: 50%; background: var(--lx-ink); color: var(--lx-bg); font: 600 13px/26px var(--lx-font-text); text-align: center; letter-spacing: 0; }
    .eb-line h3 { font-size: 21px; font-weight: 600; letter-spacing: -0.015em; line-height: 26px; }
    @media (min-width: 900px) {
      .eb-line { grid-template-columns: repeat(4, 1fr); }
      .eb-line::before { content: ""; position: absolute; left: 13px; right: 0; top: 13px; height: 1px; background: var(--lx-silver); transform-origin: left; transform: scaleX(min(1, calc(var(--p, 1) * 1.8))); }
      .eb-line li { padding: 48px 24px 0 0; }
    }
    .eb-vz__photo { margin-top: clamp(48px, 5vw, 72px); aspect-ratio: 21 / 9; }
    @media (max-width: 720px) { .eb-vz__photo { aspect-ratio: 4 / 3; } }`,
    hero: `
  <header class="eb-hero" aria-label="About OFFSET">
    <div class="eb-band">
      <div class="eb-band__grid">
        <h1 data-intro="0"><span class="sr-only">OFFSET</span>${s.letters('eb-band__mark')}</h1>
        <div class="eb-band__copy">
          <p data-intro="1" class="lx-hero-title">${s.promise}</p>
          <p data-intro="2" class="lx-intro">${s.positioning}</p>
          <div data-intro="3">${s.ctas()}</div>
        </div>
      </div>
    </div>
  </header>`,
    vision: `
      <section id="web" class="lx-section" aria-labelledby="web-title">
        <div class="lx-wrap">
          <div class="eb-vz__head">
            <h2 id="web-title" data-words class="lx-h2" style="font-size:clamp(48px,6.4vw,96px)">Your vision. Online.</h2>
            <p data-reveal class="lx-intro">${s.visionLead}</p>
            <div data-reveal><a class="lx-btn" href="#web">Plan your website</a></div>
          </div>
          <ol class="eb-line" data-lx-progress="pass">
            ${s.layers.map((l, i) => `<li data-lx-in="${i}"><h3>${l.t}</h3><p class="lx-body">${l.d}</p></li>`).join('\n            ')}
          </ol>
          <div class="eb-vz__photo lx-frame" data-reveal><img class="lx-img" src="assets/img/luxe/photo-05.webp" alt="Courtyard pool between stone walls and climbing plants" loading="lazy" /></div>
        </div>
      </section>`,
  },
];
