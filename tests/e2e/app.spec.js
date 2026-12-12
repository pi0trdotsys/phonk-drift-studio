'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, shortProject } = require('./helpers');

test('ładuje się bez błędów i pokazuje układ DAW', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page).toHaveTitle('Phonk Drift Studio');
  await expect(page.locator('.menus .mn')).toHaveCount(5);
  await expect(page.locator('.ah-trk')).toHaveCount(9);
  await expect(page.locator('.sec')).toHaveCount(7);
  await expect(page.locator('.strip')).toHaveCount(10);          // 9 ścieżek + master
  await expect(page.locator('#bpm')).toHaveValue('140');
  await expect(page.locator('#key')).toHaveValue('0');
  expect(errors).toEqual([]);
});

test('sekwencer: malowanie kroków i cofanie (Ctrl+Z)', async ({ page }) => {
  await openApp(page);
  const cell = page.locator('.sq-c[data-k="kick"][data-i="1"]');
  expect(await page.evaluate(() => window.__studio.P.patterns[0].kick[1])).toBe(0);
  await cell.click();
  await expect(cell).toHaveClass(/on/);
  expect(await page.evaluate(() => window.__studio.P.patterns[0].kick[1])).toBe(1);
  await page.keyboard.press('Control+z');
  await expect(cell).not.toHaveClass(/on/);
  expect(await page.evaluate(() => window.__studio.P.patterns[0].kick[1])).toBe(0);
});

test('piano roll: klik dodaje i usuwa nutę basu', async ({ page }) => {
  await openApp(page);
  await page.click('.tab[data-tab="bass"]');
  const cv = page.locator('.pr-grid canvas'); await expect(cv).toBeVisible();
  const box = await cv.boundingBox();
  const at = { x: box.width * (2.5 / 32), y: 11 };               // krok 3, najwyższy wiersz (C#)
  expect(await page.evaluate(() => window.__studio.P.patterns[0].bass[2])).toBeNull();
  await cv.click({ position: at });
  expect(await page.evaluate(() => window.__studio.P.patterns[0].bass[2])).toBe(8);
  await cv.click({ position: at });
  expect(await page.evaluate(() => window.__studio.P.patterns[0].bass[2])).toBeNull();
});

test('transport: zmiana tempa i tonacji jest zapamiętana po odświeżeniu', async ({ page }) => {
  await openApp(page);
  await page.fill('#bpm', '150'); await page.press('#bpm', 'Enter'); await page.locator('#bpm').blur();
  await page.selectOption('#key', '2');
  expect(await page.evaluate(() => [window.__studio.P.bpm, window.__studio.P.transpose])).toEqual([150, 2]);
  await page.reload(); await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  await expect(page.locator('#bpm')).toHaveValue('150');
  await expect(page.locator('#key')).toHaveValue('2');
});

test('tempo poza zakresem jest ograniczane do 90–190', async ({ page }) => {
  await openApp(page);
  await page.fill('#bpm', '400'); await page.locator('#bpm').blur();
  await expect(page.locator('#bpm')).toHaveValue('190');
});

test('aranżacja: klik w klip wyłącza warstwę, + Sekcja dodaje sekcję', async ({ page }) => {
  await openApp(page);
  const clip = page.locator('.lane[data-t="drums"] .clip').first();
  await expect(clip).toHaveClass(/off/);                         // intro bez bębnów
  await clip.click(); await expect(page.locator('.lane[data-t="drums"] .clip').first()).not.toHaveClass(/off/);
  await page.click('#btnAddSec');
  await expect(page.locator('.sec')).toHaveCount(8);
  await page.keyboard.press('Control+z');
  await expect(page.locator('.sec')).toHaveCount(7);
});

test('mikser: mute, solo i fader z klawiatury', async ({ page }) => {
  await openApp(page);
  const m = page.locator('.ah-trk .ms-b.m[data-t="drums"]');
  await m.click(); await expect(m).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.__studio.P.mute.drums)).toBe(true);
  await m.click(); expect(await page.evaluate(() => window.__studio.P.mute.drums)).toBe(false);
  const s = page.locator('.ah-trk .ms-b.s[data-t="bass"]'); await s.click();
  expect(await page.evaluate(() => window.__studio.P.solo.bass)).toBe(true); await s.click();
  const fader = page.locator('.strip').nth(1).locator('.fader'); await fader.focus();
  await page.keyboard.press('ArrowDown');
  expect(await page.evaluate(() => window.__studio.P.mixdb.bass)).toBe(-2);
  await page.locator('.strip').nth(1).locator('.db').click();    // klik w odczyt = 0 dB
  expect(await page.evaluate(() => window.__studio.P.mixdb.bass)).toBe(0);
});

test('zakładki edytora: Brzmienie, Silnik i Sekcja się renderują', async ({ page }) => {
  await openApp(page);
  await page.click('.tab[data-tab="sound"]'); await expect(page.locator('#pane .knob')).toHaveCount(17);
  await page.click('.tab[data-tab="eng"]'); await expect(page.locator('#tach')).toBeVisible(); await expect(page.locator('.pad')).toHaveCount(15);
  await page.click('.tab[data-tab="sec"]'); await expect(page.locator('#iName')).toBeVisible();
  await page.fill('#iName', 'Mój drop'); await page.locator('#iName').blur();
  await expect(page.locator('.sec.sel b')).toHaveText('Mój drop');
});

test('knob: strzałki zmieniają wartość, dwuklik przywraca domyślną', async ({ page }) => {
  await openApp(page);
  await page.click('.tab[data-tab="sound"]');
  const k = page.locator('#kn-unsettle'); await k.focus();
  await page.keyboard.press('ArrowDown');
  expect(await page.evaluate(() => window.__studio.P.k.unsettle)).toBeLessThan(1);
  await k.dblclick();
  expect(await page.evaluate(() => window.__studio.P.k.unsettle)).toBe(1);
});

test('preset i losowanie wzoru zmieniają projekt', async ({ page }) => {
  await openApp(page);
  await page.locator('.bi', { hasText: 'Touge Run' }).click();
  expect(await page.evaluate(() => [window.__studio.P.bpm, window.__studio.P.transpose])).toEqual([150, -3]);
  const before = await page.evaluate(() => JSON.stringify(window.__studio.P.patterns));
  await page.locator('.bi', { hasText: 'Losuj wzór' }).click();
  expect(await page.evaluate(() => JSON.stringify(window.__studio.P.patterns))).not.toBe(before);
});

test('zapis i otwieranie projektu z pliku', async ({ page }) => {
  await openApp(page);
  await page.click('.mn > button:has-text("Plik")');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.dd button', { hasText: 'Zapisz projekt' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/\.phonk\.json$/);
  const saved = JSON.parse(require('node:fs').readFileSync(await dl.path(), 'utf8'));
  expect(saved.sections).toHaveLength(7);
  saved.bpm = 133; saved.name = 'Z pliku';
  await page.setInputFiles('#file', { name: 'p.phonk.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) });
  await expect(page.locator('#bpm')).toHaveValue('133');
  await expect(page.locator('#projName')).toHaveValue('Z pliku');
  await page.setInputFiles('#file', { name: 'zly.json', mimeType: 'application/json', buffer: Buffer.from('{"x":1}') });
  await expect(page.locator('#msg')).toContainText('Nie udało się otworzyć');
  await expect(page.locator('#bpm')).toHaveValue('133');         // zły plik niczego nie psuje
});

test('uszkodzony zapis w localStorage nie psuje startu', async ({ page }) => {
  const errors = await openApp(page, { storage: { 'phonkStudio.v2': '{popsute' } });
  await expect(page.locator('#bpm')).toHaveValue('140');
  expect(errors).toEqual([]);
});

test('skróty klawiszowe nie działają podczas pisania w polu', async ({ page }) => {
  await openApp(page);
  await page.fill('#projName', 'rsbpcwh'); await page.locator('#projName').blur();
  await expect(page.locator('#projName')).toHaveValue('rsbpcwh');
  expect(await page.evaluate(() => window.__studio.AC)).toBeNull();   // żaden dźwięk nie ruszył
});

test('telefon (375 px): brak przewijania w poziomie', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openApp(page);
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw).toBeLessThanOrEqual(cw);
  await expect(page.locator('#btnPlay')).toBeVisible();
  await expect(page.locator('.browser')).toBeHidden();
});

test.describe('dźwięk', () => {
  test('PLAY uruchamia silnik audio, pozycja się przesuwa, STOP zatrzymuje', async ({ page }) => {
    const errors = await openApp(page);
    await page.click('#btnPlay');
    await expect.poll(() => page.evaluate(() => window.__studio.AC && window.__studio.AC.state)).toBe('running');
    await expect.poll(() => page.locator('#tBars').textContent(), { timeout: 15_000 }).not.toBe('001.1.01');
    await expect(page.locator('#tSec')).toHaveText('Intro');
    await expect(page.locator('#btnPlay')).toHaveClass(/on/);
    const peak = await page.evaluate(async () => {
      const an = window.__studio.G.an, b = new Float32Array(an.fftSize); let m = 0;
      for (let i = 0; i < 20; i++) { an.getFloatTimeDomainData(b); m = Math.max(m, ...b.map(Math.abs)); await new Promise(r => setTimeout(r, 100)); }
      return m;
    });
    expect(peak).toBeGreaterThan(0.0005);                         // coś gra
    await page.click('#btnStop');
    await expect(page.locator('#btnPlay')).not.toHaveClass(/on/);
    await expect(page.locator('#tBars')).toHaveText('001.1.01');
    expect(errors).toEqual([]);
  });

  test('spacja startuje i zatrzymuje odtwarzanie', async ({ page }) => {
    await openApp(page);
    await page.keyboard.press('Space'); await expect(page.locator('#btnPlay')).toHaveClass(/on/);
    await page.keyboard.press('Space'); await expect(page.locator('#btnPlay')).not.toHaveClass(/on/);
  });

  test('pad REV podnosi obroty, puszczenie je opuszcza', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="eng"]');
    const pad = page.locator('#pad-rev'); const box = await pad.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    const rpm = () => page.evaluate(() => window.__studio.G.engines.length ? Math.max(...window.__studio.G.engines.map(e => e.cs.offset.value * e.div)) : 0);
    await expect.poll(rpm, { timeout: 8000 }).toBeGreaterThan(3000);
    await page.mouse.up();
    await expect.poll(rpm, { timeout: 8000 }).toBeLessThan(2000);
  });

  test('render offline: długość, brak NaN, brak przesterowania', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, buf = await S.renderBuffer(structuredClone(S.P)), d = buf.getChannelData(0);
      let bad = 0, nonzero = 0; for (let i = 0; i < d.length; i += 5) { if (!Number.isFinite(d[i])) bad++; if (Math.abs(d[i]) > 1e-4) nonzero++; }
      return { dur: buf.duration, ch: buf.numberOfChannels, bad, nonzero, peak: S.peakOf(buf) };
    });
    expect(r.ch).toBe(2); expect(r.bad).toBe(0);
    expect(r.dur).toBeGreaterThan(3 * 60 / 140 * 4);               // 3 takty + ogon
    expect(r.nonzero).toBeGreaterThan(1000);
    expect(r.peak).toBeGreaterThan(0.05); expect(r.peak).toBeLessThan(4);
  });

  test('solo basu w renderze wycisza resztę (intro bez basu jest cichutkie)', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, p = structuredClone(S.P); p.solo.bass = true;
      const buf = await S.renderBuffer(p), d = buf.getChannelData(0), n = Math.floor(1.2 * buf.sampleRate);
      let intro = 0, drop = 0;
      for (let i = 0; i < n; i++) intro = Math.max(intro, Math.abs(d[i]));
      for (let i = Math.floor(2.2 * buf.sampleRate); i < Math.floor(4 * buf.sampleRate); i++) drop = Math.max(drop, Math.abs(d[i]));
      return { intro, drop };
    });
    expect(r.intro).toBeLessThan(1e-4); expect(r.drop).toBeGreaterThan(0.05);
  });

  test('eksport WAV: pobiera poprawny plik 16-bit stereo', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 80_000 }), page.click('#btnExport')]);
    expect(dl.suggestedFilename()).toMatch(/_140bpm\.wav$/);
    const b = require('node:fs').readFileSync(await dl.path());
    expect(b.toString('ascii', 0, 4)).toBe('RIFF'); expect(b.toString('ascii', 8, 12)).toBe('WAVE');
    expect(b.readUInt16LE(22)).toBe(2); expect(b.readUInt16LE(34)).toBe(16);
    expect(b.length).toBe(44 + b.readUInt32LE(40));
    let peak = 0; for (let i = 44; i < b.length; i += 2) peak = Math.max(peak, Math.abs(b.readInt16LE(i)));
    expect(peak / 32767).toBeGreaterThan(0.85); expect(peak / 32767).toBeLessThanOrEqual(0.9); // normalizacja ~ -1 dBFS
    await expect(page.locator('#msg')).toContainText('Wyeksportowano');
    await expect(page.locator('#btnExport')).toBeEnabled();
  });
});
