// Renders tools/letters/scene.html headless and writes the transparent chrome letters.
// Usage: node tools/letters/render.cjs [out.webp] [query]   e.g. node tools/letters/render.cjs preview.png "roll=-30"
// A .png out path writes a PNG (for checking); the default writes assets/img/offset-letters-3d.webp.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const dir = __dirname;
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'img', 'offset-letters-3d.webp'));
const query = process.argv[3] || '';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(4622);

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('page error:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
  await page.goto(`http://localhost:4622/scene.html?${query}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 120000 });
  const url = await page.evaluate(async (webp) => {
    if (!webp) return window.__png;
    const img = new Image(); img.src = window.__png; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.9);
  }, out.endsWith('.webp'));
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', out, fs.statSync(out).size, 'bytes');
  await browser.close();
  server.close();
})();
