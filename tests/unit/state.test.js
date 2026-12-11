'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, plain } = require('./load');

test('domyślny projekt: 7 sekcji, 32 takty, 140 BPM, jeden wzór A', () => {
  const s = load();
  assert.equal(s.P.bpm, 140);
  assert.equal(s.P.ver, 3);
  assert.equal(s.P.sections.length, 7);
  assert.equal(s.totalBars(s.P), 32);
  assert.deepEqual(plain(s.P.sections.map(x => x.kind)), ['intro', 'build', 'drop', 'break', 'build', 'drop', 'outro']);
  assert.deepEqual(plain(s.P.patterns.map(p => p.id)), ['A']);
  assert.ok(s.P.sections.every(x => x.pattern === 'A'));
});

test('layout liczy początek każdej sekcji w taktach', () => {
  const { P, layout } = load();
  const L = layout(P);
  assert.deepEqual(plain(L.map(x => x.startBar)), [0, 4, 8, 16, 20, 22, 30]);
  assert.deepEqual(plain(L.map(x => x.si)), [0, 1, 2, 3, 4, 5, 6]);
});

test('nazwa sekcji: własna albo automatyczna z numerem, gdy rodzaj się powtarza', () => {
  const s = load();
  assert.equal(s.secName(s.P, 2), 'Drop 1'); assert.equal(s.secName(s.P, 5), 'Drop 2');
  assert.equal(s.secName(s.P, 0), 'Intro');
  s.P.sections[0].name = 'Start'; assert.equal(s.secName(s.P, 0), 'Start');
  s.setLang('en', false); assert.equal(s.secName(s.P, 3), 'Breakdown'); assert.equal(s.secName(s.P, 2), 'Drop 1');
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
  assert.equal(normalize({ swing: 500, humanize: -4 }).swing, 100);
  assert.equal(normalize({ swing: 500, humanize: -4 }).humanize, 0);
});

test('normalize: odrzuca uszkodzone dane i wraca do domyślnych', () => {
  const { normalize, DEFAULT } = load();
  assert.deepEqual(plain(normalize(null).sections), plain(DEFAULT.sections));
  assert.deepEqual(plain(normalize('śmieci').patterns), plain(DEFAULT.patterns));
  assert.deepEqual(plain(normalize({ patterns: [{ id: 'A', bars: 2, kick: [1] }] }).patterns), plain(DEFAULT.patterns), 'zła długość wzoru');
  assert.deepEqual(plain(normalize({ sections: [{ kind: 'nieznany', bars: 4, layers: {} }] }).sections), plain(DEFAULT.sections));
  assert.deepEqual(plain(normalize({ sections: [] }).sections), plain(DEFAULT.sections));
  assert.equal(normalize({ loop: 'zły' }).loop, 'song');
  assert.equal(normalize({ scale: 'xx', engine: 'xx', bassType: 'xx' }).scale, 'phrygian');
  assert.equal(normalize({ engine: 'xx' }).engine, 'v6'); assert.equal(normalize({ bassType: 'xx' }).bassType, 'classic');
});

test('normalize: nie współdzieli stanu z DEFAULT', () => {
  const { normalize, DEFAULT } = load();
  const a = normalize({});
  a.patterns[0].kick[1] = 1; a.sections[0].bars = 9; a.eq.bass.lo = 5;
  assert.equal(DEFAULT.patterns[0].kick[1], 0);
  assert.equal(DEFAULT.sections[0].bars, 4); assert.equal(DEFAULT.eq.bass.lo, 0);
});

test('migracja z v2: pojedynczy wzór `pat` staje się wzorem A, a sekcje go używają', () => {
  const s = load();
  const v2 = { bpm: 128, name: 'Stary', pat: { kick: Array(32).fill(0), clap: Array(32).fill(0), hat: Array(32).fill(1), ohat: Array(32).fill(0), bass: Array(32).fill(null), cow: Array(32).fill(null) },
    sections: [{ name: 'Mój drop', kind: 'drop', bars: 8, layers: { drums: 1, bass: 1, cow: 1, car: 0, atm: 1 } }] };
  v2.pat.kick[0] = 1; v2.pat.bass[0] = 0; v2.pat.cow[3] = 25;
  const n = s.normalize(v2);
  assert.equal(n.ver, 3); assert.equal(n.bpm, 128); assert.equal(n.patterns.length, 1);
  assert.equal(n.patterns[0].id, 'A'); assert.equal(n.patterns[0].bars, 2);
  assert.equal(n.patterns[0].kick[0], 1); assert.equal(n.patterns[0].bass[0], 0); assert.equal(n.patterns[0].cow[3], 25);
  assert.equal(n.sections[0].pattern, 'A'); assert.equal(n.sections[0].name, 'Mój drop');
  assert.equal(n.scale, 'phrygian'); assert.equal(n.engine, 'v6'); assert.deepEqual(plain(n.auto), []); assert.equal(n.swing, 0);
  assert.equal(n.eq.drums.hp, 20);
});

test('normalize: sekcja z nieistniejącym wzorem dostaje pierwszy wzór, wzory są walidowane', () => {
  const { normalize, emptyPattern } = load();
  const b = emptyPattern(4, 'B'), a = emptyPattern(1, 'A');
  const n = normalize({ patterns: [a, b, { ...b }, { id: 'Z', bars: 3 }], sections: [{ kind: 'drop', bars: 4, pattern: 'Q', layers: {} }, { kind: 'drop', bars: 4, pattern: 'B', layers: {} }] });
  assert.deepEqual(plain(n.patterns.map(p => [p.id, p.bars])), [['A', 1], ['B', 4]], 'duplikaty i uszkodzone odrzucone');
  assert.equal(n.sections[0].pattern, 'A'); assert.equal(n.sections[1].pattern, 'B');
  const bad = emptyPattern(2, 'A'); bad.kick[3] = 7; bad.bass[2] = 999; bad.hat[0] = 'x';
  const m = normalize({ patterns: [bad] }).patterns[0];
  assert.equal(m.kick[3], 1, 'głośność ograniczona do 1'); assert.equal(m.bass[2], 40); assert.equal(m.hat[0], 0);
});

test('normalize: zakres pętli, automatyka i EQ są sprawdzane', () => {
  const { normalize } = load();
  assert.deepEqual(plain(normalize({ loopRange: [2, 6], loop: 'range' }).loopRange), [2, 6]);
  assert.equal(normalize({ loopRange: [6, 2] }).loopRange, null);
  assert.equal(normalize({ loopRange: [0, 999] }).loopRange, null);
  assert.equal(normalize({ loopRange: [1.5, 4] }).loopRange, null);
  assert.equal(normalize({ loop: 'range' }).loop, 'song', 'tryb zakresu bez zakresu wraca do utworu');
  const a = normalize({ auto: [{ param: 'mlp', points: [[8, 2], [0, -1], ['x', 1]] }, { param: 'zły', points: [[0, 1]] }, { param: 'vol:bass', points: [] }, null] }).auto;
  assert.equal(a.length, 1); assert.deepEqual(plain(a[0].points), [[0, 0], [8, 1]], 'posortowane i ograniczone do 0..1');
  assert.equal(normalize({ auto: Array(20).fill({ param: 'mlp', points: [[0, 1]] }) }).auto.length, 8);
  const e = normalize({ eq: { bass: { lo: 99, mid: -99, hi: 'x', hp: 1, lp: 1e9 } } }).eq.bass;
  assert.deepEqual(plain(e), { lo: 12, mid: -12, hi: 0, hp: 20, lp: 20000 });
});

test('wczytuje zapisany projekt z localStorage, a uszkodzony ignoruje', () => {
  const ok = load(undefined, { storage: { 'phonkStudio.v2': JSON.stringify({ bpm: 133, name: 'Mój' }) } });
  assert.equal(ok.P.bpm, 133); assert.equal(ok.P.name, 'Mój');
  const bad = load(undefined, { storage: { 'phonkStudio.v2': '{nie json' } });
  assert.equal(bad.P.bpm, 140);
});

test('save zapisuje stan pod kluczem v2 (zgodność wsteczna)', () => {
  const s = load(); s.P.bpm = 150; s.save();
  assert.equal(JSON.parse(s.store['phonkStudio.v2']).bpm, 150);
  assert.equal(JSON.parse(s.store['phonkStudio.v2']).ver, 3);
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

test('cofnij przywraca też wzory i sekcje', () => {
  const s = load();
  s.snap(); s.P.patterns.push(s.emptyPattern(4, 'B')); s.P.sections.splice(1, 1);
  assert.equal(s.P.patterns.length, 2); assert.equal(s.P.sections.length, 6);
  s.undo(); assert.equal(s.P.patterns.length, 1); assert.equal(s.P.sections.length, 7);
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

test('skale: frygijska odtwarza dawne wiersze piano rolla, wszystkie mieszczą się w zakresie', () => {
  const s = load();
  assert.deepEqual(plain(s.scaleRows('phrygian', 'bass')), [8, 7, 5, 3, 1, 0, -2]);
  assert.deepEqual(plain(s.scaleRows('phrygian', 'cow')), [31, 29, 27, 25, 24, 22]);
  for (const sc of Object.keys(s.SCALES)) for (const key of ['bass', 'cow']) {
    const rows = s.scaleRows(sc, key), [lo, hi] = s.RANGE[key];
    assert.ok(rows.length >= 5, `${sc}/${key}`);
    assert.ok(rows.every(n => n >= lo && n <= hi && s.SCALES[sc].includes(((n % 12) + 12) % 12)), `${sc}/${key}`);
    assert.deepEqual(plain(rows), plain([...rows].sort((a, b) => b - a)), 'od najwyższego');
    assert.ok(rows.includes(key === 'bass' ? 0 : 24), 'prymę da się zagrać');
  }
});

test('snapToScale: przyciąga nuty do najbliższej nuty skali', () => {
  const s = load();
  assert.equal(s.snapToScale(1, 'phrygian', 'bass'), 1);
  assert.equal(s.snapToScale(2, 'minor', 'bass'), 2);
  assert.equal(s.snapToScale(1, 'minor', 'bass'), 2, 'półton nad prymą nie należy do moll naturalnej, przy remisie wygrywa wyższa nuta');
  assert.equal(s.snapToScale(-1, 'minor', 'bass'), 0);
  assert.ok(s.scaleRows('pentatonic', 'cow').includes(s.snapToScale(25, 'pentatonic', 'cow')));
  assert.equal(s.snapToScale(8, 'phrygian', 'bass'), 8);
});

test('wzory: zmiana długości powtarza zawartość, a skracanie ją ucina', () => {
  const s = load();
  const p = s.defaultPattern('A'); const kick = plain(p.kick);
  s.resizePattern(p, 4);
  assert.equal(p.bars, 4); for (const k of ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow']) assert.equal(p[k].length, 64, k);
  assert.deepEqual(plain(p.kick.slice(0, 32)), kick); assert.deepEqual(plain(p.kick.slice(32)), kick);
  s.resizePattern(p, 1); assert.equal(p.kick.length, 16); assert.deepEqual(plain(p.kick), kick.slice(0, 16));
  s.resizePattern(p, 8); assert.equal(p.cow.length, 128); assert.equal(p.cow[16 * 7], p.cow[0]);
});

test('nextPatternId: pierwsza wolna litera, null gdy wszystkie zajęte', () => {
  const s = load();
  assert.equal(s.nextPatternId(s.P), 'B');
  s.P.patterns.push(s.emptyPattern(2, 'B')); assert.equal(s.nextPatternId(s.P), 'C');
  s.P.patterns = [...'ABCDEFGHIJKL'].map(id => s.emptyPattern(1, id)); assert.equal(s.nextPatternId(s.P), null);
});

test('randomPattern: deterministyczny, poprawny w każdej skali i długości', () => {
  const { randomPattern, scaleRows, SCALES } = load();
  const a = randomPattern(42), b = randomPattern(42), c = randomPattern(43);
  assert.deepEqual(plain(a), plain(b));
  assert.notDeepEqual(plain(a), plain(c));
  for (const scale of Object.keys(SCALES)) for (const bars of [1, 2, 4, 8]) for (const seed of [1, 7, 666, 99999]) {
    const p = randomPattern(seed, scale, bars, 'A'), n = bars * 16;
    for (const k of ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow']) assert.equal(p[k].length, n, `${k} ${scale} ${bars}`);
    assert.equal(p.kick[0], 1); assert.equal(p.clap[4], 1); assert.equal(p.clap[12], 1);
    assert.equal(p.bass[0], 0, 'bas zaczyna od prymy');
    const br = scaleRows(scale, 'bass'), cr = scaleRows(scale, 'cow');
    assert.ok(p.bass.every(v => v === null || br.includes(v)), `bas w skali ${scale}`);
    assert.ok(p.cow.every(v => v === null || cr.includes(v)), `cowbell w skali ${scale}`);
  }
});

test('presety: poprawne tempo, tonacja, silnik, rodzaj 808 i skala', () => {
  const { PRESETS, ENGINES, BASS_TYPES, SCALES } = load();
  assert.ok(Object.keys(PRESETS).length >= 6);
  for (const [name, p] of Object.entries(PRESETS)) {
    assert.ok(p.bpm >= 90 && p.bpm <= 190, name);
    assert.ok(Math.abs(p.transpose) <= 6, name);
    assert.ok(!p.engine || ENGINES[p.engine], name); assert.ok(!p.bassType || BASS_TYPES[p.bassType], name); assert.ok(!p.scale || SCALES[p.scale], name);
    assert.ok(!p.swing || (p.swing >= 0 && p.swing <= 100), name);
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

test('automatyka: mapowanie wartości i interpolacja punktów', () => {
  const s = load();
  assert.ok(Math.abs(s.autoMap('mlp', 0) - 20) < 1e-9); assert.ok(Math.abs(s.autoMap('mlp', 1) - 20000) < 1e-6);
  assert.ok(Math.abs(s.autoMap('mhp', 0) - 10) < 1e-9); assert.ok(Math.abs(s.autoMap('mhp', 1) - 20000) < 1e-6);
  assert.equal(s.autoMap('vol:bass', 0), 0); assert.ok(Math.abs(s.autoMap('vol:bass', 1) - 1) < 1e-9);
  assert.ok(s.autoMap('mlp', .5) > 20 && s.autoMap('mlp', .5) < 20000);
  const pts = [[0, 0], [4, 1], [8, 0.5]];
  assert.equal(s.autoValue(pts, -3), 0); assert.equal(s.autoValue(pts, 2), .5); assert.equal(s.autoValue(pts, 4), 1); assert.equal(s.autoValue(pts, 6), .75); assert.equal(s.autoValue(pts, 99), .5);
  assert.equal(s.autoValue([], 3), null);
  assert.equal(s.autoNeutral('mhp'), 0); assert.equal(s.autoNeutral('mlp'), 1);
});
