'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/** Zapisuje, ile razy ekran startowy się pokazał i ile według CSS-a trwa (z wszystkimi warstwami). */
const watch = page => page.addInitScript(() => {
  window.__splash = [];
  new MutationObserver(() => {
    const s = document.querySelector('#splash.on'); if (!s || window.__splash.length) return;
    window.__splash.push(Math.max(...s.getAnimations({ subtree: true }).map(a => a.effect.getComputedTiming().endTime)));
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
});
const atCentre = page => page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#splash'));

test('ekran startowy: raz na kartę, przez 0,9 s, a aplikacja działa pod nim od razu', async ({ page }) => {
  await watch(page);
  const errors = await openApp(page, { splash: true });
  expect(await page.evaluate(() => window.__splash)).toEqual([900]);
  await expect(page.locator('#splash')).toHaveCount(0);
  await page.reload(); await page.waitForFunction(() => window.__studio);
  expect(await page.evaluate(() => window.__splash)).toEqual([]);
  await expect(page.locator('#splash')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('ekran startowy: nie zostaje na stronie, gdy skrypty się nie wczytają', async ({ page }) => {
  await page.route('**/*.js', r => r.abort());
  await page.goto('/');
  await expect.poll(() => atCentre(page)).toBe(false);
});

test('ekran startowy: gaśnie samym CSS-em', async ({ page }) => {
  await openApp(page);
  await page.evaluate(async () => {     // ten sam znacznik, ale bez skryptu, który go usuwa
    const s = new DOMParser().parseFromString(await (await fetch('index.html')).text(), 'text/html').querySelector('#splash');
    s.classList.add('on'); document.body.append(s);
  });
  expect(await atCentre(page)).toBe(true);
  await page.evaluate(() => document.querySelector('#splash').getAnimations({ subtree: true }).forEach(a => a.finish()));
  expect(await atCentre(page)).toBe(false);
  await expect(page.locator('#splash')).toBeHidden();
});

for (const [how, act] of [['kliknięcie', page => page.mouse.click(400, 300)], ['klawisz', page => page.keyboard.press('Shift')]]) {
  test(`ekran startowy: ${how} zamyka go od razu`, async ({ page }) => {
    // zegar ekranu stoi, więc zamknąć może go tylko użytkownik
    await page.addInitScript(() => addEventListener('animationstart', () => document.querySelector('#splash')?.getAnimations({ subtree: true }).forEach(a => a.pause()), true));
    await openApp(page, { splash: true });
    await expect(page.locator('#splash')).toHaveCount(1);
    await act(page);
    await expect(page.locator('#splash')).toHaveCount(0);
  });
}

test('ekran startowy: nie pokazuje się przy ograniczonym ruchu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await watch(page); await openApp(page, { splash: true });
  expect(await page.evaluate(() => window.__splash)).toEqual([]);
  await expect(page.locator('#splash')).toHaveCount(0);
});

test('ekran startowy: ma kolory jasnego motywu od pierwszej klatki', async ({ page }) => {
  await page.addInitScript(() => addEventListener('animationstart', () => { window.__bg ||= getComputedStyle(document.querySelector('#splash')).backgroundColor; }, true));
  await openApp(page, { splash: true, theme: 'light' });
  expect(await page.evaluate(() => window.__bg)).toBe('rgb(228, 230, 234)');
});

test('znak studia jest w pasku stanu, także na telefonie', async ({ page }) => {
  await openApp(page);
  const mark = page.locator('.statusbar .studio');
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size); await mark.scrollIntoViewIfNeeded();
    await expect(mark).toBeInViewport({ ratio: 1 }); await expect(mark).toHaveText('NullPointer Studio');
  }
});
