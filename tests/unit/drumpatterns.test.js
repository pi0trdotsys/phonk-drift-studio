'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./load');

test('biblioteka wzorów perkusji: poprawne dane, unikalne identyfikatory i różne rytmy', () => {
  const s = load();
  assert.ok(s.DRUM_PATTERNS.length >= 20, 'co najmniej 20 wzorów');
  const ids = new Set(), seen = new Map();
  for (const d of s.DRUM_PATTERNS) {
    assert.ok(!ids.has(d.id), 'powtórzony id ' + d.id); ids.add(d.id);
    assert.ok(s.DP_GROUPS.includes(d.group), 'grupa ' + d.id);
    assert.ok(d.bpm >= 60 && d.bpm <= 200, 'tempo ' + d.id);
    let steps = 0;
    for (const [row, str] of Object.entries(d.rows)) {
      const isRoll = row === 'hatR';
      assert.ok(isRoll || s.DRUM_ROWS.includes(row), `${d.id}: nieznany rząd ${row}`);
      const c = str.replace(/\s+/g, '');
      assert.ok(c.length === 16 || c.length === 32, `${d.id}.${row}: długość ${c.length}`);
      assert.ok([...c].every(ch => (isRoll ? ch === '.' || s.RATCHETS.includes(+ch) : ch in s.DP_VEL)), `${d.id}.${row}: nieznany znak`);
      if (!isRoll) steps += [...c].filter(ch => ch !== '.').length;
    }
    assert.ok(d.rows.kick && /[Xxo]/.test(d.rows.kick), d.id + ': brak kicka');
    assert.ok(d.rows.snare || d.rows.clap, d.id + ': brak werbla lub clapa');
    assert.ok(steps >= 6, d.id + ': za mało kroków');
    const sig = JSON.stringify(d.rows).replace(/\s+/g, '');
    assert.ok(!seen.has(sig), `${d.id} jest kopią ${seen.get(sig)}`); seen.set(sig, d.id);
  }
});

test('wzór perkusji nadpisuje tylko rzędy perkusji i powtarza się na dłuższych wzorach', () => {
  const s = load();
  const p = s.defaultPattern('A'); p.bars = 2;
  const bassBefore = JSON.stringify(p.bass), cowBefore = JSON.stringify(p.cow);
  assert.equal(s.applyDrumPattern(p, 'nie-ma-takiego'), false);
  assert.equal(s.applyDrumPattern(p, 'trap'), true);
  assert.equal(JSON.stringify(p.bass), bassBefore); assert.equal(JSON.stringify(p.cow), cowBefore);
  for (const k of s.DRUM_ROWS) assert.equal(p[k].length, 32, k);
  assert.equal(p.kick[0], 1); assert.equal(p.kick[16], 1, 'wzór 1-taktowy powtórzony w drugim takcie');
  assert.equal(p.snare[8], 1); assert.equal(p.clap.every(v => v === 0), true, 'rzędy spoza wzoru są czyszczone');
  for (const k of s.DRUM_ROWS) assert.ok(p[k].every(v => v >= 0 && v <= 1), k);
  const q = s.emptyPattern(4, 'B'); s.applyDrumPattern(q, 'drill');          // wzór 2-taktowy na 4 taktach
  assert.equal(q.kick.length, 64); assert.deepEqual(q.kick.slice(0, 32), q.kick.slice(32));
  const one = s.emptyPattern(1, 'C'); s.applyDrumPattern(one, 'touge');       // 2-taktowy wzór ucięty do 1 taktu
  assert.equal(one.kick.length, 16); assert.equal(one.kick[0], 1);
  assert.deepEqual(JSON.parse(JSON.stringify(s.cleanPattern(p, 2))).kick, Array.from(p.kick), 'cleanPattern akceptuje wynik');
});

test('każdy wzór perkusji ma nazwę po polsku i angielsku, a grupy mają etykiety', () => {
  for (const lang of ['pl', 'en']) {
    const s = load(); s.setLang(lang);
    for (const d of s.DRUM_PATTERNS) assert.notEqual(s.t('dp.' + d.id), 'dp.' + d.id, `${lang}: ${d.id}`);
    for (const g of s.DP_GROUPS) assert.notEqual(s.t('dpg.' + g), 'dpg.' + g, `${lang}: ${g}`);
    for (const k of ['dp.label', 'dp.choose', 'dp.tip', 'msg.dp']) assert.notEqual(s.t(k), k, `${lang}: ${k}`);
  }
});
