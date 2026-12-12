'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, plain } = require('./load');

/* atrapa AudioParam: zapisuje wywołania */
const param = () => { const calls = []; const f = n => (...a) => calls.push([n, ...a]); return { calls, setValueAtTime: f('set'), linearRampToValueAtTime: f('ramp'), cancelScheduledValues: f('cancel') }; };
const fakeG = P => ({ P, aLP: { frequency: param() }, aHP: { frequency: param() }, aVol: { gain: param() }, aVolt: { bass: { gain: param() }, drums: { gain: param() }, cow: { gain: param() }, car: { gain: param() }, atm: { gain: param() } }, aLPt: { bass: { frequency: param() }, drums: { frequency: param() }, cow: { frequency: param() }, car: { frequency: param() }, atm: { frequency: param() } } });
/* podmienia instrumenty na rejestrujące wywołania */
function spy(s) {
  const log = []; for (const k of ['kick', 'clap', 'hat', 'bass', 'cow']) s.V[k] = (G, t, ...a) => log.push({ k, t, a });
  return log;
}
const ref = (bar, step, kind = 'drop', bars = 8) => ({ bar, step, gbar: bar, sec: { kind, bars } });

test('perkusja: głośność kroku przechodzi do instrumentów, zera nie grają', () => {
  const s = load(), log = spy(s), P = s.P; P.hatRoll = false;
  const pat = s.emptyPattern(2, 'A'); pat.kick[0] = 1; pat.kick[5] = .35; pat.clap[4] = .65; pat.hat[2] = 1; pat.hat[3] = 0; pat.ohat[6] = 1;
  const G = { P, vf: 1 };
  for (let i = 0; i < 16; i++) s.patternDrums(G, i, ref(0, i), i, pat);
  const kicks = log.filter(x => x.k === 'kick'); assert.deepEqual(plain(kicks.map(x => [x.t, x.a[0]])), [[0, 1], [5, .35]]);
  assert.equal(log.filter(x => x.k === 'clap').length, 1); assert.ok(Math.abs(log.find(x => x.k === 'clap').a[0] - .75 * .65) < 1e-9);
  const hats = log.filter(x => x.k === 'hat'); assert.ok(hats.some(h => h.t === 2) && !hats.some(h => h.t === 3));
});

test('wzory o różnej długości: indeks kroku liczony modulo długość wzoru', () => {
  const s = load(), log = spy(s), P = s.P; P.hatRoll = false;
  const pat = s.emptyPattern(4, 'A'); pat.kick[0] = 1; pat.kick[16 * 3 + 5] = 1;     // takt 1 krok 1 oraz takt 4 krok 6
  const G = { P, vf: 1 }, hits = [];
  for (let bar = 0; bar < 8; bar++) for (let st = 0; st < 16; st++) { log.length = 0; s.patternDrums(G, 0, ref(bar, st), bar * 16 + st, pat); if (log.some(x => x.k === 'kick')) hits.push([bar, st]); }
  assert.deepEqual(hits, [[0, 0], [3, 5], [4, 0], [7, 5]], 'wzór 4-taktowy zapętla się co 4 takty');
  const one = s.emptyPattern(1, 'B'); one.kick[2] = 1; hits.length = 0;
  for (let bar = 0; bar < 3; bar++) for (let st = 0; st < 16; st++) { log.length = 0; s.patternDrums(G, 0, ref(bar, st), 0, one); if (log.some(x => x.k === 'kick')) hits.push([bar, st]); }
  assert.deepEqual(hits, [[0, 2], [1, 2], [2, 2]], 'wzór 1-taktowy powtarza się co takt');
});

test('bas i cowbell: nuta trwa do następnej w obrębie taktu, głośność z humanizacji', () => {
  const s = load(), log = spy(s), P = s.P; P.fill = false;
  const pat = s.emptyPattern(2, 'A'); pat.bass[0] = 0; pat.bass[4] = 1; pat.bass[16 + 2] = 3; pat.cow[16 + 1] = 25;
  const G = { P, vf: .9 };
  for (let bar = 0; bar < 2; bar++) for (let st = 0; st < 16; st++) { s.bassStep(G, bar * 16 + st, ref(bar, st), pat); s.cowStep(G, bar * 16 + st, ref(bar, st), pat); }
  const b = log.filter(x => x.k === 'bass'); assert.equal(b.length, 3);
  const sl = 60 / P.bpm / 4; assert.ok(Math.abs(b[0].a[1] - 4 * sl * .98) < 1e-9, 'pierwsza nuta trwa 4 kroki');
  assert.ok(Math.abs(b[2].a[1] - 14 * sl * .98) < 1e-9, 'ostatnia do końca taktu');
  assert.equal(b[0].a[2], .9, 'głośność przekazana do basu');
  assert.deepEqual(plain(log.filter(x => x.k === 'cow').map(x => x.a[0])), [25]);
});

test('fill basu w ostatnim takcie dropu zastępuje wzór dwiema długimi nutami', () => {
  const s = load(), log = spy(s), P = s.P; P.fill = true;
  const pat = s.defaultPattern('A'), G = { P, vf: 1 };
  for (let st = 0; st < 16; st++) s.bassStep(G, st, ref(7, st, 'drop', 8), pat);
  assert.deepEqual(plain(log.filter(x => x.k === 'bass').map(x => x.a[0])), [0, -2]);
});

test('groove: swing przesuwa tylko nieparzyste szesnastki, humanizacja jest deterministyczna', () => {
  const s = load(), P = s.P, sl = 60 / P.bpm / 4;
  P.swing = 0; P.humanize = 0;
  assert.equal(s.grooveTime(P, 10, { step: 1 }, 1), 10);
  P.swing = 100;
  assert.equal(s.grooveTime(P, 10, { step: 2 }, 2), 10, 'parzysta bez zmian');
  assert.ok(Math.abs(s.grooveTime(P, 10, { step: 1 }, 1) - (10 + .45 * sl)) < 1e-9);
  P.swing = 0; P.humanize = 100;
  const a = s.grooveTime(P, 10, { step: 0 }, 5), b = s.grooveTime(P, 10, { step: 0 }, 5), c = s.grooveTime(P, 10, { step: 0 }, 6);
  assert.equal(a, b); assert.notEqual(a, c); assert.ok(Math.abs(a - 10) <= .0121, 'rozrzut ≤ 12 ms');
  assert.ok(s.grooveTime(P, 0, { step: 0 }, 5) >= 0, 'czas nie schodzi poniżej zera');
});

test('automatyka: raz na uderzenie planuje rampę od wartości bieżącej do następnej', () => {
  const s = load(), P = s.P, G = fakeG(P), beat = 60 / P.bpm;
  P.auto = [{ param: 'mlp', points: [[0, 0], [4, 1]] }, { param: 'vol:bass', points: [[0, 1], [8, 0]] }];
  s.scheduleAutomation(G, 3, { gbar: 1, step: 0 });                   // takt 1, początek: wartość 0.25, za uderzenie 0.3125
  const calls = G.aLP.frequency.calls; assert.equal(calls.length, 2);
  assert.deepEqual(plain(calls[0]), ['set', s.autoMap('mlp', .25), 3]);
  assert.equal(calls[1][0], 'ramp'); assert.ok(Math.abs(calls[1][1] - s.autoMap('mlp', .3125)) < 1e-9); assert.ok(Math.abs(calls[1][2] - (3 + beat)) < 1e-9);
  assert.equal(G.aVolt.bass.gain.calls.length, 2, 'druga ścieżka też');
  assert.equal(G.aHP.frequency.calls.length, 0, 'nieużywane parametry nietknięte');
});

test('automatyka: pusta lista nic nie planuje, autoTarget wskazuje właściwy węzeł', () => {
  const s = load(), P = s.P, G = fakeG(P); P.auto = [];
  s.scheduleAutomation(G, 0, { gbar: 0, step: 0 }); assert.equal(G.aLP.frequency.calls.length, 0);
  assert.equal(s.autoTarget(G, 'mlp'), G.aLP.frequency); assert.equal(s.autoTarget(G, 'mhp'), G.aHP.frequency); assert.equal(s.autoTarget(G, 'mvol'), G.aVol.gain);
  assert.equal(s.autoTarget(G, 'vol:cow'), G.aVolt.cow.gain); assert.equal(s.autoTarget(G, 'lp:car'), G.aLPt.car.frequency);
});

test('silniki i rodzaje 808: kompletne tabele parametrów', () => {
  const s = load();
  for (const k of ['i4', 'rotary', 'v12', 'v6', 'v8']) assert.ok(s.ENGINES[k], 'silnik z v2/v3 zostaje: ' + k);
  assert.ok(Object.keys(s.ENGINES).length >= 17);
  for (const [k, e] of Object.entries(s.ENGINES)) { for (const f of ['div', 'low', 'roll', 'rasp', 'turbo', 'drive']) assert.ok(Number.isFinite(e[f]) && e[f] >= 0, `${k}.${f}`); assert.ok(e.div > 0, k); }
  assert.equal(s.ENGINES.v6.div, 20, 'V6 zachowuje dawne f0 = obroty / 20');
  for (const [k, b] of Object.entries(s.BASS_TYPES)) for (const f of ['grit', 'decay', 'punch', 'saw']) assert.ok(Number.isFinite(b[f]), `${k}.${f}`);
  assert.deepEqual(plain(s.BASS_TYPES.classic), { grit: 1, decay: 1, punch: 0, saw: 0, fm: 0 }, 'domyślny 808 brzmi jak w v2');
});
