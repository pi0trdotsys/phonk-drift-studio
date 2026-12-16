'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, proj } = require('./helpers');

test.describe('wzory basu 808', () => {
  test('lista w zakładce 808 Bass: 22 wzory w trzech grupach, wybór wypełnia piano roll i nie rusza perkusji', async ({ page }) => {
    const errors = await openApp(page);
    await page.click('.tab[data-tab="bass"]');
    const sel = page.locator('.patbar select[aria-label="Wzór basu"]');
    await expect(sel).toBeVisible();
    expect(await sel.locator('option[value]:not([value=""])').count()).toBe(22);
    expect(await sel.locator('optgroup').count()).toBe(3);
    const before = (await proj(page)).patterns[0];
    await sel.selectOption('house');
    const pat = (await proj(page)).patterns[0];
    expect(pat.bass.slice(0, 16)).toEqual([null, null, 0, null, null, null, 0, null, null, null, 0, null, null, null, 0, null]);
    expect(pat.kick).toEqual(before.kick); expect(pat.cow).toEqual(before.cow);
    await expect(page.locator('#flash, .flash, [role="status"]').filter({ hasText: 'House (offbeat)' }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('nuty przyciągają się do bieżącej skali, cofnięcie przywraca linię, a lista działa po angielsku', async ({ page }) => {
    await openApp(page, { lang: 'en' });
    await page.evaluate(() => { window.__studio.P.scale = 'pentatonic'; window.__studio.refreshAll(); });
    await page.click('.tab[data-tab="bass"]');
    const before = (await proj(page)).patterns[0].bass;
    const sel = page.locator('.patbar select[aria-label="Bass pattern"]');
    await sel.selectOption('dark');                                   // zawiera półton 1, którego nie ma w pentatonice
    const notes = (await proj(page)).patterns[0].bass.filter(n => n !== null);
    expect(notes.length).toBeGreaterThan(3);
    for (const n of notes) expect([0, 3, 5, 7, 10].includes(((n % 12) + 12) % 12), `nuta ${n} poza pentatoniką`).toBe(true);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('Control+z');
    expect((await proj(page)).patterns[0].bass).toEqual(before);
    await expect(sel.locator('option', { hasText: 'Trap climb' })).toHaveCount(1);
  });

  test('każdy z 22 wzorów wypełnia bas, a na wzorze 4-taktowym linia się powtarza', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="bass"]');
    const ids = await page.locator('.patbar select[aria-label="Wzór basu"] option[value]:not([value=""])').evaluateAll(os => os.map(o => o.value));
    expect(ids.length).toBe(22);
    for (const id of ids) {
      await page.locator('.patbar select[aria-label="Wzór basu"]').selectOption(id);
      const r = (await proj(page)).patterns[0].bass;
      expect(r.length, id).toBe(32); expect(r.filter(n => n !== null).length, id).toBeGreaterThanOrEqual(2);
    }
    await page.locator('.patbar select[aria-label="Długość"]').selectOption('4');
    await page.locator('.patbar select[aria-label="Wzór basu"]').selectOption('dubstep');
    const b = (await proj(page)).patterns[0].bass;
    expect(b.length).toBe(64); expect(b.slice(0, 32)).toEqual(b.slice(32));
  });
});
