'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { load, plain } = require('./load');

test('biblioteka brzmień: każda tabela ma warianty i parametry w sensownym zakresie', () => {
  const s = load();
  const counts = { KICKS: 5, SNARES: 4, CLAPS: 4, HATS: 4, PERCS: 4, COW_TYPES: 6, LEAD_TYPES: 6, KEYS_TYPES: 5, VOX_TYPES: 4, BASS_TYPES: 8 };
  for (const [name, n] of Object.entries(counts)) assert.ok(Object.keys(s[name]).length >= n, `${name}: ${Object.keys(s[name]).length} < ${n}`);
  for (const [k, v] of Object.entries(s.KICKS)) { assert.ok(v.f0 > v.f1 && v.f1 >= 30 && v.dec > 0, 'kick ' + k); }
  for (const [k, v] of Object.entries(s.COW_TYPES)) { assert.ok(v.m > 0 && v.hp < v.lp && v.dec > 0, 'cow ' + k); }
  for (const [k, e] of Object.entries(s.ENGINES)) { assert.ok(s.ENGINE_GROUPS.includes(e.group), 'grupa silnika ' + k); assert.ok(e.pops >= 0 && e.odd >= 0 && e.hi >= 0 && e.vtec >= 0, k); }
  assert.ok(s.ENGINES.k20.vtec > 4000 && s.ENGINES.k20.vtecAmt > 0, 'K20 ma przełączenie VTEC');
  assert.ok(s.ENGINES.ej20.odd > 0 && s.ENGINES.ls3.odd > 0, 'bokser i V8 cross-plane mają nierówny pomruk');
  assert.equal(s.KIT_KEYS.length, Object.keys(s.KIT_TABLES).length);
});

test('akordy: stopnie skali, długość zależna od trybu', () => {
  const s = load(), P = { scale: 'phrygian' };
  assert.deepEqual(plain(s.chordTones(P, 24, 'single')), [24]);
  assert.deepEqual(plain(s.chordTones(P, 24, 'power')), [24, 31, 36]);
  const tri = plain(s.chordTones(P, 24, 'triad')), sev = plain(s.chordTones(P, 24, 'seventh'));
  assert.equal(tri.length, 3); assert.equal(sev.length, 4); assert.equal(tri[0], 24);
  const sc = [0, 1, 3, 5, 7, 8, 10];            // frygijska: każdy dźwięk akordu leży w skali (mod 12, względem F)
  for (const n of [...tri, ...sev]) assert.ok(sc.includes(((n % 12) + 12) % 12), 'poza skalą: ' + n);
  assert.deepEqual(tri, [24, 27, 31], 'trójdźwięk moll: prima, tercja mała, kwinta');
});

test('migracja v3 → v4: stary projekt gra tak samo (nowe warstwy wyłączone, brzmienia domyślne)', () => {
  const s = load();
  const v3 = JSON.parse(JSON.stringify(s.P)); v3.ver = 3;
  v3.patterns = v3.patterns.map(p => ({ id: p.id, name: p.name, bars: p.bars, kick: p.kick, clap: p.clap, hat: p.hat, ohat: p.ohat, bass: p.bass, cow: p.cow }));
  v3.sections = v3.sections.map(x => ({ name: x.name, kind: x.kind, bars: x.bars, pattern: x.pattern, layers: { drums: x.layers.drums, bass: x.layers.bass, cow: x.layers.cow, car: x.layers.car, atm: x.layers.atm } }));
  delete v3.kit; delete v3.cowType; v3.eq = { drums: v3.eq.drums, bass: v3.eq.bass, cow: v3.eq.cow, car: v3.eq.car, atm: v3.eq.atm }; v3.mixdb = { drums: 0, bass: 0, cow: 0, car: 0, atm: 0, master: 0 };
  v3.mute = {}; v3.solo = {}; v3.pan = { drums: 0, bass: 0, cow: 0, car: 0, atm: 0 };
  const n = s.normalize(v3);
  assert.equal(n.ver, 4);
  for (const k of s.ALL_KEYS) assert.equal(n.patterns[0][k].length, n.patterns[0].bars * 16, k);
  assert.ok(n.patterns[0].lead.every(v => v === null) && n.patterns[0].snare.every(v => v === 0));
  for (const x of n.sections) { assert.equal(x.car, 'auto'); assert.equal(x.fxIn, 'none'); for (const k of ['lead', 'keys', 'vox', 'fx']) assert.ok(!x.layers[k], k); }
  assert.deepEqual(plain(n.kit), { kick: 'classic', snare: 'tight', clap: 'classic', hat: 'crisp', perc: 'tom' });
  assert.equal(n.cowType, 'classic'); assert.equal(n.bassType, 'classic');
  for (const tr of s.TRK) { assert.ok(n.eq[tr.id], 'eq ' + tr.id); assert.equal(typeof n.mixdb[tr.id], 'number'); }
});

test('normalize v4: nieznane brzmienia, sceny i przejścia wracają do wartości domyślnych', () => {
  const s = load(), x = JSON.parse(JSON.stringify(s.P));
  x.kit = { kick: 'nie-ma', snare: 'trap' }; x.cowType = 'xx'; x.leadType = 'xx'; x.keysType = 'xx'; x.voxType = 'xx'; x.chord = 'xx'; x.bassType = 'xx';
  x.sections[0].car = 'xx'; x.sections[0].fxIn = 'xx'; x.sections[1].fxOut = 'reverse'; x.sections[1].car = 'drift';
  const n = s.normalize(x);
  assert.equal(n.kit.kick, 'classic'); assert.equal(n.kit.snare, 'trap'); assert.equal(n.cowType, 'classic'); assert.equal(n.leadType, 'saw'); assert.equal(n.keysType, 'pad'); assert.equal(n.voxType, 'aah'); assert.equal(n.chord, 'triad'); assert.equal(n.bassType, 'classic');
  assert.equal(n.sections[0].car, 'auto'); assert.equal(n.sections[0].fxIn, 'none'); assert.equal(n.sections[1].fxOut, 'reverse'); assert.equal(n.sections[1].car, 'drift');
});

test('wzór: nuty lead/keys/vox są przycinane, perkusja do 0..1', () => {
  const s = load(), p = s.emptyPattern(2, 'A');
  p.lead[0] = 999; p.keys[1] = -99; p.vox[2] = 30; p.snare[3] = 5; p.rim[4] = -2; p.burble[5] = .4;
  const c = s.cleanPattern(plain(p), 'A');
  assert.equal(c.lead[0], 40); assert.equal(c.keys[1], -12); assert.equal(c.vox[2], 30); assert.equal(c.snare[3], 1); assert.equal(c.rim[4], 0); assert.equal(c.burble[5], .4);
});

test('randomPattern full: wszystkie ścieżki mają nuty, w zakresie i w skali', () => {
  const s = load();
  for (const scale of Object.keys(s.SCALES)) {
    const p = s.randomPattern(77, scale, 4, 'B', 'B', { full: true });
    for (const k of s.NOTE_KEYS) { const rows = s.scaleRows(scale, k); assert.ok(p[k].some(v => v !== null), `${k} puste w ${scale}`); assert.ok(p[k].every(v => v === null || rows.includes(v)), `${k} poza skalą ${scale}`); }
    for (const k of ['snare', 'shaker', 'perc']) assert.ok(p[k].some(v => v > 0), k + ' puste');
    assert.ok(p.snare[4] > 0 && p.snare[12] > 0, 'snare na 2 i 4');
  }
  const plainP = s.randomPattern(77, 'phrygian', 2, 'A');
  assert.ok(plainP.lead.every(v => v === null) && plainP.snare.every(v => v === 0), 'bez full nowe ścieżki zostają puste');
});

test('presety full track: wszystkie ścieżki, poprawne wybory brzmień i przejść', () => {
  const s = load();
  const full = Object.entries(s.PRESETS).filter(([, p]) => p.full);
  assert.ok(full.length >= 3);
  for (const [name, p] of full) {
    for (const k of s.KIT_KEYS) assert.ok(!p.kit[k] || s.KIT_TABLES[k][p.kit[k]], `${name} kit.${k}`);
    assert.ok(s.COW_TYPES[p.cowType] && s.LEAD_TYPES[p.leadType] && s.KEYS_TYPES[p.keysType] && s.VOX_TYPES[p.voxType] && s.CHORD_MODES[p.chord], name);
    assert.ok(s.ENGINES[p.engine] && s.BASS_TYPES[p.bassType], name);
  }
  const secs = s.fullSections();
  for (const k of ['lead', 'keys', 'vox', 'fx']) assert.ok(secs.some(x => x.layers[k]), 'warstwa ' + k);
  assert.ok(secs.some(x => x.car === 'drift') && secs.some(x => x.car === 'passby') && secs.some(x => x.car === 'start'));
  assert.ok(secs.every(x => s.FX_IN.includes(x.fxIn) && s.FX_OUT.includes(x.fxOut) && s.CAR_SCENES.includes(x.car)));
  assert.ok(secs.some(x => x.fxIn === 'impact') && secs.some(x => x.fxOut === 'roll'));
});

test('sceny auta: obroty skończone i w sensownym zakresie dla każdej sceny', () => {
  const s = load(), G = { P: s.P };
  for (const scene of s.CAR_SCENES) for (const bars of [1, 2, 4, 8]) for (const kind of ['intro', 'build', 'drop', 'break', 'outro']) {
    const sc = s.carScene(G, { kind, bars, car: scene });
    assert.ok(sc.len > 0 && Number.isFinite(sc.len), `${scene}/${kind}/${bars} len`);
    for (let i = 0; i <= 20; i++) {
      const q = sc.fn(sc.len * i / 20);
      assert.ok(Number.isFinite(q.rpm) && q.rpm >= 50 && q.rpm <= 9500, `${scene}/${kind}/${bars} rpm ${q.rpm}`);
      assert.ok(Number.isFinite(q.amp) && q.amp >= 0 && q.amp <= 1.6, `${scene}/${kind}/${bars} amp ${q.amp}`);
    }
  }
});

test('sceny auta: auto wybiera scenę według rodzaju sekcji, drift i passby mają zdarzenia', () => {
  const s = load(), G = { P: s.P };
  const a = s.carScene(G, { kind: 'build', bars: 4, car: 'auto' }), b = s.carScene(G, { kind: 'build', bars: 4, car: 'pull' });
  assert.equal(a.len, b.len); assert.equal(a.blow.length, b.blow.length);
  const d = s.carScene(G, { kind: 'drop', bars: 4, car: 'drift' });
  assert.ok(d.blow.length >= 4 && d.pops.length >= 8 && d.calls.length >= 1, 'drift: blow-off co takt, strzały i pisk opon');
  const st = s.carScene(G, { kind: 'intro', bars: 4, car: 'start' });
  assert.ok(st.fn(0).rpm < 300, 'rozruch zaczyna od niskich obrotów rozrusznika');
});
