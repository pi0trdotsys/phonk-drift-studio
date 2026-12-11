'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, read } = require('./load');

const loadAll = () => load(['audio.js', 'state.js', 'tutorial.js']);
const failing = s => [...s.qualityChecks().filter(c => !c.ok).map(c => c.title)];

test('domyślny projekt przechodzi wszystkie kontrole jakości', () => {
  const s = loadAll();
  assert.deepEqual(failing(s), [], 'domyślny projekt powinien być bez zastrzeżeń');
  assert.equal(s.qualityChecks().length, 16);
});

test('kontrola jakości wykrywa konkretne błędy', () => {
  const cases = [
    ['tempo poza zakresem', s => { s.P.bpm = 100; }, /Tempo/],
    ['brak clapa', s => { s.P.pat.clap[4] = 0; }, /Clap/],
    ['bas nie od prymy', s => { s.P.pat.bass[0] = 3; }, /prymy/],
    ['za gęsty bas', s => { for (let i = 0; i < 16; i += 2) s.P.pat.bass[i] = 0; }, /808 ma/],
    ['za mało cowbella', s => { s.P.pat.cow = s.P.pat.cow.map(() => null); }, /Cowbell/],
    ['niski niepokój', s => { s.P.k.unsettle = .2; }, /Niepokój/],
    ['sidechain wyłączony', s => { s.P.k.sc = 0; }, /Sidechain/],
    ['wyciszona ścieżka', s => { s.P.mute.drums = true; }, /wyciszona/],
    ['solo', s => { s.P.solo.bass = true; }, /wyciszona/],
    ['master za głośno', s => { s.P.mixdb.master = 3; }, /Master/],
    ['auto w dropie', s => { s.P.sections[2].layers.car = 1; }, /Auto/],
    ['brak outro', s => { s.P.sections.pop(); }, /intro, drop i outro/],
    ['drop bez narastania', s => { s.P.sections[1].kind = 'intro'; }, /poprzedza/],
    ['za krótkie dropy', s => { s.P.sections[2].bars = 2; s.P.sections[5].bars = 2; }, /co najmniej 8/],
    ['za krótki utwór', s => { s.P.bpm = 190; s.P.sections = s.P.sections.slice(0, 3); }, /Długość/],
  ];
  for (const [name, mutate, re] of cases) {
    const s = loadAll(); mutate(s);
    assert.ok(failing(s).some(t => re.test(t)), `${name}: oczekiwano niepowodzenia ${re}, jest: ${failing(s).join(' | ')}`);
  }
});

test('kontrola jakości: bas z prymą (0) liczy się jako nuta', () => {
  const s = loadAll();
  s.P.pat.bass = s.P.pat.bass.map(() => null); s.P.pat.bass[0] = 0; s.P.pat.bass[8] = 0;
  assert.ok(!failing(s).some(t => /808 ma/.test(t)), 'dwie nuty to poprawna liczba');
  s.P.pat.bass[8] = null;
  assert.ok(failing(s).some(t => /808 ma/.test(t)), 'jedna nuta to za mało');
});

test('lekcje: unikalne id, tytuły i opisy, kontrola jakości na końcu', () => {
  const { LESSONS, QC_INDEX } = loadAll();
  assert.equal(LESSONS.length, 11);
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
  assert.equal(QC_INDEX, LESSONS.length - 1); assert.equal(LESSONS[QC_INDEX].id, 'qc');
  for (const l of LESSONS) { assert.ok(l.title, l.id); assert.ok(l.qc || l.body.length > 80, l.id); }
});

test('lekcje: cele podświetlenia istnieją w index.html', () => {
  const html = read('index.html'), { LESSONS } = loadAll();
  for (const l of LESSONS.filter(x => x.target)) {
    const m = /^#([\w-]+)$/.exec(l.target);
    assert.ok(m, `${l.id}: nieobsługiwany selektor ${l.target}`);
    assert.ok(html.includes(`id="${m[1]}"`), `${l.id}: brak ${l.target} w index.html`);
  }
});

test('lekcje: zakładki edytora istnieją w ui.js', () => {
  const ui = read('ui.js'), { LESSONS } = loadAll();
  for (const l of LESSONS.filter(x => x.tab)) assert.ok(ui.includes(`['${l.tab}',`), `${l.id}: nieznana zakładka ${l.tab}`);
});
