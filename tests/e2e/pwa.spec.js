'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('service worker instaluje cache i przejmuje stronę', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15_000 }).toBe(true);
  const info = await page.evaluate(async () => {
    const keys = await caches.keys(), c = await caches.open(keys[0]);
    return { keys, files: (await c.keys()).map(r => new URL(r.url).pathname) };
  });
  expect(info.keys).toHaveLength(1); expect(info.keys[0]).toMatch(/^phonk-studio-/);
  for (const f of ['/', '/index.html', '/style.css', '/audio.js', '/state.js', '/ui.js', '/tutorial.js', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'])
    expect(info.files).toContain(f);
});

test('działa po odcięciu sieci (przeładowanie z pamięci offline)', async ({ page, context }) => {
  await openApp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15_000 }).toBe(true);
  await page.reload(); await page.waitForFunction(() => window.__studio);      // pewność, że SW zapisał wszystko
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  await expect(page).toHaveTitle('Phonk Drift Studio');
  await expect(page.locator('.sec')).toHaveCount(7);
  await page.fill('#bpm', '133'); await page.locator('#bpm').blur();                // aplikacja nadal reaguje
  expect(await page.evaluate(() => window.__studio.P.bpm)).toBe(133);
  await context.setOffline(false);
});

test('manifest jest poprawnie serwowany i odnajdywalny', async ({ page, request }) => {
  await openApp(page);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const res = await request.get('/' + href);
  expect(res.ok()).toBe(true); expect(res.headers()['content-type']).toContain('manifest');
  expect((await res.json()).display).toBe('standalone');
});
