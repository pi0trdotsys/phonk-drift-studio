'use strict';
/* ====================================================== stan projektu */
const KINDS = { intro: 'Intro', build: 'Build-up', drop: 'Drop', break: 'Przerwa', outro: 'Outro' };
const KIND_INFO = {
  intro: 'Cicho i groźnie: bieg jałowy, drone, bicie serca, szepty i dwa „gazy" na końcu.',
  build: 'Narastanie: auto przyspiesza z przerzutkami, rośnie riser, perkusja robi rolkę. Ostatni beat zostaje pusty.',
  drop: 'Uderzenie: gra Twój wzór (kick, clap, hi-haty, 808, cowbell). Na początku crash.',
  break: 'Oddech: cichy silnik, pisk opon, szepty. Napięcie bez perkusji.',
  outro: 'Auto odjeżdża z efektem Dopplera, a utwór wygasa.',
};
const TRK = [
  { id: 'drums', name: 'Bębny' }, { id: 'bass', name: '808' }, { id: 'cow', name: 'Cowbell' },
  { id: 'car', name: 'Auto' }, { id: 'atm', name: 'Klimat' },
];
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const LY = (d, b, c, a, m) => ({ drums: d, bass: b, cow: c, car: a, atm: m });
const BASE = { drums: .6, bass: .5, cow: 1.4, car: .8, atm: .25, master: .9 };

function defaultPattern() {
  const set = idx => arr(32, i => idx.includes(i) ? 1 : 0);
  const bass = arr(32, () => null), cow = arr(32, () => null);
  [[0, 0], [6, 0], [8, 1], [12, 0], [16, 0], [22, 0], [24, 3], [28, 1]].forEach(([s, n]) => bass[s] = n);
  [[0, 24], [3, 24], [6, 25], [8, 24], [11, 24], [14, 27], [16, 24], [19, 24], [22, 25], [24, 22], [27, 25], [30, 24]].forEach(([s, n]) => cow[s] = n);
  return { kick: set([0, 7, 10, 16, 19, 23, 26]), clap: set([4, 12, 20, 28]), hat: arr(32, () => 1), ohat: set([30]), bass, cow };
}
function emptyPattern() {
  return { kick: arr(32, () => 0), clap: arr(32, () => 0), hat: arr(32, () => 0), ohat: arr(32, () => 0), bass: arr(32, () => null), cow: arr(32, () => null) };
}
function defaultSections() {
  return [
    { name: 'Intro', kind: 'intro', bars: 4, layers: LY(0, 0, 0, 1, 1) },
    { name: 'Build-up', kind: 'build', bars: 4, layers: LY(1, 0, 0, 1, 1) },
    { name: 'Drop 1', kind: 'drop', bars: 8, layers: LY(1, 1, 1, 0, 1) },
    { name: 'Przerwa', kind: 'break', bars: 4, layers: LY(0, 0, 1, 1, 1) },
    { name: 'Build-up 2', kind: 'build', bars: 2, layers: LY(1, 0, 0, 1, 1) },
    { name: 'Drop 2', kind: 'drop', bars: 8, layers: LY(1, 1, 1, 0, 1) },
    { name: 'Outro', kind: 'outro', bars: 2, layers: LY(0, 0, 0, 1, 1) },
  ];
}
const zero5 = v => ({ drums: v, bass: v, cow: v, car: v, atm: v });
const DEFAULT = {
  name: 'Bez tytułu', bpm: 140, transpose: 0, seed: 666, loop: 'song', fill: true, hatRoll: true,
  mixdb: { ...zero5(0), master: 0 }, pan: zero5(0), mute: zero5(false), solo: zero5(false),
  k: { bassDecay: 1.1, bassDrive: 1, bassGlide: 1, cowDelay: .55, cowVerb: .7, sc: .75, unsettle: 1, drive: 1.1 },
  pat: defaultPattern(), sections: defaultSections(),
};
const PRESETS = {
  'Dark Drift (140)': { bpm: 140, transpose: 0, seed: 666, k: {}, pattern: 'default' },
  'Midnight Memphis (130)': { bpm: 130, transpose: 1, seed: 13, k: { cowVerb: 1.1, unsettle: 1.5, drive: 1.3, bassDecay: 1.5 }, pattern: 13 },
  'Touge Run (150)': { bpm: 150, transpose: -3, seed: 42, k: { cowDelay: .8, sc: .9, bassDecay: .8 }, pattern: 42 },
  'Graveyard Shift (135)': { bpm: 135, transpose: 3, seed: 7, k: { unsettle: 2, cowVerb: 1.3, bassGlide: .6 }, pattern: 7 },
};

/* walidacja i uzupełnianie brakujących pól (stare lub ręcznie edytowane projekty) */
function normalize(s) {
  const d = structuredClone(DEFAULT);
  if (!s || typeof s !== 'object') return d;
  const out = d;
  for (const k of ['name', 'bpm', 'transpose', 'seed', 'loop', 'fill', 'hatRoll']) if (s[k] !== undefined) out[k] = s[k];
  for (const k of ['mixdb', 'pan', 'mute', 'solo', 'k']) if (s[k] && typeof s[k] === 'object') Object.assign(out[k], s[k]);
  if (s.pat && ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow'].every(k => Array.isArray(s.pat[k]) && s.pat[k].length === 32)) out.pat = s.pat;
  if (Array.isArray(s.sections) && s.sections.length && s.sections.every(x => KINDS[x.kind] && x.bars >= 1 && x.layers)) {
    out.sections = s.sections.map(x => ({ name: String(x.name || KINDS[x.kind]).slice(0, 24), kind: x.kind, bars: Math.min(32, Math.round(x.bars)), layers: { ...LY(0, 0, 0, 0, 0), ...x.layers } }));
  }
  out.bpm = Math.min(190, Math.max(90, +out.bpm || 140));
  out.transpose = Math.min(6, Math.max(-6, Math.round(+out.transpose || 0)));
  if (!['song', 'section', 'off'].includes(out.loop)) out.loop = 'song';
  return out;
}

const STORE = 'phonkStudio.v2';
function loadStored() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
const P = normalize(loadStored());
function replaceState(n) { const f = normalize(n); for (const k of Object.keys(P)) delete P[k]; Object.assign(P, structuredClone(f)); }
function save() { try { localStorage.setItem(STORE, JSON.stringify(P)); } catch (e) { /* brak dostępu do storage */ } if (typeof tutOnChange === 'function') tutOnChange(); }

/* cofnij / ponów */
const hist = { u: [], r: [] };
function snap() { hist.u.push(JSON.stringify(P)); if (hist.u.length > 80) hist.u.shift(); hist.r.length = 0; }
function undo() { if (!hist.u.length) return false; hist.r.push(JSON.stringify(P)); replaceState(JSON.parse(hist.u.pop())); save(); return true; }
function redo() { if (!hist.r.length) return false; hist.u.push(JSON.stringify(P)); replaceState(JSON.parse(hist.r.pop())); save(); return true; }

/* pomocnicze */
const beatOf = p => 60 / p.bpm;
function layout(p) {
  let b = 0;
  return p.sections.map((s, i) => { const o = { ...s, si: i, startBar: b }; b += s.bars; return o; });
}
const totalBars = p => p.sections.reduce((a, s) => a + s.bars, 0);
function busGain(p, n) {
  const db = p.mixdb[n], g = db <= -47.9 ? 0 : BASE[n] * Math.pow(10, db / 20);
  if (n === 'master') return g;
  const anySolo = TRK.some(t => p.solo[t.id]);
  return (p.mute[n] || (anySolo && !p.solo[n])) ? 0 : g;
}

/* losowy wzór (skala frygijska, nacisk na prymę i półton) */
function randomPattern(seed) {
  const r = mulberry(seed), pick = a => a[Math.floor(r() * a.length)], pt = emptyPattern();
  pt.hat = arr(32, () => 1);
  for (let b = 0; b < 2; b++) {
    const o = b * 16; pt.kick[o] = 1;
    const pool = [3, 6, 7, 10, 11, 14]; for (let i = 0; i < 2 + (r() < .5 ? 1 : 0); i++) pt.kick[o + pick(pool)] = 1;
    pt.clap[o + 4] = pt.clap[o + 12] = 1;
    if (r() < .6) pt.ohat[o + pick([6, 14])] = 1;
    const spots = [0, ...[3, 6, 8, 10, 12, 14].filter(() => r() < .45)], W = [0, 0, 0, 1, 1, 3, 3, -2, 8];
    spots.forEach((s, i) => pt.bass[o + s] = i === 0 ? 0 : pick(W));
    [0, 3, 6, 8, 11, 14].filter((s, i) => i === 0 || r() < .85).forEach(s => pt.cow[o + s] = pick([24, 24, 24, 25, 25, 27, 22, 29]));
  }
  return pt;
}
