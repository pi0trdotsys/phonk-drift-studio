'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('samouczek otwiera się przy pierwszej wizycie i nie wraca po zamknięciu', async ({ page }) => {
  await openApp(page, { tutorial: true });
  await expect(page.locator('#tut')).toBeVisible();
  await expect(page.locator('#tut .th')).toContainText('Lekcja 1 z 12');
  await page.keyboard.press('Escape');
  await expect(page.locator('#tut')).toBeHidden();
  await page.reload(); await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  await page.waitForTimeout(800);
  await expect(page.locator('#tut')).toBeHidden();
});

test('samouczek: Dalej/Wstecz, podświetlenie i przełączanie zakładek', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => window.__tut.start(0));
  await page.click('#tutNext'); await expect(page.locator('#tut .th')).toContainText('Lekcja 2 z 12');
  await expect(page.locator('#spot')).toBeVisible();
  await page.click('#tutPrev'); await expect(page.locator('#tut .th')).toContainText('Lekcja 1 z 12');
  await expect(page.locator('#tutPrev')).toBeDisabled();
  await page.evaluate(() => window.__tut.start(4));              // Bas 808
  await expect(page.locator('.tab[data-tab="bass"]')).toHaveClass(/on/);
  await page.evaluate(() => window.__tut.start(7));              // Brzmienie
  await expect(page.locator('.tab[data-tab="sound"]')).toHaveClass(/on/);
});

test('samouczek: „Zrób to za mnie" wykonuje krok i oznacza lekcję jako zrobioną', async ({ page }) => {
  await openApp(page);
  await page.fill('#bpm', '100'); await page.locator('#bpm').blur();
  await page.evaluate(() => window.__tut.start(1));              // Tempo i tonacja
  await expect(page.locator('#tut .th .done')).toHaveCount(0);
  await page.click('#tutAct');
  expect(await page.evaluate(() => [window.__studio.P.bpm, window.__studio.P.transpose])).toEqual([140, 0]);
  await expect(page.locator('#tut .th .done')).toBeVisible();
  await expect(page.locator('.bi:has-text("Tempo i tonacja") .ck')).toBeVisible();
});

test('samouczek: lekcja o perkusji wstawia wzór i zalicza się sama', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => { const p = window.__studio.P.patterns[0]; p.kick.fill(0); p.clap.fill(0); });
  await page.evaluate(() => window.__tut.start(3));
  await expect(page.locator('#tut .th .done')).toHaveCount(0);
  await page.click('#tutAct');
  await expect(page.locator('#tut .th .done')).toBeVisible();
  await expect(page.locator('.sq-c[data-k="clap"][data-i="4"]')).toHaveClass(/on/);
});

test('kontrola jakości: 16 sprawdzeń, psuje się i naprawia razem z projektem', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => window.__tut.start(11));
  await expect(page.locator('#tut .qc li')).toHaveCount(16);
  await expect(page.locator('#tut .qcsum')).toContainText('Wszystko gra');
  await page.evaluate(() => { window.__studio.P.bpm = 100; window.__studio.P.k.sc = 0; });
  await page.evaluate(() => window.__studio.refreshAll());
  await expect(page.locator('#tut .qcsum')).toContainText('Spełnione 14 z 16');
  await expect(page.locator('#tut .qc .no')).toHaveCount(2);
});

test('samouczek: Zakończ zamyka okno, a menu Pomoc otwiera go ponownie', async ({ page }) => {
  await openApp(page);
  await page.click('.mn > button:has-text("Pomoc")');
  await page.locator('.dd button', { hasText: 'Samouczek' }).click();
  await expect(page.locator('#tut')).toBeVisible();
  await page.evaluate(() => window.__tut.start(11));
  await page.click('#tutNext');
  await expect(page.locator('#tut')).toBeHidden();
});
