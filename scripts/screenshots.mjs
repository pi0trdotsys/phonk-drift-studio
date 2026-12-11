/* Generuje zrzuty ekranu do README (docs/screenshots). Uruchom: npm run screenshots
   Używa zainstalowanego Chrome (PW_CHANNEL=chrome) albo Chromium z Playwright. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('@playwright/test');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'docs', 'screenshots');
const PORT = 4179, URL = `http://localhost:${PORT}/`;

const server = spawn(process.execPath, ['tests/serve.js'], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
const wait = ms => new Promise(r => setTimeout(r, ms));

async function open(viewport, scale = 2) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale });
  await ctx.addInitScript(() => { localStorage.setItem('phonkStudio.tut.seen', '1'); });
  const page = await ctx.newPage();
  await page.goto(URL);
  await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  return { ctx, page };
}
const shot = (page, name) => page.screenshot({ path: path.join(out, name) });

try {
  const desk = { width: 1440, height: 900 };

  // 1. Widok główny: odtwarzanie w dropie (mierniki, playhead)
  let { ctx, page } = await open(desk);
  await page.evaluate(() => window.__studio.play(2));
  await wait(4500);
  await shot(page, '01-przeglad.png');
  await page.click('#btnStop');

  // 2. Piano roll basu
  await page.click('.tab[data-tab="bass"]'); await wait(300);
  await shot(page, '02-piano-roll.png');

  // 3. Silnik z wciśniętym padem REV
  await page.click('.tab[data-tab="eng"]'); await wait(200);
  const box = await page.locator('#pad-rev').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  await wait(3200);
  await shot(page, '03-silnik.png');
  await page.mouse.up();

  // 4. Brzmienie (knoby)
  await page.click('.tab[data-tab="sound"]'); await wait(300);
  await shot(page, '04-brzmienie.png');

  // 5. Samouczek: lekcja o perkusji
  await page.evaluate(() => window.__tut.start(3)); await wait(500);
  await shot(page, '05-samouczek.png');

  // 6. Kontrola jakości (z jednym celowo zepsutym parametrem)
  await page.evaluate(() => { window.__studio.P.k.sc = 0; window.__tut.start(10); }); await wait(500);
  await shot(page, '06-kontrola-jakosci.png');
  await ctx.close();

  // 7. Telefon
  ({ ctx, page } = await open({ width: 390, height: 844 }, 3));
  await page.evaluate(() => window.__studio.play(2)); await wait(3500);
  await shot(page, '07-telefon.png');
  await ctx.close();
} finally {
  await browser.close(); server.kill();
}
console.log('Zapisano zrzuty w', out);
