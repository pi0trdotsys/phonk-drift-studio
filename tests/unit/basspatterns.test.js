'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./load');

test('biblioteka wzorów basu 808: poprawne dane, unikalne id i różne linie', () => {
  const s = load();
  assert.ok(s.BASS_PATTERNS.length >= 20, 'co najmniej 20 wzorów');
  const ids = new Set(), seen = new Map();
  for (const b of s.BASS_PATTERNS) {
    assert.ok(!ids.has(b.id), 'powtórzony id ' + b.id); ids.add(b.id);
    assert.ok(s.BP_GROUPS.includes(b.group), 'grupa ' + b.id);
    assert.ok(b.notes.length === 16 || b.notes.length === 32, `${b.id}: długość ${b.notes.length}`);
    const notes = b.notes.filter(n => n !== null);
    assert.ok(notes.length >= 2, b.id + ': za mało nut');
    assert.ok(notes.every(n => Number.isInteger(n) && n >= s.RANGE.bass[0] && n <= s.RANGE.bass[1]), b.id + ': nuta poza zakresem basu');
    const sig = JSON.stringify(b.notes); assert.ok(!seen.has(sig), `${b.id} jest kopią ${seen.get(sig)}`); seen.set(sig, b.id);
  }
});

test('wzór basu nadpisuje tylko bas, przyciąga nuty do skali i powtarza się na dłuższych wzorach', () => {
  const s = load();
  const p = s.defaultPattern('A'); p.bars = 2;
  const drums = JSON.stringify([p.kick, p.clap, p.hat]), cow = JSON.stringify(p.cow);
  assert.equal(s.applyBassPattern(p, 'nie-ma-takiego', 'phrygian'), false);
  for (const scale of Object.keys(s.SCALES)) {
    for (const b of s.BASS_PATTERNS) {
      const q = s.emptyPattern(2, 'B'); s.applyBassPattern(q, b.id, scale);
      const allowed = s.scaleRows(scale, 'bass');
      assert.ok(q.bass.every(n => n === null || allowed.includes(n)), `${b.id} w skali ${scale}`);
      assert.equal(q.bass.filter(n => n !== null).length, b.notes.filter(n => n !== null).length * (32 / b.notes.length), `${b.id}: rytm bez zmian (po powtórzeniu na 2 taktach)`);
    }
  }
  assert.equal(s.applyBassPattern(p, 'trap', 'phrygian'), true);
  assert.equal(JSON.stringify([p.kick, p.clap, p.hat]), drums); assert.equal(JSON.stringify(p.cow), cow);
  assert.equal(p.bass.length, 32); assert.equal(p.bass[0], 0); assert.equal(p.bass[16], 0, 'wzór 1-taktowy powtórzony w drugim takcie');
  const q = s.emptyPattern(4, 'C'); s.applyBassPattern(q, 'drift', 'minor');   // wzór 2-taktowy na 4 taktach
  assert.equal(q.bass.length, 64); assert.deepEqual(q.bass.slice(0, 32), q.bass.slice(32));
  const one = s.emptyPattern(1, 'D'); s.applyBassPattern(one, 'dubstep', 'phrygian');
  assert.equal(one.bass.length, 16); assert.equal(one.bass[0], 0);
  assert.deepEqual(Array.from(s.cleanPattern(p, 2).bass), Array.from(p.bass), 'cleanPattern akceptuje wynik');
});

test('wzory basu mają nazwy po polsku i angielsku, a grupy etykiety', () => {
  for (const lang of ['pl', 'en']) {
    const s = load(); s.setLang(lang);
    for (const b of s.BASS_PATTERNS) assert.notEqual(s.t('bp.' + b.id), 'bp.' + b.id, `${lang}: ${b.id}`);
    for (const g of s.BP_GROUPS) assert.notEqual(s.t('bpg.' + g), 'bpg.' + g, `${lang}: ${g}`);
    for (const k of ['bp.label', 'bp.choose', 'bp.tip', 'msg.bp']) assert.notEqual(s.t(k), k, `${lang}: ${k}`);
  }
});
