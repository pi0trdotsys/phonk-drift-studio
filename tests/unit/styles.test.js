'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./load');

const LIBS = { cow: 'cp', lead: 'lp', keys: 'kp', vox: 'vp' };

test('biblioteki wzorów cowbella, leadu, klawiszy i wokalu: poprawne dane, unikalne id i różne linie', () => {
  const s = load();
  const min = { cow: 12, lead: 10, keys: 8, vox: 8 };
  for (const key of Object.keys(LIBS)) {
    const lib = s.NOTE_LIBS[key], ids = new Set(), seen = new Map(), [lo, hi] = s.RANGE[key];
    assert.ok(lib.length >= min[key], `${key}: ${lib.length} wzorów`);
    for (const b of lib) {
      assert.ok(!ids.has(b.id), `${key}: powtórzony id ${b.id}`); ids.add(b.id);
      assert.ok(s.BP_GROUPS.includes(b.group), `${key}.${b.id}: grupa`);
      assert.ok(b.notes.length === 16 || b.notes.length === 32, `${key}.${b.id}: długość`);
      const n = b.notes.filter(x => x !== null);
      assert.ok(n.length >= 2, `${key}.${b.id}: za mało nut`);
      assert.ok(n.every(x => Number.isInteger(x) && x >= lo && x <= hi), `${key}.${b.id}: nuta poza zakresem ${lo}..${hi}`);
      const sig = JSON.stringify(b.notes); assert.ok(!seen.has(sig), `${key}.${b.id} jest kopią ${seen.get(sig)}`); seen.set(sig, b.id);
    }
    for (const g of s.BP_GROUPS) assert.ok(lib.some(b => b.group === g), `${key}: brak wzorów w grupie ${g}`);
  }
});

test('wzór nut nadpisuje tylko jeden rząd, przyciąga do skali i powtarza się na dłuższych wzorach', () => {
  const s = load();
  for (const [key, lib] of Object.entries(s.NOTE_LIBS)) {
    assert.equal(s.applyNotePattern(s.emptyPattern(2, 'A'), key, 'nie-ma-takiego', 'phrygian'), false);
    for (const scale of Object.keys(s.SCALES)) for (const b of lib) {
      const p = s.emptyPattern(2, 'B'); assert.equal(s.applyNotePattern(p, key, b.id, scale), true);
      const allowed = s.scaleRows(scale, key);
      assert.ok(p[key].every(n => n === null || allowed.includes(n)), `${key}.${b.id} w skali ${scale}`);
      assert.equal(p[key].filter(n => n !== null).length, b.notes.filter(n => n !== null).length * (32 / b.notes.length), `${key}.${b.id}: rytm`);
    }
  }
  const p = s.defaultPattern('A'); p.bars = 2; const others = JSON.stringify([p.kick, p.bass, p.hat]);
  s.applyNotePattern(p, 'lead', 'hook', 'phrygian');
  assert.equal(JSON.stringify([p.kick, p.bass, p.hat]), others, 'inne rzędy bez zmian');
  assert.equal(p.lead.length, 32); assert.equal(p.lead[0], 31);
  const q = s.emptyPattern(4, 'C'); s.applyNotePattern(q, 'cow', 'tresillo', 'minor');
  assert.equal(q.cow.length, 64); assert.deepEqual(q.cow.slice(0, 16), q.cow.slice(16, 32)); assert.deepEqual(q.cow.slice(0, 32), q.cow.slice(32));
  assert.deepEqual(Array.from(s.cleanPattern(q, 4).cow), Array.from(q.cow), 'cleanPattern akceptuje wynik');
});

test('style: wszystkie odwołania istnieją, wartości są w zakresach aplikacji', () => {
  const s = load(), ids = new Set();
  assert.ok(s.STYLES.length >= 12);
  const tables = { bassType: s.BASS_TYPES, cowType: s.COW_TYPES, leadType: s.LEAD_TYPES, keysType: s.KEYS_TYPES, voxType: s.VOX_TYPES, chord: s.CHORD_MODES };
  for (const st of s.STYLES) {
    assert.ok(!ids.has(st.id), 'powtórzony styl ' + st.id); ids.add(st.id);
    assert.ok(s.BP_GROUPS.includes(st.group), st.id + ': grupa');
    assert.ok(st.bpm >= 90 && st.bpm <= 190, `${st.id}: tempo ${st.bpm} poza zakresem pola Tempo`);
    assert.ok(st.scale in s.SCALES, st.id + ': skala'); assert.ok(st.engine in s.ENGINES, st.id + ': silnik');
    for (const [k, v] of Object.entries(st.kit)) assert.ok(v in s.KIT_TABLES[k], `${st.id}: ${k} ${v}`);
    for (const [k, tab] of Object.entries(tables)) assert.ok(st[k] in tab, `${st.id}: ${k} ${st[k]}`);
    assert.ok(st.car === null || (s.CAR_SCENES.includes(st.car) && st.car !== 'auto'), st.id + ': scena auta');
    assert.ok(st.swing >= 0 && st.swing <= 100 && st.humanize >= 0 && st.humanize <= 100, st.id + ': swing/humanize');
    assert.ok(s.drumPatternById(st.drum), `${st.id}: wzór perkusji ${st.drum}`);
    assert.ok(s.bassPatternById(st.bass), `${st.id}: wzór basu ${st.bass}`);
    for (const k of ['cow', 'lead', 'keys', 'vox']) assert.ok(st[k] === null || s.NOTE_LIBS[k].some(b => b.id === st[k]), `${st.id}: wzór ${k} ${st[k]}`);
  }
  assert.equal(new Set(s.STYLES.map(x => `${x.bpm}|${x.engine}|${x.drum}`)).size, s.STYLES.length, 'style różnią się od siebie');
});

test('applyStyle ustawia projekt spójnie, włącza warstwy i daje się znormalizować', () => {
  const s = load();
  assert.equal(s.applyStyle(structuredClone(s.DEFAULT), 'nie-ma'), false);
  for (const st of s.STYLES) {
    const P = structuredClone(s.DEFAULT); assert.equal(s.applyStyle(P, st.id), true);
    assert.equal(P.bpm, st.bpm); assert.equal(P.scale, st.scale); assert.equal(P.engine, st.engine); assert.equal(P.bassType, st.bassType);
    assert.equal(JSON.stringify(plainKit(P.kit)), JSON.stringify(st.kit));
    for (const p of P.patterns) {
      assert.ok(p.kick.some(v => v > 0) && p.bass.some(n => n !== null), st.id + ': perkusja i bas');
      for (const k of ['cow', 'lead', 'keys', 'vox']) assert.equal(p[k].some(n => n !== null), !!st[k], `${st.id}: ${k}`);
      assert.ok(p.hatR.every((v, i) => v === 0 || p.hat[i] > 0), st.id + ': roll tylko na zagranym hi-hacie');
    }
    for (const sec of P.sections) {
      if (sec.kind === 'drop') { assert.equal(sec.car, st.car || 'auto'); if (st.car) assert.equal(sec.layers.car, 1); for (const k of ['lead', 'keys', 'vox']) if (st[k]) assert.equal(sec.layers[k], 1, `${st.id}: warstwa ${k} w dropie`); }
    }
    const n = s.normalize(JSON.parse(JSON.stringify(P)));
    assert.equal(n.bpm, st.bpm); assert.equal(n.patterns.length, P.patterns.length);
    assert.deepEqual(Array.from(n.patterns[0].hatR), Array.from(P.patterns[0].hatR), st.id + ': roll przeżywa normalizację');
  }
  function plainKit(k) { return { kick: k.kick, snare: k.snare, clap: k.clap, hat: k.hat, perc: k.perc }; }
});

test('rolle hi-hatów: model, czyszczenie danych, migracja i odtwarzanie', () => {
  const s = load(), P = s.P; P.hatRoll = false;
  assert.deepEqual(Array.from(s.RATCHETS), [0, 2, 3, 4, 6]);
  const e = s.emptyPattern(2, 'A'); assert.equal(e.hatR.length, 32); assert.ok(e.hatR.every(v => v === 0));
  const src = JSON.parse(JSON.stringify(e)); src.hatR[1] = 3; src.hatR[2] = 5; src.hatR[3] = -2; src.hatR[4] = 'x'; src.hatR[5] = 6;
  const c = s.cleanPattern(src, 'A'); assert.deepEqual([c.hatR[1], c.hatR[2], c.hatR[3], c.hatR[4], c.hatR[5]], [3, 0, 0, 0, 6]);
  const old = JSON.parse(JSON.stringify(e)); delete old.hatR; assert.ok(s.cleanPattern(old, 'A').hatR.every(v => v === 0), 'stary wzór bez rolli');
  const r = s.emptyPattern(1, 'B'); r.hatR[7] = 4; s.resizePattern(r, 4); assert.equal(r.hatR.length, 64); assert.equal(r.hatR[7 + 48], 4, 'roll powtarza się z wzorem');
  /* odtwarzanie: roll n=3 to trzy uderzenia równo rozłożone w kroku, krok bez rolla to jedno */
  const log = []; s.V.hat = (G, t, v, open, pan) => log.push({ t, v, open, pan });
  const pat = s.emptyPattern(1, 'P'); pat.hat[4] = 1; pat.hatR[4] = 3; pat.hat[8] = 1;
  const G = { P, vf: 1 }, sl = s.beatOf(P) / 4, ref = (step) => ({ bar: 0, step, gbar: 0, sec: { kind: 'intro', bars: 4 } });
  const play = step => { log.length = 0; s.patternDrums(G, 10, ref(step), 0, pat); return log.slice(); };
  let hits = []; for (let sd = 0; sd < 40 && hits.length < 3; sd++) { P.seed = sd; hits = play(4); }     // seed bez losowego wypadnięcia hi-hata
  assert.equal(hits.length, 3); assert.ok(Math.abs(hits[1].t - (10 + sl / 3)) < 1e-9 && Math.abs(hits[2].t - (10 + 2 * sl / 3)) < 1e-9);
  assert.ok(hits[0].v > hits[1].v, 'pierwsze uderzenie akcentowane');
  let one = []; for (let sd = 0; sd < 40 && one.length < 1; sd++) { P.seed = sd; one = play(8); }
  assert.equal(one.length, 1);
  pat.hat[4] = 0; for (let sd = 0; sd < 5; sd++) { P.seed = sd; assert.equal(play(4).length, 0, 'roll bez zagranego hi-hata nic nie gra'); }
});

test('style, biblioteki i rolle mają teksty po polsku i angielsku', () => {
  for (const lang of ['pl', 'en']) {
    const s = load(); s.setLang(lang);
    const need = ['lbl.style', 'style.choose', 'tip.style', 'msg.style', 'np.tip', 'msg.np', 'seq.rollmode', 'tip.rollmode', 'seq.roll', ...Object.values(LIBS).map(p => p + '.label')];
    for (const st of s.STYLES) need.push('st.' + st.id);
    for (const [key, pre] of Object.entries(LIBS)) for (const b of s.NOTE_LIBS[key]) need.push(pre + '.' + b.id);
    for (const k of need) assert.notEqual(s.t(k), k, `${lang}: ${k}`);
  }
});
