// Makes the blog's share covers (1200 x 630) and the step diagram of the $50K post, in the site's style:
// dark background, Roboto, the Artech Digital logo. Renders HTML with Playwright, then _tools/blog_images.py
// converts the PNGs to WebP.
// Run from the replica folder:  node _tools/blog_images.mjs <path to playwright-core>  &&  python _tools/blog_images.py
// (the path can also be given as PLAYWRIGHT_CORE). A picture that already exists in _tools/blog-images-png is kept;
// add --all to draw every one again. Uses Playwright's own browser where it is installed, otherwise the Chrome or
// Edge that is already on the computer.
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const all = args.includes('--all');
const core = args.find((a) => !a.startsWith('--')) || process.env.PLAYWRIGHT_CORE;
if (!core) { console.error('Give the path to playwright-core as the first argument, or set PLAYWRIGHT_CORE.'); process.exit(1); }
const pw = await import(pathToFileURL(path.join(core, 'index.mjs')).href);
const root = process.cwd();
const out = path.join(root, '_tools', 'blog-images-png');
mkdirSync(out, { recursive: true });
const asset = (p) => pathToFileURL(path.join(root, p)).href;

const COVERS = [
  ['50k-mistake-building-the-full-product', '$50K mistake: building the full product before anyone said “I’d pay for that.”'],
  ['cheap-agencies-arent-cheap', 'Cheap agencies aren’t cheap. You just pay later.'],
  ['the-cheapest-way-to-validate-a-saas', 'The cheapest way to validate a SaaS? Don’t build one.'],
  ['we-left-aws-infrastructure-bill-dropped-95', 'We left AWS. Our infrastructure bill dropped 95%.'],
  ['before-you-spend-a-dollar-on-development', 'Before you spend a dollar on development, answer these 5 questions.'],
  ['ai-made-demos-cheap-not-production', 'AI made demos cheap. It did not make production cheap.'],
  ['i-talked-to-20-founders-in-6-months', 'I talked to 20 founders in 6 months.'],
  ['your-app-idea-is-worth-0-until-2-people-pay', 'Your app idea is worth $0 until 2 people pay for it.'],
  ['launch-is-not-the-finish-line', 'Launch is not the finish line.'],
  ['i-wasted-5-months-on-a-startup', 'I wasted 5 months on a startup that never took off.'],
];

const base = `
  @font-face { font-family: Roboto; font-weight: 300 900; src: url(${asset('assets/fonts/roboto-latin.woff2')}) format('woff2'); }
  @font-face { font-family: Roboto; font-weight: 300 900; src: url(${asset('assets/fonts/roboto-latin-ext.woff2')}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body { font-family: Roboto, sans-serif; color: #fff; background: #000211; }`;

const coverHtml = (title) => `<!doctype html><html><head><style>${base}
  .card { position: relative; width: 1200px; height: 630px; overflow: hidden; padding: 64px 80px;
    background: radial-gradient(560px 420px at 92% 8%, #3138a8aa, transparent 70%),
                radial-gradient(520px 380px at 0% 100%, #2061a888, transparent 70%), #000211;
    display: flex; flex-direction: column; justify-content: space-between; }
  .card::after { content: ""; position: absolute; inset: 24px; border: 1px solid #ffffff2e; border-radius: 28px; pointer-events: none; }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .logo { height: 72px; }
  .label { font-size: 22px; font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: #f4bd30; }
  h1 { font-weight: 700; line-height: 1.12; letter-spacing: -.01em; max-width: 1000px; }
  .foot { font-size: 24px; font-weight: 400; color: #ffffffb3; }
  .foot b { color: #bcf34d; font-weight: 500; }
</style></head><body><div class="card">
  <div class="top"><img class="logo" src="${asset('assets/img/logo.avif')}" alt=""><span class="label">Blog</span></div>
  <h1 id="t">${title}</h1>
  <div class="foot"><b>artech-digital.com</b> &nbsp;·&nbsp; AI products for non-technical founders</div>
</div></body></html>`;

const STEPS = [
  ['Discovery', 'Requirements, user flows, wireframes. Everything on paper first.'],
  ['Clickable prototype', 'Not code. Screens you can click through and show to users.'],
  ['Pilot', 'The one core feature, working, in users’ hands. <span style="white-space:nowrap">4–6 weeks.</span>'],
  ['Iterate', 'Rounds of polishing until users are ready to pay.'],
  ['MVP', 'Only now add features, on top of what users proved they want.'],
];
const diagramHtml = `<!doctype html><html><head><style>${base}
  .wrap { width: 1200px; padding: 56px 48px 52px;
    background: radial-gradient(600px 360px at 100% 0%, #3138a888, transparent 70%), #000211; }
  h2 { font-size: 40px; font-weight: 700; text-align: center; }
  h2 span { color: #9d8cff; }
  .row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; margin-top: 40px; position: relative; }
  .step { border: 2px solid #7c6cf0; border-radius: 18px; padding: 24px 18px 26px; background: #0b0d2a; text-align: left; }
  .step:last-child { border-color: #76cd44; background: #0b1a12; }
  .num { width: 54px; height: 54px; border-radius: 50%; background: #6a55e8; display: grid; place-items: center;
    font-size: 28px; font-weight: 700; }
  .step:last-child .num { background: #3f8f22; }
  h3 { font-size: 25px; font-weight: 700; margin-top: 18px; line-height: 1.15; }
  p { font-size: 19px; line-height: 1.4; color: #ffffffcc; margin-top: 10px; }
  .foot { margin-top: 36px; text-align: center; font-size: 26px; font-weight: 700; }
  .foot span { color: #ffffffb3; font-weight: 400; }
</style></head><body><div class="wrap">
  <h2>Validate first. <span>Commit second.</span></h2>
  <div class="row">${STEPS.map(([h, p], i) => `<div class="step"><div class="num">${i + 1}</div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  <p class="foot">Better to learn it after 6 weeks <span>than after 6 months.</span></p>
</div></body></html>`;

// Local fonts and the logo load only into a page that is itself a local file, not into setContent's blank page.
const htmlFile = path.join(out, 'render.html');
async function show(page, html) {
  writeFileSync(htmlFile, html);
  await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0) && document.fonts.check('700 40px Roboto'));
  if (!ok) throw new Error('logo or Roboto did not load');
}
async function launch() {
  for (const options of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try { return await pw.chromium.launch(options); } catch { /* not installed: try the next browser */ }
  }
  throw new Error('No browser to draw with: install Chrome or Edge, or run  npx playwright install chromium');
}
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [slug, title] of COVERS) {
  if (!all && existsSync(path.join(out, `${slug}-cover.png`))) continue;
  await show(page, coverHtml(title));
  // largest title size (72 px down) that keeps the three rows inside the card
  await page.evaluate(() => {
    const t = document.getElementById('t');
    for (let s = 72; s >= 44; s -= 2) { t.style.fontSize = s + 'px'; if (t.scrollHeight <= 330) break; }
  });
  await page.screenshot({ path: path.join(out, `${slug}-cover.png`) });
  console.log('cover', slug);
}
if (all || !existsSync(path.join(out, 'five-steps-from-idea-to-mvp.png'))) {
  await page.setViewportSize({ width: 1200, height: 400 });
  await show(page, diagramHtml);
  await page.locator('.wrap').screenshot({ path: path.join(out, 'five-steps-from-idea-to-mvp.png') });
  console.log('diagram done');
}
await browser.close();
rmSync(htmlFile, { force: true });
