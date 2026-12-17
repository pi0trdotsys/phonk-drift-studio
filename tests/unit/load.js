'use strict';
/* Ładuje skrypty przeglądarkowe do izolowanego kontekstu Node z atrapą localStorage,
   żeby testować czystą logikę (stan, słowniki, link, planowanie dźwięku) bez przeglądarki. */
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = ['i18n.js', 'lang-pl.js', 'lang-en.js', 'audio.js', 'voices.js', 'state.js'];

function load(files = BASE, { storage = {} } = {}) {
  const store = { ...storage };
  const sandbox = {
    console, structuredClone, Math, JSON, Float32Array, Uint8Array, DataView, ArrayBuffer, Blob, TextEncoder, TextDecoder, btoa, atob,
    CompressionStream: globalThis.CompressionStream, DecompressionStream: globalThis.DecompressionStream, setTimeout,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  };
  vm.createContext(sandbox);
  const names = 'P,DEFAULT,normalize,replaceState,layout,totalBars,busGain,randomPattern,defaultPattern,emptyPattern,defaultSections,resizePattern,' +
    'snap,undo,redo,hist,save,STORE,TRK,KIND_KEYS,PRESETS,noteName,hz,locate,encodeWav,peakOf,rnd,mulberry,clamp,lerp,beatOf,' +
    'SCALES,RANGE,scaleRows,snapToScale,PATTERN_BARS,patOfSec,patById,nextPatternId,secName,autoMap,autoValue,autoNeutral,AUTO_PARAMS,ENGINES,BASS_TYPES,' +
    'V,patternDrums,bassStep,cowStep,grooveTime,scheduleAutomation,autoTarget,' +
    'DICT,LANGS,t,tn,setLang,plural,kindName,kindInfo,trkName,ATM,' +
    'ENGINE_GROUPS,KICKS,SNARES,CLAPS,HATS,PERCS,COW_TYPES,LEAD_TYPES,KEYS_TYPES,VOX_TYPES,CHORD_MODES,KIT_KEYS,KIT_TABLES,FX_IN,FX_OUT,CAR_SCENES,' +
    'DRUM_ROWS,CARFX_ROWS,NOTE_KEYS,ALL_KEYS,CORE_KEYS,fullSections,chordTones,carScene,cleanPattern,' +
    'DRUM_PATTERNS,DP_GROUPS,DP_VEL,drumPatternById,applyDrumPattern,BASS_PATTERNS,BP_GROUPS,bassPatternById,applyBassPattern,' +
    'COW_PATTERNS,LEAD_PATTERNS,KEYS_PATTERNS,VOX_PATTERNS,NOTE_LIBS,applyNotePattern,STYLES,styleById,applyStyle,RATCHETS,ROLL_KEYS';
  const extra = (files.includes('tutorial.js') ? ',qualityChecks,LESSONS,QC_INDEX,songSec,dropPat' : '') + (files.includes('share.js') ? ',encodeShare,decodeShare,shareCodeFromHash,SHARE_MAX' : '') + ',getLang:()=>LANG';
  const src = files.map(read).join('\n') + `\n;({${names}${extra}})`;
  const api = vm.runInContext(src, sandbox, { filename: 'bundle.js' });
  api.store = store;
  return api;
}
const plain = x => JSON.parse(JSON.stringify(x)); // usuwa różnice prototypów między kontekstami vm
module.exports = { load, ROOT, read, plain, BASE };
