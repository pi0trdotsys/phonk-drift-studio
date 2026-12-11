'use strict';
/* Ładuje skrypty przeglądarkowe (audio.js, state.js, tutorial.js) do izolowanego kontekstu Node
   z atrapą localStorage, żeby testować czystą logikę bez przeglądarki. */
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function load(files = ['audio.js', 'state.js'], { storage = {} } = {}) {
  const store = { ...storage };
  const sandbox = {
    console, structuredClone, Math, JSON, Float32Array, DataView, ArrayBuffer, Blob,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  };
  vm.createContext(sandbox);
  const names = 'P,DEFAULT,normalize,replaceState,layout,totalBars,busGain,randomPattern,defaultPattern,emptyPattern,defaultSections,' +
    'snap,undo,redo,hist,save,STORE,TRK,KINDS,PRESETS,noteName,hz,locate,encodeWav,peakOf,rnd,mulberry,clamp,lerp,beatOf';
  const extra = files.includes('tutorial.js') ? ',qualityChecks,LESSONS,QC_INDEX,songSec' : '';
  const src = files.map(read).join('\n') + `\n;({${names}${extra}})`;
  const api = vm.runInContext(src, sandbox, { filename: 'bundle.js' });
  api.store = store;
  return api;
}
const plain = x => JSON.parse(JSON.stringify(x)); // usuwa różnice prototypów między kontekstami vm
module.exports = { load, ROOT, read, plain };
