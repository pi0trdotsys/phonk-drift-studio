'use strict';
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { openApp, menu } = require('./helpers');

test('język: przełączenie PL → EN → PL zmienia cały interfejs i jest zapamiętane', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page.locator('#btnExport')).toHaveText('Eksport WAV');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await menu(page, 'Widok', 'English');
  await expect(page.locator('#btnExport')).toHaveText('Export WAV');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.tab[data-tab="seq"]')).toHaveText('Sequencer');
  await expect(page.locator('.mn > button').first()).toHaveText('File');
  await expect(page.locator('.sec b').nth(2)).toHaveText('Drop 1');
  await expect(page.locator('.bgrp .bh').first()).toHaveText('Presets');
  await expect(page.locator('#tip')).toContainText('Hover over');
  await expect(page.locator('#key')).toContainText('F minor');
  await page.reload(); await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  await expect(page.locator('#btnExport')).toHaveText('Export WAV');
  await menu(page, 'View', 'Polski');
  await expect(page.locator('#btnExport')).toHaveText('Eksport WAV');
  await expect(page.locator('.tab[data-tab="seq"]')).toHaveText('Sekwencer');
  expect(errors).toEqual([]);
});

test('język: bez zapisanego wyboru obowiązuje język przeglądarki (EN dla en-US, PL dla pl-PL)', async ({ browser }) => {
  for (const [locale, text] of [['en-US', 'Export WAV'], ['pl-PL', 'Eksport WAV'], ['de-DE', 'Export WAV']]) {
    const ctx = await browser.newContext({ locale }), page = await ctx.newPage();
    await openApp(page, { lang: null, theme: null });
    await expect(page.locator('#btnExport')).toHaveText(text);
    await ctx.close();
  }
});

test('język: samouczek, kontrola jakości i komunikaty też są tłumaczone', async ({ page }) => {
  await openApp(page, { lang: 'en' });
  await page.evaluate(() => window.__tut.start(0));
  await expect(page.locator('#tut .th')).toContainText('Lesson 1 of 13');
  await expect(page.locator('#tut h3')).toHaveText('How phonk drift works');
  await page.evaluate(() => window.__tut.start(12));
  await expect(page.locator('#tut .qcsum')).toContainText('All good');
  await expect(page.locator('#tut .qc li').first()).toContainText('Tempo 130–150 BPM');
  await page.keyboard.press('Escape');
  await page.locator('.bi', { hasText: 'Randomise pattern' }).click();
  await expect(page.locator('#msg')).toContainText('Generated a new pattern');
  await page.evaluate(() => window.__studio.changeLang('pl'));
  await expect(page.locator('#msg')).toContainText('Język zmieniony');
});

test('motyw: jasny, ciemny i automatyczny; wybór jest zapamiętany', async ({ page }) => {
  await openApp(page);
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await bg();
  await menu(page, 'Widok', 'Jasny');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const light = await bg(); expect(light).not.toBe(dark);
  expect(await page.evaluate(() => localStorage.getItem('phonkStudio.theme'))).toBe('light');
  await page.reload(); await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await menu(page, 'Widok', 'Jak w systemie');
  await page.emulateMedia({ colorScheme: 'light' }); await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' }); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await menu(page, 'Widok', 'Ciemny'); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('motyw jasny: elementy, które zostają ciemne (LCD, mierniki), pozostają czytelne', async ({ page }) => {
  await openApp(page, { theme: 'light' });
  const c = await page.evaluate(() => { const g = s => getComputedStyle(document.querySelector(s)); return { lcd: g('#tBars').backgroundColor, lcdFg: g('#tBars').color, db: g('.db').backgroundColor, dbFg: g('.db').color, meter: g('#mMeter').backgroundColor }; });
  const lum = s => { const [r, g, b] = s.match(/\d+/g).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  expect(ratio(c.lcd, c.lcdFg)).toBeGreaterThan(4.5); expect(ratio(c.db, c.dbFg)).toBeGreaterThan(4.5);
  expect(lum(c.meter)).toBeLessThan(.05);
});

for (const theme of ['dark', 'light']) for (const lang of ['pl', 'en']) {
  test(`dostępność (axe, motyw ${theme}, ${lang}): brak naruszeń WCAG A/AA na głównych widokach`, async ({ page }) => {
    await openApp(page, { theme, lang });
    for (const tab of ['seq', 'carfx', 'bass', 'lead', 'keys', 'vox', 'sound', 'eq', 'eng', 'sec']) {
      await page.click(`.tab[data-tab="${tab}"]`);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(r.violations.map(v => `${tab}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(' ')}`), `zakładka ${tab}`).toEqual([]);
    }
    await page.evaluate(() => window.__tut.start(3));
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.map(v => `tutorial: ${v.id} ${v.nodes[0].target.join(' ')}`)).toEqual([]);
  });
}
