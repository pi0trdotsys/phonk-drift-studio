'use strict';
/* ====================================================== stan projektu (v4) */
const KIND_KEYS = ['intro', 'build', 'drop', 'break', 'outro'];
const kindName = k => t('kind.' + k);
const kindInfo = k => t('kindinfo.' + k);
const TRK = [{ id: 'drums' }, { id: 'bass' }, { id: 'cow' }, { id: 'lead' }, { id: 'keys' }, { id: 'vox' }, { id: 'fx' }, { id: 'car' }, { id: 'atm' }];
/* rzędy wzorów: głośność kroku 0..1 (perkusja, efekty auta) albo nuta w półtonach / null (melodie) */
const DRUM_ROWS = ['kick', 'snare', 'clap', 'hat', 'ohat', 'rim', 'shaker', 'perc'];
const CARFX_ROWS = ['blow', 'burble', 'chirp', 'shift'];
const VEL_KEYS = [...DRUM_ROWS, ...CARFX_ROWS];
const NOTE_KEYS = ['bass', 'cow', 'lead', 'keys', 'vox'];
const ROLL_KEYS = ['hatR'];                       // liczba uderzeń hi-hata w kroku (rolle i ratchety): 0 = zwykły krok
const RATCHETS = [0, 2, 3, 4, 6];
const ALL_KEYS = [...VEL_KEYS, ...ROLL_KEYS, ...NOTE_KEYS];
const CORE_KEYS = ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow'];
const trkName = id => t('trk.' + id);
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const LY = (d, b, c, a, m, x = {}) => ({ drums: d, bass: b, cow: c, lead: 0, keys: 0, vox: 0, fx: 0, car: a, atm: m, ...x });
const BASE = { drums: .6, bass: .5, cow: 1.4, lead: .8, keys: .55, vox: .9, fx: .7, car: .8, atm: .25, master: .9 };

/* skale (półtony od tonaci, F = 0) i zakresy edytorów */
const SCALES = {
  phrygian: [0, 1, 3, 5, 7, 8, 10], minor: [0, 2, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11],
  dominant: [0, 1, 4, 5, 7, 8, 10], pentatonic: [0, 3, 5, 7, 10],
};
const RANGE = { bass: [-2, 8], cow: [22, 31], lead: [24, 40], keys: [12, 28], vox: [24, 38] };
const pc = n => ((n % 12) + 12) % 12;
function scaleRows(scale, key) {                 // wiersze piano rolla: od najwyższego do najniższego
  const [lo, hi] = RANGE[key], sc = SCALES[scale] || SCALES.phrygian, rows = [];
  for (let n = hi; n >= lo; n--) if (sc.includes(pc(n))) rows.push(n);
  return rows;
}
function snapToScale(n, scale, key) {
  const rows = scaleRows(scale, key); if (rows.includes(n)) return n;
  return rows.reduce((b, r) => (Math.abs(r - n) < Math.abs(b - n) ? r : b), rows[0]);
}
const PATTERN_BARS = [1, 2, 4, 8];

/* wzory: każdy ma własną długość (1–8 taktów), perkusja ma głośność kroku 0..1 */
function emptyPattern(bars = 2, id = 'A', name = id) {
  const n = bars * 16, p = { id, name, bars };
  for (const k of ALL_KEYS) p[k] = arr(n, () => (NOTE_KEYS.includes(k) ? null : 0));
  return p;
}
function defaultPattern(id = 'A', name = id) {
  const set = idx => arr(32, i => idx.includes(i) ? 1 : 0), p = emptyPattern(2, id, name);
  p.kick = set([0, 7, 10, 16, 19, 23, 26]); p.clap = set([4, 12, 20, 28]); p.hat = arr(32, () => 1); p.ohat = set([30]);
  [[0, 0], [6, 0], [8, 1], [12, 0], [16, 0], [22, 0], [24, 3], [28, 1]].forEach(([s, n]) => p.bass[s] = n);
  [[0, 24], [3, 24], [6, 25], [8, 24], [11, 24], [14, 27], [16, 24], [19, 24], [22, 25], [24, 22], [27, 25], [30, 24]].forEach(([s, n]) => p.cow[s] = n);
  return p;
}
/* biblioteka wzorów perkusji: jedno wywołanie wypełnia rzędy perkusji bieżącego wzoru (bas, cowbell i reszta zostają).
   Zapis kroków: X = pełna głośność, x = 0.75, o = 0.5, - = 0.3 (ghost), . = cisza; wiersz ma 16 (1 takt) lub 32 znaki (2 takty) i jest powtarzany */
const DP_VEL = { X: 1, x: 0.75, o: 0.5, '-': 0.3, '.': 0 };
const DP_GROUPS = ['phonk', 'trap', 'club'];
const dp = (id, group, bpm, rows) => ({ id, group, bpm, rows });
const DRUM_PATTERNS = [
  dp('drift', 'phonk', 140, { kick: 'X......x..x..... X..x...x..x.....', clap: '....X.......X...', hat: 'XoxoXoxoXoxoXoxo', ohat: '..............o. ..............X.' }),
  dp('touge', 'phonk', 150, { kick: 'X..x..X...x..x.. X..x..X..x.x....', clap: '....X.......X...', hat: 'XoxoXoxoXoxoXxXx XoxoXoxoXxXxXxXx', rim: '..............o.' , hatR: '................ ...............3' }),
  dp('memphis', 'phonk', 130, { kick: 'X..x..x.....x...', clap: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.', ohat: '..o...o...o...o.' }),
  dp('halftime', 'phonk', 140, { kick: 'X.......x.x.....', snare: '........X.......', clap: '........X.......', hat: 'XoxoXoxoXoxoXoxo', ohat: '..............X.' }),
  dp('funk', 'phonk', 130, { kick: 'X..X..X...X.X...', clap: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.', perc: 'x..x..x...x.x...' }),
  dp('rave', 'phonk', 145, { kick: 'X.XX..X.X.XX..X.', clap: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.', ohat: '..o...o...o...o.' }),
  dp('roll', 'phonk', 142, { kick: 'X..x......x.x...', clap: '....X.......X...', hat: 'XoxoXoxoXoxoXxXX' , hatR: '...3...3...3...4' }),
  dp('dark', 'phonk', 138, { kick: 'X.....x...x.....', clap: '........X.......', rim: '....o.......o...', hat: 'x.x.x.x.x.x.xxxx' , hatR: '..............3.' }),
  dp('trap', 'trap', 140, { kick: 'X.....X...X.....', snare: '........X.......', hat: 'xoxoxoxoxoxoxoxo', ohat: '..............X.' , hatR: '...............3' }),
  dp('traproll', 'trap', 140, { kick: 'X.....X...X..... X.....X.....X...', snare: '........X.......', hat: 'xoxoxoxoxoxoxoxo xoxoxoxoxoxoXxXx', ohat: '..............X.' , hatR: '.............2.. ........3.3.4.6.' }),
  dp('bounce', 'trap', 145, { kick: 'X.X.....X..X....', snare: '........X.......', clap: '........X.......', hat: 'x-x-x-x-x-x-xoxo' , hatR: '..........3.....' }),
  dp('drill', 'trap', 142, { kick: 'X.....X....X.X.. X..X....X..X....', snare: '........X..x....', hat: 'x-x-x-x-xxxx-xo-', perc: '..............o.' , hatR: '..............4. ..........3.....' }),
  dp('plug', 'trap', 150, { kick: 'X.....x....x....', snare: '........X.......', clap: '........X.......', hat: 'x.x.xxx.x.x.xxx.', shaker: 'o.o.o.o.o.o.o.o.' , hatR: '.....3.......3..' }),
  dp('boombap', 'trap', 90, { kick: 'X.....x...X.X...', snare: '....X..-....X..-', hat: 'x.x.x.x.x.x.x.x.' }),
  dp('lofi', 'trap', 80, { kick: 'X.......x.X.....', snare: '....X.......X...', hat: 'x-x-x-x-x-x-x-x-', shaker: 'o.o.o.o.o.o.o.o.' }),
  dp('house', 'club', 124, { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '.x.x.x.x.x.x.x.x', ohat: '..X...X...X...X.' }),
  dp('techno', 'club', 132, { kick: 'X...X...X...X...', clap: '....X.......X...', ohat: '..X...X...X...X.', shaker: 'xoxoxoxoxoxoxoxo', rim: '.-...-.-..-..-..' }),
  dp('dnb', 'club', 174, { kick: 'X.........X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.', rim: '.......-.-......' }),
  dp('garage', 'club', 130, { kick: 'X.........X.....', snare: '....X.......X.-.', hat: 'x.xx.xx.xx.xx.x.', shaker: '.o.o.o.o.o.o.o.o' }),
  dp('reggaeton', 'club', 95, { kick: 'X...X...X...X...', snare: '...X..X....X..X.', hat: 'x.x.x.x.x.x.x.x.' }),
  dp('breakbeat', 'club', 135, { kick: 'X.X.......X..X..', snare: '....X..-.-..X...', hat: 'x.x.x.x.x.x.x.x.' }),
  dp('dubstep', 'club', 140, { kick: 'X.....X.........', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.', ohat: '..............X.' }),
];
const drumPatternById = id => DRUM_PATTERNS.find(d => d.id === id) || null;
const DP_ROLL = { '.': 0, 2: 2, 3: 3, 4: 4, 6: 6 };
function applyDrumPattern(p, id) {                // nadpisuje tylko rzędy perkusji; zwraca false dla nieznanego wzoru
  const d = drumPatternById(id); if (!d) return false;
  const n = p.bars * 16;
  for (const k of DRUM_ROWS) {
    const src = (d.rows[k] || '.').replace(/\s+/g, '');
    p[k] = arr(n, i => DP_VEL[src[i % src.length]] || 0);
  }
  const rs = (d.rows.hatR || '.').replace(/\s+/g, '');
  p.hatR = arr(n, i => (p.hat[i] > 0 ? DP_ROLL[rs[i % rs.length]] || 0 : 0));
  return true;
}
/* biblioteka wzorów basu 808: nuty w półtonach od tonacji (zakres basu -2..8), '.' = brak nowej nuty (poprzednia trwa do następnej);
   16 (1 takt) lub 32 znaczniki (2 takty), powtarzane na dłuższych wzorach. Przy wczytaniu nuty są przyciągane do bieżącej skali */
const BP_GROUPS = ['phonk', 'trap', 'club'];
const bp = (id, group, rhythm) => ({ id, group, notes: rhythm.trim().split(/\s+/).map(x => (x === '.' ? null : +x)) });
const BASS_PATTERNS = [
  bp('drift', 'phonk', '0 . . . . . 0 . 1 . . . 0 . . .  0 . . . . . 0 . 3 . . . 1 . . .'),
  bp('touge', 'phonk', '0 . . 0 . . 0 . . . 0 . . 3 . .  0 . . 0 . . 0 . . 5 . . 3 . 1 .'),
  bp('memphis', 'phonk', '0 . . 0 . . . . -2 . . . . . 3 .'),
  bp('halftime', 'phonk', '0 . . . . . . . . . . . . . . .  -2 . . . . . . . 0 . . . 3 . . .'),
  bp('funk', 'phonk', '0 . . 0 . . 0 . . . 0 . 0 . . .'),
  bp('rave', 'phonk', '0 . 0 . 0 . 0 . 0 . 0 . -2 . -2 .'),
  bp('gallop', 'phonk', '0 0 . 0 0 . 0 0 . . 3 3 . . 5 .'),
  bp('dark', 'phonk', '0 . . . . . 1 . . . 0 . . . . .  -2 . . . . . 0 . . . 3 . 1 . . .'),
  bp('trap', 'trap', '0 . . . . . 0 . . . 0 . . . . .  0 . . . . . 0 . . . 0 . . . 3 .'),
  bp('climb', 'trap', '0 . . . . . . . 5 . . . 3 . . 0'),
  bp('bounce', 'trap', '0 . 0 . . . . . 3 . . 3 . . . .'),
  bp('drill', 'trap', '0 . . . . . 0 . . . . 0 . -2 . .'),
  bp('plug', 'trap', '0 . . . . . 3 . . . . 5 . . . .'),
  bp('boombap', 'trap', '0 . . . . . 0 . . . 3 . 0 . . .'),
  bp('lofi', 'trap', '0 . . . . . . . 0 . 3 . . . . .'),
  bp('house', 'club', '. . 0 . . . 0 . . . 0 . . . 0 .'),
  bp('techno', 'club', '. 0 0 . . 0 0 . . 0 0 . . 0 0 .'),
  bp('dnb', 'club', '0 . . . . . . . . . 3 . . . 5 .'),
  bp('garage', 'club', '0 . . . . . . 0 . . . . 3 . . .'),
  bp('reggaeton', 'club', '0 . . . . . . 0 . . 0 . . . . .'),
  bp('breakbeat', 'club', '0 . 0 . . . . . . . 0 . . 3 . .'),
  bp('dubstep', 'club', '0 . . . . . . . . . . . 0 . . .  -2 . . . . . . . . . . . 3 . . 5'),
];
const bassPatternById = id => BASS_PATTERNS.find(b => b.id === id) || null;
function applyBassPattern(p, id, scale) {          // nadpisuje tylko rząd basu; zwraca false dla nieznanego wzoru
  const b = bassPatternById(id); if (!b) return false;
  p.bass = arr(p.bars * 16, i => { const n = b.notes[i % b.notes.length]; return n === null ? null : snapToScale(n, scale, 'bass'); });
  return true;
}
/* biblioteki wzorów dla cowbella, leadu, klawiszy i wokalu: zapis "krok:nuta" (nuta w półtonach od tonacji, zakres jak w piano rollu);
   cowbell gra każdą nutę krótko, lead / klawisze / wokal trzymają ją do następnej. Nuty są przyciągane do bieżącej skali */
const nl = (id, group, len, spec) => {
  const notes = Array(len).fill(null);
  spec.trim().split(/\s+/).forEach(x => { const [st, n] = x.split(':').map(Number); notes[st] = n; });
  return { id, group, notes };
};
const COW_PATTERNS = [
  nl('drift', 'phonk', 32, '0:24 3:24 6:25 8:24 11:24 14:27 16:24 19:24 22:25 24:22 27:25 30:24'),
  nl('tresillo', 'phonk', 16, '0:24 3:24 6:24 8:24 11:24 14:24'),
  nl('call', 'phonk', 16, '0:24 2:27 4:25 6:24 10:22 12:24'),
  nl('eighths', 'phonk', 16, '0:24 2:24 4:24 6:24 8:27 10:27 12:25 14:24'),
  nl('sparse', 'phonk', 16, '0:24 6:27 12:25'),
  nl('descend', 'phonk', 16, '0:29 3:27 6:25 8:24 11:22'),
  nl('gallop', 'phonk', 16, '0:24 1:24 3:24 4:24 6:24 7:24 10:25 11:25 14:27'),
  nl('bounce', 'phonk', 16, '0:24 3:27 6:24 9:27 12:24 14:25'),
  nl('offbeat', 'trap', 16, '2:24 6:24 10:24 14:27'),
  nl('triplet', 'trap', 16, '0:24 3:24 5:24 8:24 11:27 13:25'),
  nl('drill', 'trap', 16, '0:24 4:27 7:24 10:25 14:24'),
  nl('house', 'club', 16, '2:24 6:24 10:24 14:24'),
  nl('techno', 'club', 16, '0:24 4:24 8:24 12:24 15:25'),
  nl('reggaeton', 'club', 16, '0:24 3:24 6:24 8:24 10:24 14:24'),
];
const LEAD_PATTERNS = [
  nl('hook', 'phonk', 32, '0:31 4:29 8:27 12:25 16:24 20:25 22:27 24:29 28:27'),
  nl('siren', 'phonk', 32, '0:36 8:34 16:32 24:31'),
  nl('stab', 'phonk', 16, '0:31 3:31 6:29 10:27 13:29'),
  nl('arp', 'phonk', 16, '0:24 2:27 4:29 6:31 8:32 10:31 12:29 14:27'),
  nl('pulse', 'phonk', 16, '0:31 2:31 4:31 6:31 8:29 10:29 12:27 14:27'),
  nl('dark', 'phonk', 16, '0:27 3:25 6:24 10:25 12:27'),
  nl('pluck', 'trap', 16, '0:31 6:29 10:27'),
  nl('bell', 'trap', 16, '0:36 4:34 8:32 11:31 14:29'),
  nl('rave', 'club', 16, '2:31 6:31 10:31 14:34'),
  nl('acid', 'club', 16, '0:24 1:24 3:36 5:24 7:27 8:24 10:36 12:31 14:24'),
];
const KEYS_PATTERNS = [
  nl('pad', 'phonk', 32, '0:12 16:20 28:19'),
  nl('prog', 'phonk', 32, '0:12 8:20 16:22 24:12'),
  nl('long', 'phonk', 32, '0:12 16:15'),
  nl('memphis', 'phonk', 16, '0:12 6:15 12:17'),
  nl('half', 'trap', 16, '0:12 8:15'),
  nl('pluck', 'trap', 16, '0:12 2:12 4:15 6:15 8:17 10:17 12:15 14:12'),
  nl('stabs', 'club', 16, '2:12 6:12 10:12 14:15'),
  nl('house', 'club', 16, '2:12 5:12 10:12 13:15'),
];
const VOX_PATTERNS = [
  nl('hook', 'phonk', 32, '0:31 6:29 12:27 16:31 22:29 28:27'),
  nl('chant', 'phonk', 16, '0:24 6:24 10:27'),
  nl('call', 'phonk', 16, '0:31 3:31 8:29 12:27'),
  nl('long', 'phonk', 16, '0:29 8:27'),
  nl('chops', 'trap', 16, '0:24 2:24 4:27 6:24 8:29 10:27 12:24'),
  nl('adlib', 'trap', 32, '10:29 28:31'),
  nl('rise', 'club', 16, '0:24 4:25 8:27 12:29 14:31'),
  nl('stacc', 'club', 16, '2:31 6:31 10:34 14:31'),
];
const NOTE_LIBS = { bass: BASS_PATTERNS, cow: COW_PATTERNS, lead: LEAD_PATTERNS, keys: KEYS_PATTERNS, vox: VOX_PATTERNS };
function applyNotePattern(p, key, id, scale) {      // nadpisuje tylko jeden rząd nut; false dla nieznanego wzoru
  const lib = NOTE_LIBS[key], b = lib && lib.find(x => x.id === id); if (!b) return false;
  p[key] = arr(p.bars * 16, i => { const n = b.notes[i % b.notes.length]; return n === null ? null : snapToScale(n, scale, key); });
  return true;
}

/* style: jeden wybór ustawia spójnie tempo, skalę, silnik, brzmienia i wzory wszystkich ścieżek oraz scenę auta w dropach */
const sty = (id, group, bpm, scale, engine, kit, ty, pat, extra = {}) => ({ id, group, bpm, scale, engine, kit, ...ty, ...pat, ...extra });
const kit = (kick, snare, clap, hat, perc) => ({ kick, snare, clap, hat, perc });
const STYLES = [
  sty('drift', 'phonk', 140, 'phrygian', 'ae86', kit('punch', 'snap', 'tight', 'metal', 'tom'), { bassType: 'punch', cowType: 'classic', leadType: 'saw', keysType: 'pad', voxType: 'aah', chord: 'triad', swing: 8, humanize: 20 }, { drum: 'drift', bass: 'drift', cow: 'drift', lead: 'hook', keys: 'pad', vox: 'hook' }, { car: 'drift' }),
  sty('touge', 'phonk', 150, 'phrygian', 'sr20', kit('hard', 'snap', 'tight', 'crisp', 'block'), { bassType: 'growl', cowType: 'bright', leadType: 'scream', keysType: 'stab', voxType: 'chop', chord: 'power', swing: 4, humanize: 15 }, { drum: 'touge', bass: 'touge', cow: 'gallop', lead: 'stab', keys: 'stabs', vox: 'chops' }, { car: 'pull' }),
  sty('memphis', 'phonk', 130, 'minor', 'ls3', kit('deep', 'dark', 'classic', 'dark', 'conga'), { bassType: 'sub', cowType: 'dark', leadType: 'sine', keysType: 'organ', voxType: 'ooh', chord: 'seventh', swing: 14, humanize: 25 }, { drum: 'memphis', bass: 'memphis', cow: 'sparse', lead: 'dark', keys: 'memphis', vox: 'long' }, { car: 'cruise' }),
  sty('halftime', 'phonk', 140, 'phrygian', 'rb26', kit('deep', 'dark', 'wide', 'dark', 'tom'), { bassType: 'reese', cowType: 'ring', leadType: 'square', keysType: 'strings', voxType: 'aah', chord: 'triad', swing: 6, humanize: 18 }, { drum: 'halftime', bass: 'halftime', cow: 'descend', lead: 'siren', keys: 'long', vox: 'long' }, { car: 'idle' }),
  sty('funk', 'phonk', 130, 'dominant', 'jz2', kit('punch', 'tight', 'classic', 'crisp', 'conga'), { bassType: 'punch', cowType: 'bright', leadType: 'pluck', keysType: 'epiano', voxType: 'chop', chord: 'seventh', swing: 16, humanize: 22 }, { drum: 'funk', bass: 'funk', cow: 'bounce', lead: 'pulse', keys: 'stabs', vox: 'chops' }, { car: 'cruise' }),
  sty('rave', 'phonk', 145, 'harmonic', 'v10', kit('hard', 'snap', 'wide', 'air', 'tom'), { bassType: 'dist', cowType: 'bell', leadType: 'saw', keysType: 'stab', voxType: 'chop', chord: 'power', swing: 0, humanize: 8 }, { drum: 'rave', bass: 'rave', cow: 'eighths', lead: 'rave', keys: 'stabs', vox: 'stacc' }, { car: 'pull' }),
  sty('dark', 'phonk', 138, 'phrygian', 'b13', kit('punch', 'dark', 'tight', 'dark', 'block'), { bassType: 'dist', cowType: 'dark', leadType: 'sine', keysType: 'strings', voxType: 'ooh', chord: 'sus', swing: 5, humanize: 18 }, { drum: 'dark', bass: 'dark', cow: 'call', lead: 'dark', keys: 'long', vox: 'chant' }, { car: 'idle' }),
  sty('trap', 'trap', 140, 'minor', 'v8flat', kit('deep', 'trap', 'trap', 'crisp', 'tom'), { bassType: 'sub', cowType: 'bell', leadType: 'pluck', keysType: 'pad', voxType: 'chop', chord: 'triad', swing: 0, humanize: 10 }, { drum: 'trap', bass: 'trap', cow: 'offbeat', lead: 'pluck', keys: 'half', vox: 'adlib' }, { car: null }),
  sty('drill', 'trap', 142, 'minor', 'flat6', kit('deep', 'dark', 'classic', 'dark', 'block'), { bassType: 'boom', cowType: 'dark', leadType: 'bell', keysType: 'strings', voxType: 'ooh', chord: 'sus', swing: 0, humanize: 12 }, { drum: 'drill', bass: 'drill', cow: 'drill', lead: 'bell', keys: null, vox: 'adlib' }, { car: null }),
  sty('plug', 'trap', 150, 'pentatonic', 'v6', kit('soft', 'trap', 'wide', 'air', 'bongo'), { bassType: 'fm', cowType: 'bell', leadType: 'pluck', keysType: 'epiano', voxType: 'ooh', chord: 'seventh', swing: 4, humanize: 14 }, { drum: 'plug', bass: 'plug', cow: 'triplet', lead: 'pluck', keys: 'pluck', vox: 'long' }, { car: null }),
  sty('boombap', 'trap', 90, 'minor', 'ls3', kit('soft', 'snap', 'classic', 'dark', 'conga'), { bassType: 'sub', cowType: 'wood', leadType: 'sine', keysType: 'epiano', voxType: 'aah', chord: 'seventh', swing: 20, humanize: 28 }, { drum: 'boombap', bass: 'boombap', cow: 'call', lead: 'dark', keys: 'memphis', vox: 'long' }, { car: null }),
  sty('house', 'club', 124, 'harmonic', 'flat6', kit('punch', 'tight', 'classic', 'crisp', 'conga'), { bassType: 'punch', cowType: 'bright', leadType: 'saw', keysType: 'stab', voxType: 'chop', chord: 'seventh', swing: 0, humanize: 6 }, { drum: 'house', bass: 'house', cow: 'house', lead: 'rave', keys: 'house', vox: 'stacc' }, { car: 'pull' }),
  sty('techno', 'club', 132, 'minor', 'ej20', kit('hard', 'snap', 'tight', 'metal', 'block'), { bassType: 'dist', cowType: 'classic', leadType: 'square', keysType: 'stab', voxType: 'chop', chord: 'power', swing: 0, humanize: 4 }, { drum: 'techno', bass: 'techno', cow: 'techno', lead: 'acid', keys: 'stabs', vox: null }, { car: 'cruise' }),
  sty('dnb', 'club', 174, 'phrygian', 'rotary', kit('hard', 'snap', 'classic', 'crisp', 'tom'), { bassType: 'reese', cowType: 'ring', leadType: 'scream', keysType: 'pad', voxType: 'aah', chord: 'triad', swing: 0, humanize: 6 }, { drum: 'dnb', bass: 'dnb', cow: 'tresillo', lead: 'siren', keys: 'prog', vox: 'rise' }, { car: 'pull' }),
];
const styleById = id => STYLES.find(x => x.id === id) || null;
function applyStyle(P, id) {                         // zmienia projekt w miejscu; false dla nieznanego stylu
  const st = styleById(id); if (!st) return false;
  P.bpm = st.bpm; P.scale = st.scale; P.engine = st.engine; P.kit = { ...P.kit, ...st.kit };
  for (const k of ['bassType', 'cowType', 'leadType', 'keysType', 'voxType', 'chord', 'swing', 'humanize']) P[k] = st[k];
  for (const p of P.patterns) {
    applyDrumPattern(p, st.drum);
    for (const k of NOTE_KEYS) { if (st[k]) applyNotePattern(p, k, st[k], st.scale); else p[k] = arr(p.bars * 16, () => null); }
  }
  for (const sec of P.sections) {                     // warstwy: melodie we wszystkich sekcjach z perkusją, scena auta w dropach
    if (sec.kind === 'drop' || sec.kind === 'build') for (const k of ['lead', 'keys', 'vox']) if (st[k]) sec.layers[k] = 1;
    if (sec.kind === 'drop') { if (st.car) { sec.car = st.car; sec.layers.car = 1; } else sec.car = 'auto'; }
  }
  return true;
}
function resizePattern(p, bars) {                // wydłużanie powtarza zawartość, skracanie ją ucina
  const n = bars * 16, old = p.kick.length;
  for (const k of ALL_KEYS) { const src = p[k] || arr(old, () => (NOTE_KEYS.includes(k) ? null : 0)); p[k] = arr(n, i => src[i % old]); }
  p.bars = bars; return p;
}
const patById = (p, id) => p.patterns.find(x => x.id === id) || p.patterns[0];
const patOfSec = (p, sec) => patById(p, sec && sec.pattern);
function nextPatternId(p) {
  const used = new Set(p.patterns.map(x => x.id));
  for (const c of 'ABCDEFGHIJKL') if (!used.has(c)) return c;
  return null;
}
const usedPatternIds = p => new Set(p.sections.map(s => patOfSec(p, s).id));

const SEC = (kind, bars, layers, x = {}) => ({ name: null, kind, bars, pattern: 'A', car: 'auto', fxIn: 'none', fxOut: 'none', layers, ...x });
function defaultSections() {
  return [
    SEC('intro', 4, LY(0, 0, 0, 1, 1)), SEC('build', 4, LY(1, 0, 0, 1, 1)), SEC('drop', 8, LY(1, 1, 1, 0, 1)), SEC('break', 4, LY(0, 0, 1, 1, 1)),
    SEC('build', 2, LY(1, 0, 0, 1, 1)), SEC('drop', 8, LY(1, 1, 1, 0, 1)), SEC('outro', 2, LY(0, 0, 0, 1, 1)),
  ];
}
/* pełny utwór: wszystkie ścieżki, przejścia FX i sceny auta (wzór A = rytm i podkład, B = drop z melodią) */
function fullSections() {
  return [
    SEC('intro', 4, LY(0, 0, 0, 1, 1, { keys: 1, vox: 1, fx: 1 }), { car: 'start', fxOut: 'reverse' }),
    SEC('build', 4, LY(1, 0, 0, 1, 1, { keys: 1, lead: 1, fx: 1 }), { car: 'pull', fxOut: 'roll' }),
    SEC('drop', 8, LY(1, 1, 1, 0, 1, { lead: 1, keys: 1, fx: 1 }), { pattern: 'B', fxIn: 'impact' }),
    SEC('break', 4, LY(0, 0, 1, 1, 1, { keys: 1, vox: 1, fx: 1 }), { car: 'passby', fxIn: 'down', fxOut: 'riser' }),
    SEC('build', 2, LY(1, 0, 0, 1, 1, { lead: 1, fx: 1 }), { car: 'pull', fxOut: 'roll' }),
    SEC('drop', 8, LY(1, 1, 1, 1, 1, { lead: 1, keys: 1, vox: 1, fx: 1 }), { pattern: 'B', car: 'drift', fxIn: 'impact' }),
    SEC('outro', 2, LY(0, 0, 0, 1, 1, { keys: 1, vox: 1, fx: 1 }), { fxIn: 'boom' }),
  ];
}
/* nazwa wyświetlana: własna albo automatyczna („Drop 1", „Drop 2" gdy jest ich kilka) */
function secName(p, i) {
  const s = p.sections[i]; if (s.name) return s.name;
  const same = p.sections.filter(x => x.kind === s.kind), n = same.length;
  return n > 1 ? `${kindName(s.kind)} ${same.indexOf(s) + 1}` : kindName(s.kind);
}

const zero5 = v => Object.fromEntries(TRK.map(x => [x.id, v]));
const flatEq = () => ({ lo: 0, mid: 0, hi: 0, hp: 20, lp: 20000 });
const DEFAULT = {
  ver: 4, name: null, bpm: 140, transpose: 0, seed: 666, loop: 'song', loopRange: null, fill: true, hatRoll: true,
  swing: 0, humanize: 0, scale: 'phrygian', engine: 'v6', bassType: 'classic',
  kit: { kick: 'classic', snare: 'tight', clap: 'classic', hat: 'crisp', perc: 'tom' }, cowType: 'classic', leadType: 'saw', keysType: 'pad', voxType: 'aah', chord: 'triad',
  mixdb: { ...zero5(0), master: 0 }, pan: zero5(0), mute: zero5(false), solo: zero5(false),
  eq: Object.fromEntries(TRK.map(x => [x.id, flatEq()])),
  k: { bassDecay: 1.1, bassDrive: 1, bassGlide: 1, cowDelay: .55, cowVerb: .7, sc: .75, unsettle: 1, drive: 1.1,
    leadGate: .9, leadDelay: .35, leadVerb: .45, keysGate: .95, keysDelay: 0, keysVerb: .6, voxGate: .9, voxDelay: .25, voxVerb: .8 },
  patterns: [defaultPattern('A')], sections: defaultSections(), auto: [],
};
const PRESETS = {
  'Dark Drift (140)': { bpm: 140, transpose: 0, seed: 666, k: {}, pattern: 'default' },
  'Midnight Memphis (130)': { bpm: 130, transpose: 1, seed: 13, k: { cowVerb: 1.1, unsettle: 1.5, drive: 1.3, bassDecay: 1.5 }, pattern: 13, bassType: 'sub' },
  'Touge Run (150)': { bpm: 150, transpose: -3, seed: 42, k: { cowDelay: .8, sc: .9, bassDecay: .8 }, pattern: 42, engine: 'i4', bassType: 'punch', scale: 'minor' },
  'Graveyard Shift (135)': { bpm: 135, transpose: 3, seed: 7, k: { unsettle: 2, cowVerb: 1.3, bassGlide: .6 }, pattern: 7, scale: 'harmonic' },
  'Tokyo Highway (145)': { bpm: 145, transpose: -2, seed: 88, k: { cowVerb: .9, drive: 1.4 }, pattern: 88, engine: 'v8', bassType: 'growl', scale: 'dominant', swing: 12 },
  'Rotary Ghost (138)': { bpm: 138, transpose: 2, seed: 404, k: { unsettle: 1.7, cowDelay: .7, bassDrive: 1.4 }, pattern: 404, engine: 'rotary', bassType: 'punch', scale: 'pentatonic', humanize: 25 },
  /* pełne utwory: wszystkie ścieżki, sceny auta i przejścia */
  'Neon AE86 – full track (142)': { bpm: 142, transpose: 0, seed: 86, k: { cowVerb: .9, unsettle: 1.2, leadDelay: .5 }, pattern: 86, full: true, engine: 'ae86', bassType: 'punch', scale: 'phrygian',
    kit: { kick: 'punch', snare: 'snap', clap: 'tight', hat: 'metal', perc: 'block' }, cowType: 'bell', leadType: 'bell', keysType: 'epiano', voxType: 'chop', chord: 'seventh', swing: 8 },
  'Nordschleife Night – full track (146)': { bpm: 146, transpose: -3, seed: 2026, k: { cowVerb: .8, bassDrive: 1.3, drive: 1.3 }, pattern: 2026, full: true, engine: 'rb26', bassType: 'dist', scale: 'minor',
    kit: { kick: 'hard', snare: 'trap', clap: 'trap', hat: 'crisp', perc: 'conga' }, cowType: 'bright', leadType: 'scream', keysType: 'strings', voxType: 'eeh', chord: 'triad', humanize: 15 },
  'Lowrider LS – full track (134)': { bpm: 134, transpose: 2, seed: 305, k: { unsettle: 1.6, cowVerb: 1.1, bassDecay: 1.6 }, pattern: 305, full: true, engine: 'ls3', bassType: 'sub', scale: 'harmonic',
    kit: { kick: 'deep', snare: 'dark', clap: 'wide', hat: 'dark', perc: 'tom' }, cowType: 'dark', leadType: 'pluck', keysType: 'pad', voxType: 'ooh', chord: 'sus', swing: 14 },
};

/* ===================================================== automatyka */
const AUTO_PARAMS = ['mlp', 'mhp', 'mvol', ...TRK.flatMap(x => ['vol:' + x.id, 'lp:' + x.id])];
const autoNeutral = param => (param === 'mhp' ? 0 : 1);
const dbToGain = db => db <= -59.9 ? 0 : Math.pow(10, db / 20);
function autoMap(param, v) {                      // wartość 0..1 -> parametr audio
  v = clampN(v, 0, 1, autoNeutral(param));
  if (param === 'mlp' || param.startsWith('lp:')) return 20 * Math.pow(1000, v);       // 20 Hz … 20 kHz
  if (param === 'mhp') return 10 * Math.pow(2000, v);                                  // 10 Hz … 20 kHz
  return dbToGain(-60 * (1 - v));                                                      // 0 → -60 dB, 1 → 0 dB
}
function autoValue(pts, bar) {
  if (!pts.length) return null;
  if (bar <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (bar <= pts[i][0]) { const a = pts[i - 1], b = pts[i], f = b[0] === a[0] ? 1 : (bar - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; }
  return pts[pts.length - 1][1];
}

const clampN = (x, a, b, d) => { x = +x; return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
function cleanPattern(src, id) {
  const bars = PATTERN_BARS.includes(src.bars) ? src.bars : 2, n = bars * 16, ok = a => Array.isArray(a) && a.length === n;
  if (!CORE_KEYS.every(k => ok(src[k]))) return null;
  const out = { id, name: String(src.name || id).slice(0, 16), bars };
  for (const k of ALL_KEYS) {
    const a = ok(src[k]) ? src[k] : null;
    if (ROLL_KEYS.includes(k)) out[k] = a ? a.map(v => (RATCHETS.includes(+v) ? +v : 0)) : arr(n, () => 0);
    else if (NOTE_KEYS.includes(k)) out[k] = a ? a.map(v => (v === null || v === undefined || !Number.isFinite(+v)) ? null : Math.round(clampN(v, -12, 40, 0))) : arr(n, () => null);
    else out[k] = a ? a.map(v => clampN(v, 0, 1, 0)) : arr(n, () => 0);
  }
  return out;
}
function cleanAuto(a) {
  if (!Array.isArray(a)) return [];
  const out = [];
  for (const l of a.slice(0, 8)) {
    if (!l || !AUTO_PARAMS.includes(l.param) || !Array.isArray(l.points)) continue;
    const pts = l.points.filter(q => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).slice(0, 64)
      .map(q => [clampN(q[0], 0, 512, 0), clampN(q[1], 0, 1, 0)]).sort((x, y) => x[0] - y[0]);
    if (pts.length) out.push({ param: l.param, points: pts });
  }
  return out;
}
/* walidacja i migracja (v2: pojedynczy wzór `pat`; v3: `patterns`) */
function normalize(s) {
  const d = structuredClone(DEFAULT), out = d;
  if (!s || typeof s !== 'object') return d;
  for (const k of ['name', 'bpm', 'transpose', 'seed', 'loop', 'fill', 'hatRoll', 'swing', 'humanize', 'scale', 'engine', 'bassType', 'cowType', 'leadType', 'keysType', 'voxType', 'chord']) if (s[k] !== undefined) out[k] = s[k];
  if (s.kit && typeof s.kit === 'object') Object.assign(out.kit, s.kit);
  for (const k of ['mixdb', 'pan', 'mute', 'solo', 'k']) if (s[k] && typeof s[k] === 'object') Object.assign(out[k], s[k]);
  if (s.eq && typeof s.eq === 'object') for (const tr of TRK) if (s.eq[tr.id] && typeof s.eq[tr.id] === 'object') {
    const e = s.eq[tr.id]; out.eq[tr.id] = { lo: clampN(e.lo, -12, 12, 0), mid: clampN(e.mid, -12, 12, 0), hi: clampN(e.hi, -12, 12, 0), hp: clampN(e.hp, 20, 2000, 20), lp: clampN(e.lp, 500, 20000, 20000) };
  }
  let pats = null;
  if (Array.isArray(s.patterns)) {
    const seen = new Set(), list = [];
    for (const q of s.patterns.slice(0, 12)) { if (!q || typeof q.id !== 'string' || seen.has(q.id)) continue; const c = cleanPattern(q, q.id); if (c) { list.push(c); seen.add(q.id); } }
    if (list.length) pats = list;
  } else if (s.pat && typeof s.pat === 'object') { const c = cleanPattern({ ...s.pat, bars: 2 }, 'A'); if (c) pats = [c]; }
  if (pats) out.patterns = pats;
  const ids = out.patterns.map(x => x.id);
  if (Array.isArray(s.sections) && s.sections.length && s.sections.every(x => x && KIND_KEYS.includes(x.kind) && x.bars >= 1 && x.layers)) {
    out.sections = s.sections.slice(0, 64).map(x => ({ name: x.name ? String(x.name).slice(0, 24) : null, kind: x.kind, bars: Math.min(32, Math.round(x.bars)), pattern: ids.includes(x.pattern) ? x.pattern : ids[0],
      car: CAR_SCENES.includes(x.car) ? x.car : 'auto', fxIn: FX_IN.includes(x.fxIn) ? x.fxIn : 'none', fxOut: FX_OUT.includes(x.fxOut) ? x.fxOut : 'none', layers: { ...LY(0, 0, 0, 0, 0), ...x.layers } }));
  } else out.sections = defaultSections().map(x => ({ ...x, pattern: ids[0] }));
  out.auto = cleanAuto(s.auto);
  out.bpm = Math.min(190, Math.max(90, +out.bpm || 140));
  out.transpose = Math.min(6, Math.max(-6, Math.round(+out.transpose || 0)));
  out.swing = clampN(out.swing, 0, 100, 0); out.humanize = clampN(out.humanize, 0, 100, 0);
  if (!['song', 'section', 'range', 'off'].includes(out.loop)) out.loop = 'song';
  if (!SCALES[out.scale]) out.scale = 'phrygian';
  if (!ENGINES[out.engine]) out.engine = 'v6';
  if (!BASS_TYPES[out.bassType]) out.bassType = 'classic';
  if (!COW_TYPES[out.cowType]) out.cowType = 'classic'; if (!LEAD_TYPES[out.leadType]) out.leadType = 'saw'; if (!KEYS_TYPES[out.keysType]) out.keysType = 'pad';
  if (!VOX_TYPES[out.voxType]) out.voxType = 'aah'; if (!CHORD_MODES[out.chord]) out.chord = 'triad';
  for (const k of KIT_KEYS) if (!KIT_TABLES[k][out.kit[k]]) out.kit[k] = DEFAULT.kit[k];
  const lr = s.loopRange, tot = out.sections.reduce((a, x) => a + x.bars, 0);
  out.loopRange = (Array.isArray(lr) && lr.length === 2 && Number.isInteger(lr[0]) && Number.isInteger(lr[1]) && lr[0] >= 0 && lr[1] > lr[0] && lr[1] <= tot) ? [lr[0], lr[1]] : null;
  if (out.loop === 'range' && !out.loopRange) out.loop = 'song';
  out.name = out.name ? String(out.name).slice(0, 40) : null;
  out.ver = 4;
  return out;
}

const STORE = 'phonkStudio.v2';       // klucz zachowany: normalize() migruje starsze projekty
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
  const anySolo = TRK.some(x => p.solo[x.id]);
  return (p.mute[n] || (anySolo && !p.solo[n])) ? 0 : g;
}

/* ===================================================== generator wzorów */
function randomPattern(seed, scale = 'phrygian', bars = 2, id = 'A', name = id, opts = {}) {
  const r = mulberry(seed), pick = a => a[Math.floor(r() * a.length)], pt = emptyPattern(bars, id, name);
  const weighted = (rows, sc) => rows.flatMap(n => Array(pc(n) === 0 ? 3 : pc(n) === sc[1] ? 2 : 1).fill(n));
  const sc = SCALES[scale] || SCALES.phrygian, bassPool = weighted(scaleRows(scale, 'bass'), sc), cowPool = weighted(scaleRows(scale, 'cow'), sc);
  pt.hat = arr(bars * 16, () => 1);
  for (let b = 0; b < bars; b++) {
    const o = b * 16;
    if (b >= 2) {                                  // dalsze takty: powtórka taktu o dwa wcześniejszego z drobną zmianą
      for (const k of ['kick', 'clap', 'ohat', 'bass', 'cow']) for (let i = 0; i < 16; i++) pt[k][o + i] = pt[k][o - 32 + i];
      if (r() < .5) { const s = pick([3, 6, 7, 10, 11, 14]); pt.kick[o + s] = pt.kick[o + s] ? 0 : 1; }
      continue;
    }
    pt.kick[o] = 1;
    const pool = [3, 6, 7, 10, 11, 14]; for (let i = 0; i < 2 + (r() < .5 ? 1 : 0); i++) pt.kick[o + pick(pool)] = 1;
    pt.clap[o + 4] = pt.clap[o + 12] = 1;
    if (r() < .6) pt.ohat[o + pick([6, 14])] = 1;
    const spots = [0, ...[3, 6, 8, 10, 12, 14].filter(() => r() < .45)];
    spots.forEach((s, i) => pt.bass[o + s] = i === 0 ? 0 : pick(bassPool));
    [0, 3, 6, 8, 11, 14].filter((s, i) => i === 0 || r() < .85).forEach(s => pt.cow[o + s] = pick(cowPool));
  }
  if (opts.full) {                                 // pełny utwór: warstwy perkusji, melodie, akordy, wokal i efekty auta
    const leadPool = weighted(scaleRows(scale, 'lead'), sc), keysPool = weighted(scaleRows(scale, 'keys'), sc), voxPool = weighted(scaleRows(scale, 'vox'), sc);
    for (let b = 0; b < bars; b++) {
      const o = b * 16, odd = b % 2 === 1;
      if (b >= 2) { for (const k of ['snare', 'rim', 'shaker', 'perc', 'lead', 'keys', 'vox', 'blow', 'burble', 'chirp', 'shift']) for (let i = 0; i < 16; i++) pt[k][o + i] = pt[k][o - 32 + i]; continue; }
      pt.snare[o + 4] = pt.snare[o + 12] = .6; if (odd && r() < .5) pt.snare[o + 7] = .3;
      if (r() < .55) pt.rim[o + pick([10, 14])] = .7;
      for (let i = 0; i < 16; i += 2) pt.shaker[o + i] = .5;
      for (let i = 0; i < 2; i++) pt.perc[o + pick([3, 6, 10, 11, 15])] = .7;
      [0, 3, 6, 8, 10, 12, 14].filter((s, i) => i === 0 || r() < .5).forEach(s => { pt.lead[o + s] = pick(leadPool); });
      [0, 8].filter((s, i) => i === 0 || r() < .6).forEach(s => { pt.keys[o + s] = pick(keysPool); });
      [2, 6, 10, 14].filter(() => r() < .55).forEach(s => { pt.vox[o + s] = pick(voxPool); });
      if (odd) { pt.blow[o + 14] = .6; if (r() < .6) pt.burble[o + 15] = .7; if (r() < .3) pt.shift[o] = .8; }
      if (r() < .4) pt.chirp[o + pick([5, 13])] = .6;
    }
  }
  return pt;
}
