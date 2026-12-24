'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ROOT, read } = require('./load');

const swAssets = () => [...read('sw.js').match(/const ASSETS = \[([\s\S]*?)\];/)[1].matchAll(/'\.\/([^']*)'/g)].map(m => m[1] || 'index.html');

test('index.html ładuje tylko lokalne pliki, a każdy jest w pamięci offline', () => {
  const html = read('index.html'), assets = swAssets();
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);
  assert.ok(refs.length >= 8);
  for (const r of refs) {
    assert.ok(!/^(https?:)?\/\//.test(r), `zewnętrzny zasób: ${r} (aplikacja musi działać offline)`);
    assert.ok(fs.existsSync(path.join(ROOT, r)), `brak pliku ${r}`);
    assert.ok(assets.includes(r), `${r} nie jest w ASSETS w sw.js`);
  }
});

test('service worker: wszystkie ASSETS istnieją i jest wersja cache', () => {
  for (const f of swAssets()) assert.ok(fs.existsSync(path.join(ROOT, f)), f);
  assert.match(read('sw.js'), /const CACHE = 'phonk-studio-[\w.-]+'/);
});

test('service worker: aktywacja usuwa tylko własne stare pamięci (domenę dzielą też inne aplikacje)', async () => {
  const sw = read('sw.js'), own = sw.match(/const CACHE = '([^']+)'/)[1], on = {}, waits = [];
  const keys = new Set(['phonk-studio-v1', 'phonk-studio-abc1234', own, 'cutline-v17']);
  vm.runInNewContext(sw, {
    self: { addEventListener: (type, fn) => { on[type] = fn; }, clients: { claim: async () => {} } },
    caches: { keys: async () => [...keys], delete: async k => keys.delete(k) },
  });
  on.activate({ waitUntil: p => waits.push(p) }); await Promise.all(waits);
  assert.deepEqual([...keys].sort(), ['cutline-v17', own].sort());
});

test('manifest: wymagane pola i istniejące ikony', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone'); assert.ok(m.name && m.short_name && m.start_url && m.scope);
  assert.ok(m.icons.some(i => i.sizes === '192x192') && m.icons.some(i => i.sizes === '512x512'));
  assert.ok(m.icons.some(i => /maskable/.test(i.purpose || '')));
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(ROOT, i.src)), i.src);
});

test('ikony PNG mają deklarowane wymiary', () => {
  for (const [f, w] of [['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-512.png', 512], ['apple-touch-icon.png', 180]]) {
    const b = fs.readFileSync(path.join(ROOT, f));
    assert.equal(b.toString('ascii', 1, 4), 'PNG', f);
    assert.equal(b.readUInt32BE(16), w, `${f} szerokość`); assert.equal(b.readUInt32BE(20), w, `${f} wysokość`);
  }
});
