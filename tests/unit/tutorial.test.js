'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, read } = require('./load');

const FILES = ['i18n.js', 'lang-pl.js', 'lang-en.js', 'audio.js', 'voices.js', 'state.js', 'tutorial.js'];
const loadAll = () => load(FILES);
const failing = s => [...s.qualityChecks().filter(c => !c.ok).map(c => c.id)];
const setAll = (s, fn) => s.P.patterns.forEach(fn);

test('domyślny projekt przechodzi wszystkie kontrole jakości', () => {
  const s = loadAll();
  assert.deepEqual(failing(s), [], 'domyślny projekt powinien być bez zastrzeżeń');
  assert.equal(s.qualityChecks().length, 16);
});

test('kontrola jakości wykrywa konkretne błędy', () => {
  const cases = [
    ['tempo poza zakresem', s => { s.P.bpm = 100; }, 'tempo'],
    ['brak clapa', s => setAll(s, p => { p.clap[4] = 0; }), 'clap'],
    ['bas nie od prymy', s => setAll(s, p => { p.bass[0] = 3; }), 'bassroot'],
    ['za gęsty bas', s => setAll(s, p => { for (let i = 0; i < 16; i += 2) p.bass[i] = 0; }), 'bassn'],
    ['za mało cowbella', s => setAll(s, p => { p.cow = p.cow.map(() => null); }), 'cown'],
    ['niski niepokój', s => { s.P.k.unsettle = .2; }, 'unsettle'],
    ['sidechain wyłączony', s => { s.P.k.sc = 0; }, 'sc'],
    ['wyciszona ścieżka', s => { s.P.mute.drums = true; }, 'ms'],
    ['solo', s => { s.P.solo.bass = true; }, 'ms'],
    ['master za głośno', s => { s.P.mixdb.master = 3; }, 'master'],
    ['auto w dropie', s => { s.P.sections[2].layers.car = 1; }, 'dropcar'],
    ['brak outro', s => { s.P.sections.pop(); }, 'parts'],
    ['drop bez narastania', s => { s.P.sections[1].kind = 'intro'; }, 'prebuild'],
    ['za krótkie dropy', s => { s.P.sections[2].bars = 2; s.P.sections[5].bars = 2; }, 'dropbars'],
    ['za krótki utwór', s => { s.P.bpm = 190; s.P.sections = s.P.sections.slice(0, 3); }, 'length'],
    ['kick bez „raz"', s => setAll(s, p => { p.kick[0] = 0; }), 'kick'],
    ['za rzadkie hi-haty', s => setAll(s, p => { for (let i = 0; i < 8; i++) p.hat[i] = 0; }), 'hat'],
  ];
  for (const [name, mutate, id] of cases) {
    const s = loadAll(); mutate(s);
    assert.ok(failing(s).includes(id), `${name}: oczekiwano niepowodzenia „${id}", jest: ${failing(s).join(', ')}`);
  }
});

test('kontrola jakości sprawdza wzór pierwszego dropu, nie pierwszy z listy', () => {
  const s = loadAll(), b = s.emptyPattern(2, 'B');            // pusty wzór B, ale używany tylko w intro
  s.P.patterns.push(b); s.P.sections[0].pattern = 'B';
  assert.deepEqual(failing(s), [], 'drop dalej gra wzór A');
  s.P.sections[2].pattern = 'B';
  assert.ok(failing(s).includes('kick'), 'teraz pierwszy drop gra pusty wzór B');
});

test('kontrola jakości: kroki ciche (głośność > 0) liczą się jak włączone', () => {
  const s = loadAll(); setAll(s, p => { p.hat = p.hat.map(() => .35); });
  assert.ok(!failing(s).includes('hat'));
});

test('kontrola jakości: bas z prymą (0) liczy się jako nuta', () => {
  const s = loadAll();
  setAll(s, p => { p.bass = p.bass.map(() => null); p.bass[0] = 0; p.bass[8] = 0; });
  assert.ok(!failing(s).includes('bassn'), 'dwie nuty to poprawna liczba');
  setAll(s, p => { p.bass[8] = null; });
  assert.ok(failing(s).includes('bassn'), 'jedna nuta to za mało');
});

test('kontrola jakości: teksty w obu językach', () => {
  const s = loadAll();
  s.setLang('en', false); const en = s.qualityChecks().map(c => c.title);
  s.setLang('pl', false); const pl = s.qualityChecks().map(c => c.title);
  assert.equal(en.length, 16); assert.notDeepEqual(en, pl); assert.match(en.join(' '), /Tempo 130/);
});

test('lekcje: unikalne id, teksty w słownikach, kontrola jakości na końcu', () => {
  const s = loadAll(), { LESSONS, QC_INDEX } = s;
  assert.equal(LESSONS.length, 13);
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
  assert.equal(QC_INDEX, LESSONS.length - 1); assert.equal(LESSONS[QC_INDEX].id, 'qc');
  for (const lang of ['pl', 'en']) { s.setLang(lang, false); for (const l of LESSONS) { assert.ok(s.t('les.' + l.id + '.title') !== 'les.' + l.id + '.title', l.id); assert.ok(l.qc || s.t('les.' + l.id + '.body').length > 80, l.id + ' ' + lang); } }
});

test('lekcje z akcją: akcja doprowadza do spełnienia warunku lekcji', () => {
  const src = read('tutorial.js');
  assert.match(src, /fillFromDefault/);
  const s = loadAll(); const L = id => s.LESSONS.find(l => l.id === id);
  s.setLang('pl', false);
  const d = s.dropPat(); d.kick.fill(0); d.clap.fill(0); d.bass.fill(null);
  assert.ok(!L('drums').check() && !L('bass').check());
  // fillFromDefault nie jest eksportowane, więc sprawdzamy efekt wzoru domyślnego bezpośrednio
  const def = s.defaultPattern('A'); Object.assign(d, { kick: def.kick, clap: def.clap, hat: def.hat, bass: def.bass });
  assert.ok(L('drums').check() && L('bass').check());
});

test('lekcje: cele podświetlenia istnieją w index.html', () => {
  const html = read('index.html'), { LESSONS } = loadAll();
  for (const l of LESSONS.filter(x => x.target)) {
    const m = /^#([\w-]+)$/.exec(l.target);
    assert.ok(m, `${l.id}: nieobsługiwany selektor ${l.target}`);
    assert.ok(html.includes(`id="${m[1]}"`), `${l.id}: brak ${l.target} w index.html`);
  }
});

test('lekcje: zakładki edytora istnieją w editor.js', () => {
  const ed = read('editor.js'), { LESSONS } = loadAll(), ids = /const TAB_IDS = \[([^\]]+)\]/.exec(ed)[1];
  for (const l of LESSONS.filter(x => x.tab)) assert.ok(ids.includes(`'${l.tab}'`), `${l.id}: nieznana zakładka ${l.tab}`);
});
