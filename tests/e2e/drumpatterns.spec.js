'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, proj } = require('./helpers');

test.describe('wzory perkusji', () => {
  test('lista w zakładce Sekwencer: 22 wzory w trzech grupach, wybór wypełnia siatkę i nie rusza basu', async ({ page }) => {
    const errors = await openApp(page);
    const sel = page.locator('.patbar select[aria-label="Wzór perkusji"]');
    await expect(sel).toBeVisible();
    expect(await sel.locator('option[value]:not([value=""])').count()).toBe(22);
    expect(await sel.locator('optgroup').count()).toBe(3);
    const before = await proj(page);
    await sel.selectOption('house');
    const after = await proj(page), pat = after.patterns[0];
    expect(pat.kick.slice(0, 16).map(v => (v > 0 ? 1 : 0))).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]);
    expect(pat.clap[4]).toBe(1); expect(pat.clap[12]).toBe(1);
    expect(pat.bass).toEqual(before.patterns[0].bass); expect(pat.cow).toEqual(before.patterns[0].cow);
    await expect(page.locator('.sq-c.on[data-k="kick"]')).toHaveCount(8);     // 4 uderzenia × 2 takty
    await expect(page.locator('#flash, .flash, [role="status"]').filter({ hasText: 'House 4/4' }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('cofnięcie przywraca poprzednią perkusję, a wzór działa też po przełączeniu na angielski', async ({ page }) => {
    await openApp(page, { lang: 'en' });
    const before = (await proj(page)).patterns[0].kick;
    const sel = page.locator('.patbar select[aria-label="Drum pattern"]');
    await sel.selectOption('dnb');
    expect((await proj(page)).patterns[0].kick).not.toEqual(before);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('Control+z');
    expect((await proj(page)).patterns[0].kick).toEqual(before);
    await expect(sel.locator('option', { hasText: 'Drum & bass (174)' })).toHaveCount(1);
  });

  test('każdy z 22 wzorów wypełnia siatkę, a na wzorze 4-taktowym groove się powtarza', async ({ page }) => {
    await openApp(page);
    const ids = await page.locator('.patbar select[aria-label="Wzór perkusji"] option[value]:not([value=""])').evaluateAll(os => os.map(o => o.value));
    expect(ids.length).toBe(22);
    for (const id of ids) {
      await page.locator('.patbar select[aria-label="Wzór perkusji"]').selectOption(id);   // edytor odświeża się po każdym wyborze
      const r = await page.evaluate(() => {
        const p = window.__studio.P.patterns[0]; let hits = 0;
        for (const k of ['kick', 'snare', 'clap', 'hat', 'ohat', 'rim', 'shaker', 'perc']) hits += p[k].filter(v => v > 0).length;
        return { n: p.kick.length, hits };
      });
      expect(r.n, id).toBe(32); expect(r.hits, id).toBeGreaterThanOrEqual(6);
    }
    await page.locator('.patbar select[aria-label="Długość"]').selectOption('4');
    await page.locator('.patbar select[aria-label="Wzór perkusji"]').selectOption('traproll');
    const k = (await proj(page)).patterns[0].kick;
    expect(k.length).toBe(64); expect(k.slice(0, 32)).toEqual(k.slice(32));
  });
});
