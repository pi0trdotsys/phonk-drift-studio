'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./load');

const NEW_ENGINES = ['s2000', 'evo', 'vq35', 'r26b', 'hemi', 'coyote', 'hellcat', 'viper', 'audi5', 's54', 'amgv8', 'f12', 'vr6', 'w16', 'i3'];
const NEW_SCENES = ['limiter', 'launch', 'downshift', 'donut'];
const NEW_VOICES = ['heeltoe', 'horn', 'siren', 'nitro', 'antilag', 'door', 'gearwhine', 'thumpCar'];

test('biblioteka aut: 32 silniki, każda grupa ma kilka, a parametry są w sensownym zakresie', () => {
  const s = load(), ids = Object.keys(s.ENGINES);
  assert.ok(ids.length >= 32, 'silników: ' + ids.length);
  for (const k of NEW_ENGINES) assert.ok(s.ENGINES[k], 'brak silnika ' + k);
  for (const g of s.ENGINE_GROUPS) assert.ok(ids.filter(k => s.ENGINES[k].group === g).length >= 4, 'grupa ' + g);
  for (const k of ids) {
    const e = s.ENGINES[k];
    assert.ok(e.div >= 7 && e.div <= 40, k + ': div');                       // rpm / div = podstawowa częstotliwość zapłonów
    for (const f of ['low', 'roll', 'rasp', 'turbo', 'drive', 'odd', 'hi', 'vtec', 'vtecAmt', 'pops']) assert.ok(Number.isFinite(e[f]) && e[f] >= 0, `${k}.${f}`);
    assert.ok(e.roll > 0 && e.drive > 0, k);
    assert.ok(e.sc === undefined || (e.sc > 0 && e.sc <= 4), k + ': kompresor');
  }
  assert.ok(s.ENGINES.hellcat.sc > 0, 'Hellcat ma wycie kompresora');
  assert.equal(s.ENGINES.i3.div, 40, 'trzy cylindry: dzielnik 40');
  assert.equal(s.ENGINES.audi5.div, 24, 'pięć cylindrów: dzielnik 24');
  assert.ok(s.ENGINES.s2000.vtec > 4000 && s.ENGINES.s2000.vtecAmt > 0, 'S2000 ma przełączenie VTEC');
});

test('nowe sceny auta: skończone obroty, sensowna długość, zdarzenia i brak scen duplikujących się', () => {
  const s = load(), G = { P: s.P };
  for (const k of NEW_SCENES) assert.ok(s.CAR_SCENES.includes(k), 'CAR_SCENES: ' + k);
  assert.equal(new Set(s.CAR_SCENES).size, s.CAR_SCENES.length);
  for (const scene of NEW_SCENES) for (const bars of [1, 2, 4, 8]) {
    const sc = s.carScene(G, { kind: 'drop', bars, car: scene });
    assert.ok(sc.len > 0, `${scene}/${bars}`);
    for (const t of sc.pops) assert.ok(Number.isFinite(t) && t >= 0, `${scene}/${bars}: strzał ${t}`);
    for (const [o] of sc.calls) assert.ok(Number.isFinite(o) && o >= 0 && o <= sc.len + .5, `${scene}/${bars}: efekt w ${o}`);
    assert.ok(sc.pops.length <= 60, `${scene}/${bars}: za dużo strzałów (${sc.pops.length}) obciąża renderowanie`);
  }
  const lim = s.carScene(G, { kind: 'drop', bars: 4, car: 'limiter' });
  assert.ok(lim.dt > 0 && lim.dt <= .02, 'ogranicznik potrzebuje gęstej automatyki');
  const rpms = Array.from({ length: 200 }, (_, i) => lim.fn(i * .01).rpm);
  assert.ok(Math.max(...rpms) - Math.min(...rpms) > 250 && Math.min(...rpms) > 7000, 'ogranicznik: obroty odbijają się tuż pod czerwoną linią');
  const la = s.carScene(G, { kind: 'drop', bars: 2, car: 'launch' });
  assert.ok(la.fn(la.len * .2).rpm < 5200 && la.fn(la.len * .95).rpm > 7000, 'launch: najpierw stałe obroty, potem rozpędzanie');
  assert.ok(la.calls.length >= 2, 'launch: antylag i pisk opon');
  const ds = s.carScene(G, { kind: 'drop', bars: 4, car: 'downshift' });
  assert.ok(ds.calls.length >= 2 && ds.pops.length >= 10, 'redukcje: międzygaz i strzały');
  let jumps = 0, prev = ds.fn(0).rpm; for (let i = 1; i < 400; i++) { const r = ds.fn(ds.len * i / 400).rpm; if (r - prev > 800) jumps++; prev = r; }
  assert.ok(jumps >= 2, 'po każdej redukcji obroty skaczą w górę (' + jumps + ')');
  const dn = s.carScene(G, { kind: 'drop', bars: 4, car: 'donut' });
  const pans = Array.from({ length: 100 }, (_, i) => dn.fn(dn.len * i / 100).pan);
  assert.ok(Math.min(...pans) < -.5 && Math.max(...pans) > .5, 'bączek krąży po panoramie');
});

test('nowe głosy aut istnieją i mają nazwy w PL i EN (pady, sceny, silniki)', () => {
  const s = load();
  for (const k of NEW_VOICES) assert.equal(typeof s.V[k], 'function', 'V.' + k);
  const pads = ['limiter', 'launch', 'downshift', 'donut', 'horn', 'siren', 'nitro', 'door', 'gearwhine'];
  for (const lang of ['pl', 'en']) {
    for (const k of pads) { assert.ok(s.DICT[lang]['pad.' + k], `${lang} pad.${k}`); assert.ok(s.DICT[lang]['padtip.' + k], `${lang} padtip.${k}`); }
    for (const k of NEW_SCENES) assert.ok(s.DICT[lang]['scene.' + k], `${lang} scene.${k}`);
    for (const k of NEW_ENGINES) assert.ok(s.DICT[lang]['eng.' + k] && s.DICT[lang]['eng.' + k + '.tip'], `${lang} eng.${k}`);
  }
  const names = NEW_ENGINES.map(k => s.DICT.pl['eng.' + k]);
  assert.equal(new Set(names).size, names.length, 'nazwy silników są unikalne');
});
