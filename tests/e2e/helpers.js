'use strict';
const { expect } = require('@playwright/test');

/** Otwiera aplikację z czystym stanem. Domyślnie pomija automatyczny samouczek. */
async function openApp(page, { tutorial = false, storage = {} } = {}) {
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.addInitScript(({ tutorial, storage }) => {
    if (sessionStorage.getItem('__pw_init')) return;           // tylko przy pierwszym wczytaniu karty
    sessionStorage.setItem('__pw_init', '1');
    localStorage.clear();
    if (!tutorial) localStorage.setItem('phonkStudio.tut.seen', '1');
    for (const [k, v] of Object.entries(storage)) localStorage.setItem(k, v);
  }, { tutorial, storage });
  await page.goto('/');
  await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
  return errors;
}

/** Skraca projekt do 3 taktów, żeby render offline trwał kilka sekund. */
async function shortProject(page) {
  await page.evaluate(() => {
    const P = window.__studio.P;
    P.sections = [
      { name: 'Intro', kind: 'intro', bars: 1, layers: { drums: 0, bass: 0, cow: 0, car: 1, atm: 1 } },
      { name: 'Drop', kind: 'drop', bars: 2, layers: { drums: 1, bass: 1, cow: 1, car: 0, atm: 1 } },
    ];
    window.__studio.refreshAll();
  });
}

const state = (page, fn, arg) => page.evaluate(fn, arg);
module.exports = { openApp, shortProject, state, expect };
