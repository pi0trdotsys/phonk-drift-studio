'use strict';
/* ============================================ udostępnianie projektu linkiem
   Projekt trafia do fragmentu adresu (#p=...), więc nie opuszcza przeglądarki ani nie wymaga serwera.
   Kod: prefiks "z" = JSON skompresowany (deflate-raw), "j" = sam JSON (gdy brak CompressionStream). */
const SHARE_MAX = 300000;                         // limit rozmiaru po rozpakowaniu (ochrona przed „bombami")
const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
async function pipeBytes(stream, bytes) {
  const w = stream.writable.getWriter(); w.write(bytes).catch(() => {}); w.close().catch(() => {});
  const reader = stream.readable.getReader(), chunks = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > SHARE_MAX) { reader.cancel(); throw new Error('too-big'); } chunks.push(value); }
  const out = new Uint8Array(size); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; } return out;
}
async function encodeShare(project) {
  const bytes = new TextEncoder().encode(JSON.stringify(project));
  if (typeof CompressionStream !== 'undefined') return 'z' + b64u(await pipeBytes(new CompressionStream('deflate-raw'), bytes));
  return 'j' + b64u(bytes);
}
async function decodeShare(code) {
  if (typeof code !== 'string' || code.length < 2 || code.length > SHARE_MAX) throw new Error('bad-code');
  const kind = code[0], raw = unb64u(code.slice(1));
  let bytes;
  if (kind === 'z') { if (typeof DecompressionStream === 'undefined') throw new Error('no-decompress'); bytes = await pipeBytes(new DecompressionStream('deflate-raw'), raw); }
  else if (kind === 'j') { if (raw.length > SHARE_MAX) throw new Error('too-big'); bytes = raw; }
  else throw new Error('bad-code');
  const j = JSON.parse(new TextDecoder().decode(bytes));
  if (!j || typeof j !== 'object' || !(j.patterns || j.pat) || !j.sections) throw new Error('not-project');
  return j;
}
/* kod z fragmentu adresu (#p=...) albo null */
function shareCodeFromHash(hash) { const m = /^#?(?:.*&)?p=([\w-]+)/.exec(hash || ''); return m ? m[1] : null; }
