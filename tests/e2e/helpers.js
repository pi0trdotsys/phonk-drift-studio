'use strict';
const { expect } = require('@playwright/test');

/** Otwiera aplikację z czystym stanem. Domyślnie pomija automatyczny samouczek i ekran startowy. */
async function openApp(page, { tutorial = false, splash = false, storage = {}, lang = 'pl', theme = 'dark' } = {}) {
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.addInitScript(({ tutorial, splash, storage, lang, theme }) => {
    if (sessionStorage.getItem('__pw_init')) return;           // tylko przy pierwszym wczytaniu karty
    sessionStorage.setItem('__pw_init', '1');
    localStorage.clear();
    if (!tutorial) localStorage.setItem('phonkStudio.tut.seen', '1');
    if (!splash) sessionStorage.setItem('phonkStudio.splash', '1');
    if (lang) localStorage.setItem('phonkStudio.lang', lang); if (theme) localStorage.setItem('phonkStudio.theme', theme);
    for (const [k, v] of Object.entries(storage)) localStorage.setItem(k, v);
  }, { tutorial, splash, storage, lang, theme });
  await page.goto('/');
  await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  return errors;
}

/** Skraca projekt do 3 taktów, żeby render offline trwał kilka sekund. */
async function shortProject(page) {
  await page.evaluate(() => {
    const P = window.__studio.P;
    P.sections = [
      { name: 'Intro', kind: 'intro', bars: 1, pattern: 'A', layers: { drums: 0, bass: 0, cow: 0, car: 1, atm: 1 } },
      { name: 'Drop', kind: 'drop', bars: 2, pattern: 'A', layers: { drums: 1, bass: 1, cow: 1, car: 0, atm: 1 } },
    ];
    window.__studio.refreshAll();
  });
}

const state = (page, fn, arg) => page.evaluate(fn, arg);
const proj = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__studio.P)));
const menu = async (page, name, item) => { await page.click(`.mn > button:has-text("${name}")`); await page.locator('.dd button', { hasText: item }).first().click(); };
module.exports = { openApp, shortProject, state, proj, menu, expect };
