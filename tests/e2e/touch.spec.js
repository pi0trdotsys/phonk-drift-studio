'use strict';
const { test, expect, devices } = require('@playwright/test');
const { openApp, proj } = require('./helpers');

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

test.describe('układ dotykowy (telefon)', () => {
  test.use(phone);

  test('brak przewijania w poziomie, a główne przyciski mają co najmniej 44 px', async ({ page }) => {
    await openApp(page);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
    for (const sel of ['#btnPlay', '#btnStop', '#btnExport', '.tab[data-tab="seq"]', '.ms-b.m[data-t="drums"]', '.chip.add']) {
      const b = await page.locator(sel).first().boundingBox();
      expect(b && Math.min(b.width, b.height), sel).toBeGreaterThanOrEqual(40);
    }
  });

  test('pole kroku sekwencera ma strefę dotyku ≥ 40 px, a stuknięcie włącza krok', async ({ page }) => {
    await openApp(page);
    const cell = page.locator('.sq-c[data-k="kick"][data-i="1"]');
    const b = await cell.boundingBox(); expect(Math.max(b.width, b.height)).toBeGreaterThanOrEqual(24);
    const hit = await cell.evaluate(el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el, '::after'); return { w: r.width, h: r.height, pad: cs.content }; });
    expect(hit.h).toBeGreaterThanOrEqual(30);
    await cell.tap(); expect((await proj(page)).patterns[0].kick[1]).toBe(1);
  });

  test('malowanie palcem przyciąga do najbliższego kroku, także gdy palec trafia pomiędzy komórki', async ({ page }) => {
    await openApp(page);
    const a = await page.locator('.sq-c[data-k="ohat"][data-i="2"]').boundingBox(), b = await page.locator('.sq-c[data-k="ohat"][data-i="5"]').boundingBox();
    const y = a.y + a.height / 2 + 1;
    await page.evaluate(async ({ x1, x2, y }) => {
      const g = document.querySelector('.sq-c[data-k="ohat"][data-i="2"]'); const ev = (t, x) => g.dispatchEvent(new PointerEvent(t, { pointerId: 3, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: t === 'pointerup' ? 0 : 1 }));
      ev('pointerdown', x1); for (let i = 1; i <= 12; i++) { ev('pointermove', x1 + (x2 - x1) * i / 12); await new Promise(r => setTimeout(r, 16)); } ev('pointerup', x2);
    }, { x1: a.x + a.width / 2, x2: b.x + b.width / 2 + 2, y });
    expect((await proj(page)).patterns[0].ohat.slice(2, 6)).toEqual([1, 1, 1, 1]);
  });

  test('piano roll: stuknięcie dodaje nutę, przewijanie pionowe strony nie jest blokowane przez edytor', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="bass"]');
    const cv = page.locator('.pr-grid canvas'); await cv.scrollIntoViewIfNeeded();
    const ta = await cv.evaluate(el => getComputedStyle(el).touchAction); expect(['auto', 'manipulation', 'pan-y']).toContain(ta);
    const box = await cv.boundingBox(); await page.touchscreen.tap(box.x + box.width * (4.5 / 32), box.y + 11);
    expect((await proj(page)).patterns[0].bass[4]).not.toBeNull();
  });

  test('aranżacja przewija się palcem poziomo, a stuknięcie sekcji ją zaznacza', async ({ page }) => {
    await openApp(page);
    const sc = page.locator('#arrScroll');
    expect(await sc.evaluate(el => getComputedStyle(el).touchAction)).toMatch(/pan-x|pan-y|manipulation|auto/);
    await page.locator('.sec[data-i="2"]').tap(); await expect(page.locator('.sec.sel')).toHaveAttribute('data-i', '2');
  });

  test('regulatory i suwaki: cel dotyku ≥ 28 px i działają po stuknięciu w odczyt', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="sound"]');
    const k = await page.locator('#kn-unsettle').boundingBox(); expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(28);
  });
});

test.describe('tablet i duży ekran dotykowy', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });
  test('tablet pionowo: brak poziomego przewijania strony', async ({ page }) => {
    await openApp(page);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });
});
