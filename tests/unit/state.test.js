'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, plain } = require('./load');

test('domyślny projekt: 7 sekcji, 32 takty, 140 BPM', () => {
  const s = load();
  assert.equal(s.P.bpm, 140);
  assert.equal(s.P.sections.length, 7);
  assert.equal(s.totalBars(s.P), 32);
  assert.deepEqual(plain(s.P.sections.map(x => x.kind)), ['intro', 'build', 'drop', 'break', 'build', 'drop', 'outro']);
});

test('layout liczy początek każdej sekcji w taktach', () => {
  const { P, layout } = load();
  const L = layout(P);
  assert.deepEqual(plain(L.map(x => x.startBar)), [0, 4, 8, 16, 20, 22, 30]);
  assert.deepEqual(plain(L.map(x => x.si)), [0, 1, 2, 3, 4, 5, 6]);
});

test('normalize: ogranicza tempo, transpozycję i długość sekcji', () => {
  const { normalize } = load();
  assert.equal(normalize({ bpm: 999 }).bpm, 190);
  assert.equal(normalize({ bpm: 5 }).bpm, 90);
  assert.equal(normalize({ transpose: 40 }).transpose, 6);
  assert.equal(normalize({ transpose: -40 }).transpose, -6);
  const n = normalize({ sections: [{ name: 'x', kind: 'drop', bars: 500, layers: { drums: 1 } }] });
  assert.equal(n.sections[0].bars, 32);
  assert.equal(n.sections[0].layers.bass, 0, 'brakujące warstwy są wyłączone');
});

test('normalize: odrzuca uszkodzone dane i wraca do domyślnych', () => {
  const { normalize, DEFAULT } = load();
  assert.deepEqual(plain(normalize(null).sections), plain(DEFAULT.sections));
  assert.deepEqual(plain(normalize('śmieci').pat), plain(DEFAULT.pat));
  assert.deepEqual(plain(normalize({ pat: { kick: [1] } }).pat), plain(DEFAULT.pat), 'zła długość wzoru');
  assert.deepEqual(plain(normalize({ sections: [{ kind: 'nieznany', bars: 4, layers: {} }] }).sections), plain(DEFAULT.sections));
  assert.deepEqual(plain(normalize({ sections: [] }).sections), plain(DEFAULT.sections));
  assert.equal(normalize({ loop: 'zły' }).loop, 'song');
});

test('normalize: nie współdzieli stanu z DEFAULT', () => {
  const { normalize, DEFAULT } = load();
  const a = normalize({});
  a.pat.kick[1] = 1; a.sections[0].bars = 9;
  assert.equal(DEFAULT.pat.kick[1], 0);
  assert.equal(DEFAULT.sections[0].bars, 4);
});

test('wczytuje zapisany projekt z localStorage, a uszkodzony ignoruje', () => {
  const ok = load(['audio.js', 'state.js'], { storage: { 'phonkStudio.v2': JSON.stringify({ bpm: 133, name: 'Mój' }) } });
  assert.equal(ok.P.bpm, 133); assert.equal(ok.P.name, 'Mój');
  const bad = load(['audio.js', 'state.js'], { storage: { 'phonkStudio.v2': '{nie json' } });
  assert.equal(bad.P.bpm, 140);
});

test('save zapisuje stan pod kluczem v2', () => {
  const s = load(); s.P.bpm = 150; s.save();
  assert.equal(JSON.parse(s.store['phonkStudio.v2']).bpm, 150);
});

test('cofnij i ponów przywracają stan', () => {
  const s = load();
  s.snap(); s.P.bpm = 150;
  s.snap(); s.P.bpm = 160;
  assert.equal(s.undo(), true); assert.equal(s.P.bpm, 150);
  assert.equal(s.undo(), true); assert.equal(s.P.bpm, 140);
  assert.equal(s.undo(), false, 'nie ma już czego cofać');
  assert.equal(s.redo(), true); assert.equal(s.P.bpm, 150);
  s.snap(); s.P.bpm = 99;
  assert.equal(s.redo(), false, 'nowa zmiana czyści stos ponawiania');
});

test('historia ma limit 80 kroków', () => {
  const s = load();
  for (let i = 0; i < 100; i++) s.snap();
  assert.equal(s.hist.u.length, 80);
});

test('busGain: dB, mute, solo i cisza poniżej -48 dB', () => {
  const s = load(); const { P, busGain } = s;
  assert.ok(Math.abs(busGain(P, 'bass') - 0.5) < 1e-9, '0 dB = wzmocnienie bazowe');
  P.mixdb.bass = -6; assert.ok(Math.abs(busGain(P, 'bass') - 0.5 * Math.pow(10, -6 / 20)) < 1e-9);
  P.mixdb.bass = -60; assert.equal(busGain(P, 'bass'), 0);
  P.mixdb.bass = 0; P.mute.bass = true; assert.equal(busGain(P, 'bass'), 0);
  P.mute.bass = false; P.solo.cow = true;
  assert.equal(busGain(P, 'bass'), 0, 'solo na innej ścieżce wycisza resztę');
  assert.ok(busGain(P, 'cow') > 0);
  assert.ok(busGain(P, 'master') > 0, 'master nie podlega solo ani mute');
});

test('randomPattern: deterministyczny i poprawny', () => {
  const { randomPattern } = load();
  const a = randomPattern(42), b = randomPattern(42), c = randomPattern(43);
  assert.deepEqual(plain(a), plain(b));
  assert.notDeepEqual(plain(a), plain(c));
  for (const seed of [1, 7, 13, 666, 99999]) {
    const p = randomPattern(seed);
    for (const k of ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow']) assert.equal(p[k].length, 32, k);
    assert.equal(p.kick[0], 1); assert.equal(p.kick[16], 1);
    assert.equal(p.clap[4], 1); assert.equal(p.clap[12], 1);
    assert.equal(p.bass[0], 0, 'bas zaczyna od prymy');
    assert.ok(p.bass.every(v => v === null || [0, 1, 3, -2, 8, 5, 7].includes(v)), 'tylko nuty skali');
  }
});

test('presety mają poprawne tempo i tonację', () => {
  const { PRESETS } = load();
  for (const [name, p] of Object.entries(PRESETS)) {
    assert.ok(p.bpm >= 90 && p.bpm <= 190, name);
    assert.ok(Math.abs(p.transpose) <= 6, name);
  }
});

test('nazwy nut i częstotliwości (F1 = 43,654 Hz)', () => {
  const { noteName, hz, P } = load();
  assert.equal(noteName(P, 0), 'F'); assert.equal(noteName(P, 1), 'F#'); assert.equal(noteName(P, 7), 'C');
  assert.ok(Math.abs(hz(P, 0) - 43.654) < 1e-9);
  assert.ok(Math.abs(hz(P, 12) - 87.308) < 1e-6, 'oktawa wyżej = 2x');
  assert.equal(noteName(P, -13), 'E', 'nuty poniżej prymy zawijają się o oktawę');
  P.transpose = 2; assert.equal(noteName(P, 0), 'G');
});

test('locate: mapuje krok globalny na sekcję i takt', () => {
  const { P, layout, locate } = load(); const L = layout(P);
  assert.deepEqual(plain({ si: locate(L, 0).si, bar: locate(L, 0).bar, step: locate(L, 0).step }), { si: 0, bar: 0, step: 0 });
  const r = locate(L, 16 * 5 + 3);
  assert.equal(r.si, 1); assert.equal(r.bar, 1); assert.equal(r.step, 3); assert.equal(r.gbar, 5);
  assert.equal(locate(L, 32 * 16), null, 'za końcem utworu');
});
