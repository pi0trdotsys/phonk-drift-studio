'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, read, ROOT, plain } = require('./load');

const FULL = ['i18n.js', 'lang-pl.js', 'lang-en.js', 'audio.js', 'voices.js', 'state.js', 'share.js', 'tutorial.js'];
const PLURAL = /\.(one|few|many|other)$/;
const base = k => k.replace(PLURAL, '');
const params = str => [...str.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();

test('słowniki PL i EN mają te same klucze (z dokładnością do form liczby mnogiej)', () => {
  const { DICT } = load();
  const pl = new Set(Object.keys(DICT.pl).map(base)), en = new Set(Object.keys(DICT.en).map(base));
  assert.deepEqual([...pl].filter(k => !en.has(k)), [], 'brak w EN');
  assert.deepEqual([...en].filter(k => !pl.has(k)), [], 'brak w PL');
  assert.ok(pl.size > 300);
});

test('każdy klucz ma te same parametry {x} w obu językach', () => {
  const { DICT } = load();
  for (const k of Object.keys(DICT.pl).filter(k => !PLURAL.test(k))) assert.deepEqual(params(DICT.pl[k]), params(DICT.en[k]), k);
});

test('formy liczby mnogiej: PL (one/few/many) i EN (one/other) są kompletne', () => {
  const { DICT } = load();
  for (const f of ['one', 'few', 'many']) assert.ok(DICT.pl['unit.bars.' + f], 'pl ' + f);
  for (const f of ['one', 'other']) assert.ok(DICT.en['unit.bars.' + f], 'en ' + f);
  const s = load();
  const pl = n => { s.setLang('pl', false); return s.tn('unit.bars', n); }, en = n => { s.setLang('en', false); return s.tn('unit.bars', n); };
  assert.deepEqual([1, 2, 4, 5, 12, 14, 22, 25].map(pl), ['1 takt', '2 takty', '4 takty', '5 taktów', '12 taktów', '14 taktów', '22 takty', '25 taktów']);
  assert.deepEqual([1, 2, 8].map(en), ['1 bar', '2 bars', '8 bars']);
});

test('t(): podstawia parametry, wraca do PL gdy brak w EN, a na końcu do klucza', () => {
  const s = load();
  s.setLang('en', false); assert.equal(s.t('msg.patnew', { id: 'C' }), 'New pattern C.');
  s.DICT.pl['test.only'] = 'tylko po polsku'; assert.equal(s.t('test.only'), 'tylko po polsku');
  assert.equal(s.t('nie.ma.takiego'), 'nie.ma.takiego');
  assert.equal(s.t('msg.patnew', {}), 'New pattern {id}.', 'brakujący parametr zostaje widoczny');
  s.setLang('xx', false); assert.equal(s.getLang(), 'en', 'nieznany język jest ignorowany');
});

test('język zapisany w localStorage wygrywa, brak = polski w środowisku bez navigator', () => {
  assert.equal(load().getLang(), 'pl');
  assert.equal(load(undefined, { storage: { 'phonkStudio.lang': 'en' } }).getLang(), 'en');
  assert.equal(load(undefined, { storage: { 'phonkStudio.lang': 'de' } }).getLang(), 'pl');
});

/* wszystkie klucze użyte w kodzie istnieją w słowniku */
function literalKeys() {
  const keys = new Set();
  for (const f of ['ui.js', 'arrange.js', 'editor.js', 'tutorial.js', 'state.js', 'share.js', 'audio.js', 'voices.js']) {
    const src = read(f);
    for (const m of src.matchAll(/\bt(?:n)?\(\s*'([a-z0-9]+(?:\.[a-zA-Z0-9]+)+)'/g)) keys.add(m[1]);
    for (const m of src.matchAll(/\?\s*'([a-z0-9]+(?:\.[a-zA-Z0-9]+)+)'\s*:\s*'([a-z0-9]+(?:\.[a-zA-Z0-9]+)+)'/g)) { keys.add(m[1]); keys.add(m[2]); }
  }
  const html = read('index.html');
  for (const m of html.matchAll(/data-i18n(?:-tip|-label)?="([^"]+)"/g)) keys.add(m[1]);
  return keys;
}
test('klucze użyte w kodzie i w index.html istnieją w słownikach', () => {
  const { DICT } = load(), have = new Set(Object.keys(DICT.pl).map(base));
  const used = [...literalKeys()].map(base);
  assert.ok(used.length > 150, `znaleziono tylko ${used.length} kluczy`);
  assert.deepEqual(used.filter(k => !have.has(k)), []);
});

test('klucze budowane dynamicznie: komplet dla każdej wartości', () => {
  const s = load(FULL), have = new Set(Object.keys(s.DICT.pl).map(base)), need = [];
  for (const k of s.KIND_KEYS) need.push('kind.' + k, 'kindinfo.' + k);
  for (const tr of s.TRK) need.push('trk.' + tr.id);
  need.push('trk.fx.short');
  for (const k of s.DRUM_ROWS) need.push('drum.' + k);
  for (const k of s.CARFX_ROWS) need.push('cfx.' + k);
  for (const [grp, tbl] of [['kick', s.KICKS], ['snare', s.SNARES], ['clap', s.CLAPS], ['hat', s.HATS], ['perc', s.PERCS], ['cow', s.COW_TYPES], ['lead', s.LEAD_TYPES], ['keys', s.KEYS_TYPES], ['vox', s.VOX_TYPES], ['chord', s.CHORD_MODES]]) for (const k of Object.keys(tbl)) need.push(grp + '.' + k);
  for (const k of s.KIT_KEYS) need.push('kit.' + k);
  for (const k of s.ENGINE_GROUPS) need.push('eng.grp.' + k);
  for (const k of s.CAR_SCENES) need.push('scene.' + k);
  for (const k of s.FX_IN) need.push('fxin.' + k);
  for (const k of s.FX_OUT) need.push('fxout.' + k);
  for (const k of Object.keys(s.SCALES)) need.push('scale.' + k);
  for (const k of Object.keys(s.BASS_TYPES)) need.push('bass.' + k, 'bass.' + k + '.tip');
  for (const k of Object.keys(s.ENGINES)) need.push('eng.' + k, 'eng.' + k + '.tip');
  for (const k of ['seq', 'carfx', 'bass', 'cow', 'lead', 'keys', 'vox', 'sound', 'eq', 'eng', 'sec']) need.push('tab.' + k);
  for (const k of ['song', 'section', 'range', 'off']) need.push('loop.' + k);
  for (const k of ['rev', 'blow', 'screech', 'pops', 'shift', 'burble', 'chirp', 'flutter', 'burnout', 'handbrake', 'start', 'passby', 'whisper', 'crash', 'hit', 'limiter', 'launch', 'downshift', 'donut', 'horn', 'siren', 'nitro', 'door', 'gearwhine']) need.push('pad.' + k, 'padtip.' + k);
  for (const p of s.AUTO_PARAMS) need.push('auto.' + p.split(':')[0]);
  for (const l of s.LESSONS) { need.push('les.' + l.id + '.title', 'les.' + l.id + '.body'); if (l.act) need.push('les.' + l.id + '.act'); }
  for (const c of s.qualityChecks()) need.push('qc.' + c.id + '.t', 'qc.' + c.id + '.h');
  for (const k of ['space', 'undo', 'redo', 'copy', 'move', 'zoom', 'rev', 'fx', 'grid', 'fine']) need.push('k.' + k);
  for (const k of ['auto', 'dark', 'light']) need.push('theme.' + k);
  assert.deepEqual(need.filter(k => !have.has(k)), []);
});

test('w kodzie nie zostały polskie teksty poza słownikiem PL (diakrytyki w literałach)', () => {
  const pl = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
  const blank = m => m.replace(/[^\n]/g, ' ');
  for (const f of ['ui.js', 'arrange.js', 'editor.js', 'share.js', 'index.html']) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\//g, blank).replace(/<!--[\s\S]*?-->/g, blank).replace(/(^|[^:'"])\/\/.*$/gm, (m, p) => p + blank(m.slice(p.length)));
    src.split('\n').forEach((ln, i) => { if (pl.test(ln)) assert.fail(`${f}:${i + 1} zawiera polski tekst poza słownikiem: ${ln.trim().slice(0, 90)}`); });
  }
});

test('tekst w EN nie zawiera polskich diakrytyków', () => {
  const { DICT } = load(); const pl = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
  for (const [k, v] of Object.entries(DICT.en)) assert.ok(!pl.test(v), `${k}: ${v}`);
});

test('index.html: wszystkie data-i18n wskazują istniejące klucze, lang i strona ładują słowniki przed kodem', () => {
  const html = read('index.html');
  const order = ['i18n.js', 'lang-pl.js', 'lang-en.js', 'audio.js', 'voices.js', 'state.js', 'ui.js'].map(f => html.indexOf(`src="${f}"`));
  assert.ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), 'kolejność skryptów');
  assert.match(html, /<html lang="pl"/);
});
