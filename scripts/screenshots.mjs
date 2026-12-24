/* Generates the README screenshots (docs/screenshots/{en,pl}). Run: npm run screenshots
   Uses an installed Chrome (PW_CHANNEL=chrome) or Playwright's Chromium. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('@playwright/test');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = path.join(root, 'docs', 'screenshots');
const PORT = 4179, URL = `http://localhost:${PORT}/`;

const server = spawn(process.execPath, ['tests/serve.js'], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
const wait = ms => new Promise(r => setTimeout(r, ms));

async function open(lang, theme, viewport, scale = 2, touch = false) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch, locale: lang });
  await ctx.addInitScript(({ lang, theme }) => {
    sessionStorage.setItem('phonkStudio.splash', '1'); localStorage.setItem('phonkStudio.tut.seen', '1'); localStorage.setItem('phonkStudio.lang', lang); localStorage.setItem('phonkStudio.theme', theme);
  }, { lang, theme });
  const page = await ctx.newPage();
  await page.goto(URL);
  await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  return { ctx, page };
}
/** A project that shows the v4 features: a full track with every layer, automation lane, loop range. */
const showcase = page => page.evaluate(() => {
  const S = window.__studio;
  window.applyPreset('Neon AE86 – full track (142)');
  const P = S.P;
  P.auto = [{ param: 'mlp', points: [[0, 0.25], [8, 0.3], [14, 1], [32, 1], [40, 0.45], [46, 0.45]] }];
  P.humanize = 20; P.loopRange = [8, 16];
  S.refreshAll();
});
const shot = (page, dir, name) => page.screenshot({ path: path.join(outRoot, dir, name) });

try {
  for (const lang of ['en', 'pl']) {
    fs.mkdirSync(path.join(outRoot, lang), { recursive: true });
    const desk = { width: 1440, height: 900 };
    let { ctx, page } = await open(lang, 'dark', desk);
    await showcase(page);
    await page.evaluate(() => window.__studio.play(2)); await wait(4500);
    await shot(page, lang, '01-overview.png');                      // main view while playing
    await page.click('#btnStop');

    await page.click('.tab[data-tab="lead"]'); await wait(300);
    await shot(page, lang, '02-piano-roll.png');

    await page.click('.tab[data-tab="eq"]'); await wait(300);
    await shot(page, lang, '03-eq.png');

    await page.click('.tab[data-tab="eng"]'); await wait(200);
    const box = await page.locator('#pad-rev').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await wait(3200); await shot(page, lang, '04-engine.png'); await page.mouse.up();

    await page.evaluate(() => window.__tut.start(3)); await wait(500);
    await shot(page, lang, '05-tutorial.png');
    await page.evaluate(() => window.__tut.close && window.__tut.close()); await wait(200);
    await page.click('.tab[data-tab="sound"]'); await wait(300);
    await shot(page, lang, '09-sound-library.png');
    await page.locator('.sec[data-i="2"]').click(); await page.click('.tab[data-tab="sec"]'); await wait(300);
    await shot(page, lang, '10-transitions.png');
    await page.click('.tab[data-tab="carfx"]'); await wait(300);
    await shot(page, lang, '11-car-fx.png');

    await page.evaluate(() => { window.__studio.P.k.sc = 0; window.__tut.start(12); }); await wait(500);
    await shot(page, lang, '06-quality-check.png');
    await ctx.close();

    ({ ctx, page } = await open(lang, 'light', desk));
    await showcase(page); await page.click('.tab[data-tab="seq"]');
    await page.evaluate(() => window.__studio.play(2)); await wait(3500);
    await shot(page, lang, '07-light-theme.png');
    await ctx.close();

    ({ ctx, page } = await open(lang, 'dark', { width: 390, height: 844 }, 3, true));
    await page.evaluate(() => window.__studio.play(2)); await wait(3500);
    await shot(page, lang, '08-phone.png');
    await ctx.close();
  }
} finally {
  await browser.close(); server.kill();
}
console.log('Screenshots written to', outRoot);
