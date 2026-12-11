'use strict';
/* ============================================================ pomocnicze UI */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const SVG = {
  play: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" fill="currentColor"/></svg>',
  logo: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3.6 15A8 8 0 1 1 16.4 15" fill="none" stroke="#9aa1aa" stroke-width="2"/><path d="M14.6 13.4A8 8 0 0 1 16.4 15" fill="none" stroke="#e0584d" stroke-width="2.4"/><path d="M10 10.5l4-3.6" stroke="#f0a431" stroke-width="2"/></svg>',
};
const COL = { drums: '#d08a52', bass: '#6c9bd2', cow: '#d2b258', car: '#7fb08a', atm: '#a08ac0' };
const KIND_COL = { intro: '#7c8791', build: '#d0a04a', drop: '#cf5d4c', break: '#6c9bd2', outro: '#8d8d8d' };
let sel = 0, tab = 'seq', ZOOM = 28, seqCols = [], roll = null, tachRpm = 0;
const meterCv = {}, meterState = {};

function flash(msg, ms = 4000) { $('#msg').textContent = msg; clearTimeout(flash.t); flash.t = setTimeout(() => { $('#msg').textContent = ''; }, ms); }
function secOf(i) { return P.sections[clamp(i, 0, P.sections.length - 1)]; }
function mutate(fn) { snap(); fn(); save(); }

/* =================================================================== knob */
function Knob(o) {
  const size = o.size || 44, root = el('div', 'knob' + (o.sm ? ' sm' : '')); root.tabIndex = 0; root.setAttribute('role', 'slider');
  root.setAttribute('aria-label', o.label); root.setAttribute('aria-valuemin', o.min); root.setAttribute('aria-valuemax', o.max);
  if (o.color) root.style.setProperty('--kc', o.color);
  if (o.tip) root.dataset.tip = o.tip;
  if (o.id) root.id = o.id;
  root.innerHTML = `<svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true"><path class="kt"/><path class="kv"/><circle class="kb" cx="22" cy="22" r="11"/><line class="kp"/></svg><div class="kl">${o.label}</div><div class="kn"></div>`;
  const a0 = 135, a1 = 405, C = 22, R = 17, fmt = o.fmt || (v => v.toFixed(2));
  const pt = (a, r) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
  const arc = (f, t) => { const [x0, y0] = pt(f, R), [x1, y1] = pt(t, R); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${(t - f) > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  function paint() {
    const v = o.get(), f = clamp((v - o.min) / (o.max - o.min), 0, 1), a = a0 + (a1 - a0) * f;
    $('.kt', root).setAttribute('d', arc(a0, a1)); $('.kv', root).setAttribute('d', f > .004 ? arc(a0, a) : '');
    const [x0, y0] = pt(a, 4), [x1, y1] = pt(a, 10), p = $('.kp', root);
    p.setAttribute('x1', x0); p.setAttribute('y1', y0); p.setAttribute('x2', x1); p.setAttribute('y2', y1);
    $('.kn', root).textContent = fmt(v); root.setAttribute('aria-valuenow', v);
  }
  const step = o.step || .01;
  function setv(v) { v = clamp(Math.round(v / step) * step, o.min, o.max); o.set(v); paint(); }
  root.addEventListener('pointerdown', e => {
    e.preventDefault(); root.focus(); try { root.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    const y0 = e.clientY, v0 = o.get(); let moved = false;
    const mv = ev => { moved = true; setv(v0 + (y0 - ev.clientY) / (ev.shiftKey ? 700 : 170) * (o.max - o.min)); };
    const up = () => { root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', up); if (moved && o.commit) o.commit(); };
    root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  });
  root.addEventListener('dblclick', () => { setv(o.def); if (o.commit) o.commit(); });
  root.addEventListener('wheel', e => { e.preventDefault(); setv(o.get() + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 4)); }, { passive: false });
  root.addEventListener('keydown', e => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); setv(o.get() + d * step * (e.shiftKey ? 1 : 5)); if (o.commit) o.commit();
  });
  paint(); root.paint = paint; return root;
}
function kSet(key, v) { P.k[key] = v; if (G) applyParams(G); }
function KK(key, label, min, max, step, tip, color) {
  return Knob({ id: 'kn-' + key, label, min, max, step, def: DEFAULT.k[key], get: () => P.k[key], set: v => kSet(key, v), commit: save, tip, color });
}

/* ================================================================= fader */
const FMIN = -48, FMAX = 6, fpos = db => clamp((db - FMIN) / (FMAX - FMIN), 0, 1);
function dbText(db) { return db <= -47.9 ? '-∞' : (db > 0 ? '+' : '') + db.toFixed(1); }
function Fader(id, readout) {
  const root = el('div', 'fader'); root.tabIndex = 0; root.setAttribute('role', 'slider'); root.setAttribute('aria-label', 'Poziom ' + id);
  root.innerHTML = '<div class="ft"></div>' + [6, 0, -6, -12, -24, -48].map(m => `<span class="fs" style="bottom:calc(6px + (100% - 12px)*${fpos(m)})">${m === -48 ? '∞' : m}</span>`).join('') + '<div class="fth"></div>';
  const th = $('.fth', root);
  const paint = () => { th.style.bottom = `calc(6px + (100% - 12px)*${fpos(P.mixdb[id])})`; readout.textContent = dbText(P.mixdb[id]); root.setAttribute('aria-valuenow', P.mixdb[id]); };
  const setDb = db => { db = Math.round(db * 10) / 10; if (Math.abs(db) < .7) db = 0; P.mixdb[id] = db <= -47.9 ? -60 : db; if (G) applyParams(G); paint(); };
  const fromY = y => { const r = root.getBoundingClientRect(), p = clamp(1 - (y - (r.top + 6)) / (r.height - 12), 0, 1); setDb(p < .01 ? -60 : FMIN + p * (FMAX - FMIN)); };
  root.addEventListener('pointerdown', e => {
    e.preventDefault(); root.focus(); try { root.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    fromY(e.clientY);
    const mv = ev => fromY(ev.clientY), up = () => { root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', up); save(); };
    root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up);
  });
  root.addEventListener('dblclick', () => { setDb(0); save(); });
  root.addEventListener('keydown', e => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); setDb(P.mixdb[id] + d * (e.shiftKey ? .5 : 2)); save(); });
  readout.addEventListener('click', () => { setDb(0); save(); });
  paint(); return root;
}

/* ================================================================= mierniki */
const mbufs = {};
function peakDb(an) {
  const n = an.fftSize, b = mbufs[n] || (mbufs[n] = new Float32Array(n)); an.getFloatTimeDomainData(b);
  let m = 0; for (let i = 0; i < n; i++) { const a = Math.abs(b[i]); if (a > m) m = a; }
  return m > 1e-5 ? 20 * Math.log10(m) : -90;
}
function paintMeterV(cv, lvl, hold) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height, segs = 40, sh = h / segs;
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < segs; i++) {
    const db = -60 + (i + 1) * (60 / segs), on = db <= lvl + 1.2, y = h - (i + 1) * sh;
    c.fillStyle = db > -3 ? (on ? '#e0584d' : '#3a2220') : db > -12 ? (on ? '#e0c050' : '#37321d') : (on ? '#5fbf7a' : '#1f2e24');
    c.fillRect(0, y + 1, w, sh - 1);
  }
  const hy = h - clamp((hold + 60) / 60, 0, 1) * h; c.fillStyle = '#d3d7dc'; c.fillRect(0, clamp(hy, 0, h - 2), w, 2);
}
function paintMeterH(cv, lvl) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height, segs = 50, sw = w / segs;
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < segs; i++) {
    const db = -60 + (i + 1) * (60 / segs), on = db <= lvl + 1;
    c.fillStyle = db > -3 ? (on ? '#e0584d' : '#3a2220') : db > -12 ? (on ? '#e0c050' : '#37321d') : (on ? '#5fbf7a' : '#1f2e24');
    c.fillRect(i * sw + 1, 4, sw - 1, h - 8);
  }
}
function drawMeters() {
  const now = performance.now();
  for (const n of [...TRK.map(t => t.id), 'master']) {
    const an = G && (n === 'master' ? G.an : G.meters[n]), db = an ? peakDb(an) : -90;
    const st = meterState[n] || (meterState[n] = { lvl: -90, hold: -90, ht: 0 });
    st.lvl = db > st.lvl ? db : Math.max(db, st.lvl - 1.4);
    if (db >= st.hold || now - st.ht > 1200) { st.hold = Math.max(db, st.lvl); st.ht = now; }
    if (meterCv[n] && meterCv[n].isConnected) paintMeterV(meterCv[n], st.lvl, st.hold);
    if (n === 'master') paintMeterH($('#mMeter'), st.lvl);
  }
}

/* ============================================================= obrotomierz */
function curRpm() {
  if (!G || !AC) return 0;
  const t = AC.currentTime; G.engines = G.engines.filter(E => E.endT > t);
  let best = 0, ba = .02;
  for (const E of G.engines) { const a = E.amp.gain.value; if (a > ba) { ba = a; best = E.cs.offset.value * 20; } }
  return best;
}
function drawTach() {
  const tc = $('#tach'); if (!tc || !tc.isConnected) return;
  const s = tc.clientWidth, d = devicePixelRatio || 1; if (!s) return;
  if (tc.width !== Math.round(s * d)) tc.width = tc.height = Math.round(s * d);
  const tx = tc.getContext('2d'); tx.setTransform(d, 0, 0, d, 0, 0); tx.clearRect(0, 0, s, s);
  const target = curRpm(); tachRpm += (target - tachRpm) * (target > tachRpm ? .35 : .12);
  const c0 = s / 2, R = s * .44, a0 = Math.PI * .75, span = Math.PI * 1.5, ang = r => a0 + span * clamp(r / 9000, 0, 1);
  const mono = px => `600 ${px}px ui-monospace,"SF Mono",Menlo,Consolas,monospace`;
  tx.fillStyle = '#17181a'; tx.beginPath(); tx.arc(c0, c0, R * 1.1, 0, 7); tx.fill();
  tx.strokeStyle = '#101112'; tx.lineWidth = 2; tx.stroke();
  tx.lineCap = 'butt'; tx.textAlign = 'center'; tx.textBaseline = 'middle';
  tx.lineWidth = 2; tx.strokeStyle = '#4a5159'; tx.beginPath(); tx.arc(c0, c0, R, ang(0), ang(7500)); tx.stroke();
  tx.lineWidth = s * .03; tx.strokeStyle = '#e0584d'; tx.beginPath(); tx.arc(c0, c0, R, ang(7500), ang(9000)); tx.stroke();
  tx.font = mono(s * .06);
  for (let r = 0; r <= 9000; r += 500) {
    const major = r % 1000 === 0, a = ang(r), r1 = R * (major ? .84 : .9), r2 = R * .96, col = r >= 7500 ? '#e0584d' : '#d3d7dc';
    tx.strokeStyle = col; tx.lineWidth = major ? 2 : 1;
    tx.beginPath(); tx.moveTo(c0 + Math.cos(a) * r1, c0 + Math.sin(a) * r1); tx.lineTo(c0 + Math.cos(a) * r2, c0 + Math.sin(a) * r2); tx.stroke();
    if (major) { tx.fillStyle = col; tx.fillText(String(r / 1000), c0 + Math.cos(a) * R * .68, c0 + Math.sin(a) * R * .68); }
  }
  tx.fillStyle = '#666d76'; tx.font = mono(s * .042); tx.fillText('RPM × 1000', c0, c0 - R * .3);
  const a = ang(tachRpm); tx.strokeStyle = '#f0a431'; tx.lineWidth = 3;
  tx.beginPath(); tx.moveTo(c0 - Math.cos(a) * R * .14, c0 - Math.sin(a) * R * .14); tx.lineTo(c0 + Math.cos(a) * R * .86, c0 + Math.sin(a) * R * .86); tx.stroke();
  tx.fillStyle = '#d3d7dc'; tx.beginPath(); tx.arc(c0, c0, 5, 0, 7); tx.fill();
  const bw = s * .34, bh = s * .11, by = c0 + R * .48;
  tx.fillStyle = '#0e0f11'; tx.fillRect(c0 - bw / 2, by, bw, bh);
  tx.fillStyle = '#f0a431'; tx.font = mono(s * .075); tx.fillText(String(Math.round(tachRpm / 10) * 10).padStart(4, '0'), c0, by + bh / 2 + 1);
}

/* ============================================================ odtwarzanie */
let AC = null, G = null, playing = false, timer = null, nextTime = 0, gstep = 0, loopFrom = 0, loopTo = 0, loopOverride = null, queue = [], lastCur = null, endAt = null, liveEng = null;
function newGraph() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  if (G) { try { G.out.disconnect(); } catch (e) { /* ok */ } }
  G = makeGraph(AC, P, true); liveEng = null;
  $('#audioInfo').textContent = `Audio ${Math.round(AC.sampleRate / 100) / 10} kHz · ${Math.round((AC.baseLatency || 0) * 1000)} ms`;
  return G;
}
function ensureAudio() { if (!AC || !G) newGraph(); if (AC.state === 'suspended') AC.resume(); return G; }
function play(fromSec = 0, opts = {}) {
  newGraph(); if (AC.state === 'suspended') AC.resume();
  const Ls = layout(P); fromSec = clamp(fromSec, 0, Ls.length - 1);
  loopOverride = opts.loop || null; gstep = Ls[fromSec].startBar * 16; loopFrom = 0; loopTo = totalBars(P) * 16;
  if ((loopOverride || P.loop) === 'section') { loopFrom = gstep; loopTo = (Ls[fromSec].startBar + Ls[fromSec].bars) * 16; }
  nextTime = AC.currentTime + .1; playing = true; queue = []; endAt = null; lastCur = null;
  clearInterval(timer); timer = setInterval(pump, 25); setPlayUi();
}
function pump() {
  if (!playing) return;
  const Ls = layout(P), sl = beatOf(P) / 4, mode = loopOverride || P.loop;
  while (nextTime < AC.currentTime + .15) {
    const total = totalBars(P) * 16, to = mode === 'section' ? Math.min(loopTo, total) : total;
    if (gstep >= to) {
      if (mode !== 'off') gstep = mode === 'section' ? loopFrom : 0;
      else { endAt = nextTime + 2.6; clearInterval(timer); setTimeout(() => { if (playing && endAt) stop(); }, Math.max(0, (endAt - AC.currentTime) * 1000)); return; }
    }
    const ref = scheduleStep(G, nextTime, gstep, Ls);
    queue.push({ t: nextTime, g: gstep, ref });
    gstep++; nextTime += sl;
  }
}
function stop() {
  playing = false; clearInterval(timer); queue = []; lastCur = null; endAt = null;
  if (AC) newGraph();
  setPlayUi(); clearPos();
}
function setPlayUi() { $('#btnPlay').classList.toggle('on', playing); }
function clearPos() {
  $('#tBars').textContent = '001.1.01'; $('#tClock').textContent = '00:00.0'; $('#tSec').textContent = '—';
  const ph = $('.playhead'); if (ph) ph.style.display = 'none';
  document.querySelectorAll('.sec.now').forEach(x => x.classList.remove('now'));
  document.querySelectorAll('.sq-c.now').forEach(x => x.classList.remove('now'));
  if (roll) roll.setPlayhead(-1);
}
let lastCol = -1, lastSi = -1;
function setPos(cur) {
  lastCur = cur; const r = cur.ref; if (!r) return;
  $('#tBars').textContent = `${String(r.gbar + 1).padStart(3, '0')}.${Math.floor(r.step / 4) + 1}.${String(r.step % 4 + 1).padStart(2, '0')}`;
  const secs = cur.g * 60 / P.bpm / 4, m = Math.floor(secs / 60);
  $('#tClock').textContent = `${String(m).padStart(2, '0')}:${(secs - m * 60).toFixed(1).padStart(4, '0')}`;
  $('#tSec').textContent = r.sec.name;
  const ph = $('.playhead'), x = cur.g / 16 * ZOOM;
  if (ph) { ph.style.display = 'block'; ph.style.transform = `translateX(${x}px)`; }
  const sc = $('#arrScroll'); if (sc && (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 30)) sc.scrollLeft = Math.max(0, x - 40);
  if (r.si !== lastSi) { lastSi = r.si; document.querySelectorAll('.sec').forEach(s => s.classList.toggle('now', +s.dataset.i === r.si)); }
  const idx = (r.bar % 2) * 16 + r.step;
  if (idx !== lastCol) { if (lastCol >= 0 && seqCols[lastCol]) seqCols[lastCol].forEach(c => c.classList.remove('now')); if (seqCols[idx]) seqCols[idx].forEach(c => c.classList.add('now')); lastCol = idx; if (roll) roll.setPlayhead(idx); }
}
function frame() {
  requestAnimationFrame(frame);
  if (AC && playing) { const now = AC.currentTime; let cur = null; while (queue.length && queue[0].t <= now) cur = queue.shift(); if (cur) setPos(cur); }
  drawTach(); drawMeters();
}

/* ================================================================ aranżacja */
function interp(pts, u) { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], f = (u - a[0]) / Math.max(1e-6, b[0] - a[0]); return lerp(a[1], b[1], f); } return pts[pts.length - 1][1]; }
function carCurve(sec, u) {
  const bars = sec.bars, g = (c, w) => Math.exp(-Math.pow((u - c) / w, 2));
  if (sec.kind === 'intro') return .1 + .12 * u + .7 * g((bars - 1 + .146) / bars, .08 / bars * 1.5) + .8 * g((bars - 1 + .55) / bars, .1 / bars * 1.5);
  if (sec.kind === 'build') {
    const specs = bars >= 3 ? [[2000, 7200, 2.4], [4600, 7500, 2.1], [5000, 8200, 1.55]] : [[3000, 8200, 3]], sh = .2;
    const sum = specs.reduce((a, s) => a + s[2], 0) + sh * (specs.length - 1), use = (bars * 4 - 1) / (bars * 4);
    let t = 0;
    for (let i = 0; i < specs.length; i++) {
      const d = specs[i][2] / sum * use, e = t + d;
      if (u >= t && u < e) return lerp(specs[i][0], specs[i][1], Math.pow((u - t) / d, .8)) / 9000;
      t = e; if (i < specs.length - 1) { const s2 = sh / sum * use; if (u < t + s2) return .3; t += s2; }
    }
    return 0;
  }
  if (sec.kind === 'outro') return .85 * Math.exp(-3.2 * u);
  return .1 + .02 * Math.sin(u * 30);
}
function drawClip(cv, w, h, t, sec) {
  const d = devicePixelRatio || 1; cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = 'rgba(0,0,0,.42)'; c.strokeStyle = 'rgba(0,0,0,.42)';
  const bars = sec.bars, bw = w / bars, pt = P.pat;
  if (t === 'drums') {
    for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) {
      const x = b * bw + s * bw / 16, sw = Math.max(1, bw / 16 - .7);
      if (sec.kind === 'build') { const f = (b + s / 16) / bars, hh = 2 + f * (h - 3); c.fillRect(x, h - hh, sw, hh); continue; }
      const pi = (b % 2) * 16 + s;
      if (pt.kick[pi]) c.fillRect(x, h * .3, sw, h * .7); else if (pt.clap[pi]) c.fillRect(x, h * .5, sw, h * .5); else if (pt.hat[pi]) c.fillRect(x, h * .8, sw, h * .2);
    }
  } else if (t === 'bass' || t === 'cow') {
    const rows = t === 'bass' ? [8, 7, 5, 3, 1, 0, -2] : [31, 29, 27, 25, 24, 22], arrN = pt[t], rh = h / rows.length;
    for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) {
      const n = arrN[(b % 2) * 16 + s]; if (n === null || n === undefined) continue;
      const r = rows.indexOf(n); if (r < 0) continue;
      let len = 1; if (t === 'bass') for (let j = s + 1; j < 16 && (arrN[(b % 2) * 16 + j] === null || arrN[(b % 2) * 16 + j] === undefined); j++) len++;
      c.fillRect(b * bw + s * bw / 16, r * rh, Math.max(1, len * bw / 16 - .7), Math.max(1.5, rh - .5));
    }
  } else {
    const A = ATM[sec.kind];
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 1.5) { const u = x / w, v = t === 'car' ? carCurve(sec, u) : interp(A.d, u) * .8 + interp(A.s, u) * .15; c.lineTo(x, h - clamp(v, 0, 1) * h * .95); }
    c.lineTo(w, h); c.closePath(); c.fill();
  }
}
function renderArrangement() {
  const Ls = layout(P), total = totalBars(P), heads = $('#arrHeads'), body = $('#arrBody');
  heads.innerHTML = '<div class="ah ah-ruler"></div><div class="ah ah-sec">Sekcje</div>';
  TRK.forEach(t => {
    const h = el('div', 'ah ah-trk'); h.style.setProperty('--col', COL[t.id]);
    h.innerHTML = `<i class="cbar"></i><span class="nm">${t.name}</span><span class="ms"><button class="ms-b m${P.mute[t.id] ? ' on' : ''}" data-t="${t.id}" data-k="mute" data-tip="Wycisz ścieżkę ${t.name}" aria-pressed="${!!P.mute[t.id]}">M</button><button class="ms-b s${P.solo[t.id] ? ' on' : ''}" data-t="${t.id}" data-k="solo" data-tip="Solo: słychać tylko tę ścieżkę" aria-pressed="${!!P.solo[t.id]}">S</button></span>`;
    heads.appendChild(h);
  });
  body.innerHTML = ''; body.style.setProperty('--z', ZOOM + 'px'); body.style.width = (total + 10) * ZOOM + 'px';
  const ru = el('div', 'ruler'); ru.dataset.tip = 'Kliknij linijkę, aby zacząć odtwarzanie od tej sekcji';
  for (let i = 0; i < total; i += (ZOOM >= 22 ? 4 : 8)) { const s = el('span', 'rn', String(i + 1)); s.style.left = i * ZOOM + 'px'; ru.appendChild(s); }
  ru.addEventListener('pointerdown', e => { const r = ru.getBoundingClientRect(), bar = Math.floor((e.clientX - r.left) / ZOOM); const si = Ls.findIndex(s => bar < s.startBar + s.bars); sel = Math.max(0, si); play(sel); renderArrangement(); });
  body.appendChild(ru);
  const sl = el('div', 'seclane');
  Ls.forEach(s => {
    const d = el('div', 'sec' + (s.si === sel ? ' sel' : '')); d.dataset.i = s.si; d.style.left = s.startBar * ZOOM + 1 + 'px'; d.style.width = s.bars * ZOOM - 2 + 'px'; d.style.setProperty('--kc', KIND_COL[s.kind]);
    d.dataset.tip = `${s.name} (${KINDS[s.kind]}, ${s.bars} takt.). Klik: zaznacz, dwuklik: graj, przeciągnij prawy brzeg: zmień długość`;
    d.innerHTML = `<b>${s.name.replace(/</g, '&lt;')}</b><small>${KINDS[s.kind]} · ${s.bars}</small><i class="grip"></i>`;
    d.addEventListener('pointerdown', e => { if (e.target.classList.contains('grip')) return; sel = s.si; document.querySelectorAll('.sec').forEach(x => x.classList.toggle('sel', +x.dataset.i === sel)); if (tab === 'sec') renderEditor(); });
    d.addEventListener('dblclick', () => play(s.si));
    $('.grip', d).addEventListener('pointerdown', e => startResize(e, s.si));
    sl.appendChild(d);
  });
  body.appendChild(sl);
  TRK.forEach(t => {
    const lane = el('div', 'lane'); lane.dataset.t = t.id;
    Ls.forEach(s => {
      const on = !!s.layers[t.id], c = el('div', 'clip' + (on ? '' : ' off')); c.style.setProperty('--col', COL[t.id]);
      c.style.left = s.startBar * ZOOM + 1 + 'px'; c.style.width = s.bars * ZOOM - 2 + 'px';
      c.dataset.tip = `${t.name} w sekcji „${s.name}": ${on ? 'włączona' : 'wyłączona'}. Klik przełącza.`;
      c.innerHTML = `<div class="ch">${t.name}</div>`;
      if (on) { const cv = el('canvas'); c.appendChild(cv); drawClip(cv, Math.max(1, s.bars * ZOOM - 4), 20, t.id, s); }
      c.addEventListener('click', () => mutate(() => { P.sections[s.si].layers[t.id] = on ? 0 : 1; renderArrangement(); if (tab === 'sec') renderEditor(); tutTouch(); }));
      lane.appendChild(c);
    });
    body.appendChild(lane);
  });
  body.appendChild(el('div', 'playhead'));
  lastSi = -1; if (lastCur) setPos(lastCur);
}
function startResize(e, i) {
  e.preventDefault(); e.stopPropagation(); snap();
  const startX = e.clientX, startBars = P.sections[i].bars;
  const mv = ev => { const nb = clamp(Math.round(startBars + (ev.clientX - startX) / ZOOM), 1, 32); if (nb !== P.sections[i].bars) { P.sections[i].bars = nb; renderArrangement(); if (tab === 'sec') renderEditor(); } };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); save(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
}
function toggleMS(id, k) {
  P[k][id] = !P[k][id]; if (k === 'solo' && P.solo[id]) { /* solo nie wyłącza mute */ }
  if (G) applyParams(G); save(); renderArrangement(); renderMixer();
}

/* ================================================================ edytor */
const TABS = [['seq', 'Sekwencer'], ['bass', 'Bas 808'], ['cow', 'Cowbell'], ['sound', 'Brzmienie'], ['eng', 'Silnik'], ['sec', 'Sekcja']];
function setTab(t) { tab = t; renderEditor(); }
function renderEditor() {
  const tabs = $('#tabs'); tabs.innerHTML = '';
  TABS.forEach(([k, n]) => { const b = el('button', 'tab' + (k === tab ? ' on' : ''), n); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === tab); b.dataset.tab = k; b.addEventListener('click', () => setTab(k)); tabs.appendChild(b); });
  const pane = $('#pane'); pane.innerHTML = ''; roll = null; seqCols = arr(32, () => []); lastCol = -1;
  ({ seq: paneSeq, bass: p => paneRoll(p, 'bass'), cow: p => paneRoll(p, 'cow'), sound: paneSound, eng: paneEngine, sec: paneSection })[tab](pane);
  if (lastCur) { lastCol = -1; setPos(lastCur); }
}

/* --- sekwencer perkusji */
const DR = [['kick', 'Kick'], ['clap', 'Clap'], ['hat', 'Hi-hat'], ['ohat', 'Open hat']];
function auditionDrum(k) { ensureAudio(); const t = AC.currentTime + .02; if (k === 'kick') V.kick(G, t); else if (k === 'clap') V.clap(G, t); else V.hat(G, t, 1, k === 'ohat'); }
function paneSeq(pane) {
  const wrap = el('div', 'sq'), rl = el('div', 'sq-row'); rl.innerHTML = '<div class="sq-l"></div>';
  const rg = el('div', 'sq-grid'); for (let i = 0; i < 32; i++) rg.appendChild(el('div', 'sq-n' + (i % 4 === 0 ? ' b' : '') + (i === 16 ? ' bar2' : ''), i % 4 === 0 ? String(i / 4 % 4 + 1) : '')); rl.appendChild(rg); wrap.appendChild(rl);
  DR.forEach(([k, name]) => {
    const row = el('div', 'sq-row'); row.innerHTML = `<div class="sq-l">${name}</div>`;
    const g = el('div', 'sq-grid');
    for (let i = 0; i < 32; i++) {
      const c = el('button', 'sq-c' + (Math.floor(i / 4) % 2 ? ' g' : '') + (i === 16 ? ' bar2' : '') + (P.pat[k][i] ? ' on' : ''));
      c.dataset.k = k; c.dataset.i = i; c.setAttribute('aria-label', `${name}, krok ${i + 1}`); c.setAttribute('aria-pressed', !!P.pat[k][i]); seqCols[i].push(c); g.appendChild(c);
    }
    row.appendChild(g); wrap.appendChild(row);
  });
  let paint = null;
  const apply = c => { const k = c.dataset.k, i = +c.dataset.i; if (!!P.pat[k][i] === paint) return; P.pat[k][i] = paint ? 1 : 0; c.classList.toggle('on', paint); c.setAttribute('aria-pressed', paint); if (paint) auditionDrum(k); };
  wrap.addEventListener('pointerdown', e => { const c = e.target.closest('.sq-c'); if (!c) return; e.preventDefault(); snap(); paint = !P.pat[c.dataset.k][+c.dataset.i]; apply(c); });
  wrap.addEventListener('pointerover', e => { if (paint === null || e.pointerType !== 'mouse' || !(e.buttons & 1)) return; const c = e.target.closest('.sq-c'); if (c) apply(c); });
  addEventListener('pointerup', () => { if (paint !== null) { paint = null; save(); tutTouch(); } }, { once: false });
  pane.appendChild(wrap);
  pane.appendChild(el('p', 'hint', 'Dwa takty, każdy po 16 kroków. Kliknij lub przeciągnij po krokach, aby malować. Kick i clap uruchamiają sidechain na basie. Wzór gra w sekcjach z włączoną warstwą „Bębny" (Build-up ma własną, narastającą perkusję).'));
}

/* --- piano roll (bas 808 i cowbell) */
function paneRoll(pane, key) {
  const rows = key === 'bass' ? [8, 7, 5, 3, 1, 0, -2] : [31, 29, 27, 25, 24, 22], RH = 22, col = COL[key], rootSemi = key === 'bass' ? 0 : 24;
  const host = el('div', 'pr'), keys = el('div'), gw = el('div', 'pr-grid'), cv = el('canvas'), ph = el('div', 'pr-ph');
  rows.forEach(s => { const nm = noteName(P, s); keys.appendChild(el('div', 'pr-key' + (nm.includes('#') ? ' blk' : '') + (s === rootSemi ? ' root' : ''), nm)); });
  gw.append(cv, ph); host.append(keys, gw); pane.appendChild(host);
  pane.appendChild(el('p', 'hint', key === 'bass'
    ? 'Skala frygijska (tylko pasujące nuty). Nuta trwa do następnej. Klik w pustą kratkę dodaje nutę, klik w początek nuty usuwa ją. Dłuższe nuty to cięższy bas, a półton nad prymą (np. F → F#) buduje niepokój.'
    : 'Krótka, powtarzalna fraza działa najlepiej: 3–6 nut na takt. Kliknij kratkę, aby dodać nutę, ponownie, aby ją usunąć.'));
  let hover = null;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function draw() {
    const w = gw.clientWidth, h = rows.length * RH, d = devicePixelRatio || 1; if (!w) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    rows.forEach((s, r) => { c.fillStyle = noteName(P, s).includes('#') ? '#202327' : '#272b2f'; c.fillRect(0, r * RH, w, RH); c.fillStyle = '#111214'; c.fillRect(0, (r + 1) * RH - 1, w, 1); });
    const sw = w / 32;
    for (let i = 0; i <= 32; i++) { c.fillStyle = i % 16 === 0 ? '#59616a' : i % 4 === 0 ? '#3d444b' : '#2f343a'; c.fillRect(Math.round(i * sw), 0, 1, h); }
    for (let b = 0; b < 2; b++) for (let s = 0; s < 16; s++) {
      const n = P.pat[key][b * 16 + s]; if (n === null || n === undefined) continue; const r = rows.indexOf(n); if (r < 0) continue;
      let len = 1; if (key === 'bass') for (let j = s + 1; j < 16 && (P.pat.bass[b * 16 + j] === null || P.pat.bass[b * 16 + j] === undefined); j++) len++;
      const x = (b * 16 + s) * sw + 1, y = r * RH + 1, ww = len * sw - 2;
      c.fillStyle = col; rr(c, x, y, ww, RH - 3, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 1, y, ww - 2, 1);
      if (ww > 24) { c.fillStyle = 'rgba(0,0,0,.75)'; c.font = '600 10px system-ui,sans-serif'; c.textBaseline = 'middle'; c.fillText(noteName(P, n), x + 5, y + (RH - 3) / 2); }
    }
    if (hover) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(hover.s * sw + 1, hover.r * RH, sw - 1, RH - 1); }
  }
  const cell = e => { const r = cv.getBoundingClientRect(); return { s: clamp(Math.floor((e.clientX - r.left) / r.width * 32), 0, 31), r: clamp(Math.floor((e.clientY - r.top) / RH), 0, rows.length - 1) }; };
  cv.addEventListener('pointermove', e => { hover = cell(e); draw(); });
  cv.addEventListener('pointerleave', () => { hover = null; draw(); });
  cv.addEventListener('pointerdown', e => {
    const { s, r } = cell(e), semi = rows[r], was = P.pat[key][s] === semi;
    snap(); P.pat[key][s] = was ? null : semi; save(); draw(); tutTouch();
    if (!was) { ensureAudio(); const t = AC.currentTime + .02; G.prevBass = null; if (key === 'bass') V.bass(G, t, semi, .45); else V.cow(G, t, semi); }
  });
  new ResizeObserver(draw).observe(gw); draw();
  roll = { draw, setPlayhead(i) { if (i < 0) { ph.style.display = 'none'; return; } ph.style.display = 'block'; ph.style.left = i / 32 * 100 + '%'; } };
}

/* --- brzmienie */
function paneSound(pane) {
  const devs = el('div', 'devs');
  const dev = (title, knobs) => { const d = el('div', 'dev'), b = el('div', 'dev-b'); d.appendChild(el('div', 'dev-h', title)); knobs.forEach(k => b.appendChild(k)); d.appendChild(b); devs.appendChild(d); };
  dev('808 Bass', [KK('bassDecay', 'Zanik', .3, 2.5, .05, 'Jak długo bas wybrzmiewa. Dłużej = cięższy bas', COL.bass), KK('bassDrive', 'Przester', 0, 2, .05, 'Zniekształcenie: dodaje harmoniczne, dzięki którym bas słychać na małych głośnikach', COL.bass), KK('bassGlide', 'Glide', 0, 1, .05, 'Poślizg wysokości między kolejnymi nutami basu', COL.bass)]);
  dev('Cowbell FX', [KK('cowDelay', 'Delay', 0, 1, .05, 'Ping-pong delay co 3 szesnastki', COL.cow), KK('cowVerb', 'Pogłos', 0, 1.5, .05, 'Ilość pogłosu na cowbellu', COL.cow)]);
  dev('Charakter', [KK('unsettle', 'Niepokój', 0, 2, .05, 'Dudniący półton w dronie, chór z trytonem i szepty', COL.atm), KK('sc', 'Sidechain', 0, 1, .05, 'Bas, cowbell i klimat robią miejsce kickowi', COL.atm), KK('drive', 'Saturacja', .2, 3, .05, 'Miękkie przesterowanie całego miksu (master)', COL.atm)]);
  pane.appendChild(devs);
  pane.appendChild(el('p', 'hint', 'Przeciągnij knob w górę lub w dół (Shift = precyzyjnie), kółko myszy też działa, dwuklik przywraca wartość domyślną.'));
}

/* --- silnik */
const FX = {
  blow: () => V.blow(G, AC.currentTime + .02), screech: () => V.screech(G, AC.currentTime + .02, 2, (Math.random() - .5) * 1.2),
  pops: () => { for (let i = 0; i < 7; i++) V.pop(G, AC.currentTime + .02 + i * .07 + Math.random() * .05, .4 + Math.random() * .6, (Math.random() - .5) * .8); },
  whisper: () => V.whisper(G, AC.currentTime + .02, ['a', 'o', 'e'][Math.floor(Math.random() * 3)], Math.random() < .4, (Math.random() - .5) * 1.4, .6 * P.k.unsettle),
  crash: () => V.crash(G, AC.currentTime + .02), hit: () => V.cow(G, AC.currentTime + .02, 24),
};
function revOn() {
  ensureAudio(); if (!liveEng) { liveEng = makeEngine(G); liveEng.start(AC.currentTime); liveEng.cs.offset.value = 850 / 20; }
  const t = AC.currentTime, E = liveEng;
  [E.cs.offset, E.amp.gain, E.thr.gain, E.tg.gain].forEach(p => p.cancelScheduledValues(t));
  E.cs.offset.setTargetAtTime(7800 / 20, t, .75); E.amp.gain.setTargetAtTime(.9, t, .05); E.thr.gain.setTargetAtTime(1, t, .1); E.tg.gain.setTargetAtTime(.05, t, .8);
}
function revOff() {
  if (!liveEng) return; const t = AC.currentTime, E = liveEng;
  [E.cs.offset, E.amp.gain, E.thr.gain, E.tg.gain].forEach(p => p.cancelScheduledValues(t));
  E.cs.offset.setTargetAtTime(850 / 20, t, .45); E.thr.gain.setTargetAtTime(.45, t, .1); E.tg.gain.setTargetAtTime(0, t, .1); E.amp.gain.setTargetAtTime(0, t + .15, .35);
  for (let i = 0; i < 4; i++) V.pop(G, t + .05 + i * .09 + Math.random() * .04, .5 + Math.random() * .5, (Math.random() - .5) * .8);
  V.blow(G, t + .02, .8);
}
const PADS = [['rev', 'REV', 'R'], ['blow', 'Blow-off', 'B'], ['screech', 'Pisk opon', 'S'], ['pops', 'Strzały', 'P'], ['whisper', 'Szept', 'W'], ['crash', 'Crash', 'C'], ['hit', 'Cowbell', 'H']];
const PAD_TIP = { rev: 'Przytrzymaj: silnik rozkręca się do 7800 obr/min. Puść: blow-off i strzały', blow: 'Syk zaworu upustowego turbo', screech: 'Pisk opon w poślizgu', pops: 'Strzały z wydechu przy hamowaniu silnikiem', whisper: 'Szept z pogłosem (kierunek losowy)', crash: 'Talerz crash', hit: 'Pojedyncze uderzenie cowbella' };
function paneEngine(pane) {
  const w = el('div', 'eng'), left = el('div'), right = el('div');
  left.innerHTML = '<canvas id="tach" width="200" height="200" aria-label="Obrotomierz silnika"></canvas>';
  const pads = el('div', 'pads');
  PADS.forEach(([id, name, key]) => {
    const b = el('button', 'pad' + (id === 'rev' ? ' rev' : ''), `${name}<small>${id === 'rev' ? 'przytrzymaj · ' : ''}${key}</small>`); b.dataset.tip = PAD_TIP[id]; b.id = 'pad-' + id;
    if (id === 'rev') {
      b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } b.classList.add('hold'); revOn(); });
      const off = () => { if (b.classList.contains('hold')) { b.classList.remove('hold'); revOff(); } };
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
    } else b.addEventListener('pointerdown', () => { ensureAudio(); FX[id](); });
    pads.appendChild(b);
  });
  right.appendChild(pads);
  right.appendChild(el('p', 'hint', 'Obrotomierz pokazuje obroty silnika z utworu i z pada REV. W utworze silnik gra w sekcjach z włączoną warstwą „Auto": bieg jałowy w Intro, przyspieszanie w Build-upie, pisk opon w Przerwie, odjazd w Outro. W dropie zwykle go wyłączamy, bo zajmuje pasmo basu.'));
  w.append(left, right); pane.appendChild(w);
}

/* --- sekcja (inspektor) */
function paneSection(pane) {
  sel = clamp(sel, 0, P.sections.length - 1); const s = P.sections[sel], g = el('div', 'insp');
  g.innerHTML = `<label>Nazwa</label><div><input type="text" id="iName" maxlength="24" value="${s.name.replace(/"/g, '&quot;')}"></div>
    <label>Rodzaj</label><div><select id="iKind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${k === s.kind ? ' selected' : ''}>${v}</option>`).join('')}</select></div>
    <label>Długość</label><div class="step"><button id="iM" aria-label="Mniej taktów">−</button><b id="iB" style="min-width:56px;text-align:center">${s.bars} takt.</b><button id="iP" aria-label="Więcej taktów">+</button></div>
    <label>Warstwy</label><div class="togs">${TRK.map(t => `<button class="tog${s.layers[t.id] ? ' on' : ''}" style="--col:${COL[t.id]}" data-l="${t.id}" aria-pressed="${!!s.layers[t.id]}">${t.name}</button>`).join('')}</div>
    <label>Co robi</label><div style="color:var(--tx2);max-width:60ch">${KIND_INFO[s.kind]}</div>
    <label>Sekcja</label><div class="acts"><button class="btn" id="iPlay">Graj od tej sekcji</button><button class="btn" id="iDup">Duplikuj</button><button class="btn" id="iDel">Usuń</button></div>
    <label>Opcje</label><div class="acts"><label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" id="oFill"${P.fill ? ' checked' : ''}> fill basu na końcu dropu</label><label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" id="oRoll"${P.hatRoll ? ' checked' : ''}> rolka hi-hatów co 4 takty</label></div>`;
  pane.appendChild(g);
  const re = () => { renderArrangement(); renderEditor(); tutTouch(); };
  $('#iName', g).addEventListener('change', e => mutate(() => { s.name = e.target.value.slice(0, 24) || KINDS[s.kind]; renderArrangement(); }));
  $('#iKind', g).addEventListener('change', e => mutate(() => { s.kind = e.target.value; re(); }));
  $('#iM', g).addEventListener('click', () => mutate(() => { s.bars = Math.max(1, s.bars - 1); re(); }));
  $('#iP', g).addEventListener('click', () => mutate(() => { s.bars = Math.min(32, s.bars + 1); re(); }));
  g.querySelectorAll('.tog').forEach(b => b.addEventListener('click', () => mutate(() => { s.layers[b.dataset.l] = s.layers[b.dataset.l] ? 0 : 1; re(); })));
  $('#iPlay', g).addEventListener('click', () => play(sel));
  $('#iDup', g).addEventListener('click', () => mutate(() => { P.sections.splice(sel + 1, 0, structuredClone(s)); sel++; re(); }));
  $('#iDel', g).addEventListener('click', () => { if (P.sections.length < 2) { flash('Projekt musi mieć co najmniej jedną sekcję.'); return; } mutate(() => { P.sections.splice(sel, 1); sel = Math.max(0, sel - 1); re(); }); });
  $('#oFill', g).addEventListener('change', e => { P.fill = e.target.checked; save(); });
  $('#oRoll', g).addEventListener('change', e => { P.hatRoll = e.target.checked; save(); });
}

/* ================================================================== mikser */
function renderMixer() {
  const host = $('#mixer'); host.innerHTML = '';
  [...TRK, { id: 'master', name: 'Master' }].forEach(t => {
    const strip = el('div', 'strip' + (t.id === 'master' ? ' master' : '')); if (t.id !== 'master') strip.style.setProperty('--col', COL[t.id]);
    strip.appendChild(el('div', 'sh', t.name));
    if (t.id !== 'master') {
      const pan = el('div', 'sp-pan');
      pan.appendChild(Knob({ label: 'Pan', min: -1, max: 1, step: .05, def: 0, size: 34, sm: true, tip: `Pan: ${t.name}. Dwuklik = środek`, get: () => P.pan[t.id], set: v => { P.pan[t.id] = v; if (G) applyParams(G); }, commit: save, fmt: v => Math.abs(v) < .03 ? 'C' : (v < 0 ? 'L' : 'R') + Math.round(Math.abs(v) * 100), color: COL[t.id] }));
      strip.appendChild(pan);
      const ms = el('div', 'sms'); ms.innerHTML = `<button class="ms-b m${P.mute[t.id] ? ' on' : ''}" data-tip="Wycisz">M</button><button class="ms-b s${P.solo[t.id] ? ' on' : ''}" data-tip="Solo">S</button>`;
      ms.children[0].addEventListener('click', () => toggleMS(t.id, 'mute')); ms.children[1].addEventListener('click', () => toggleMS(t.id, 'solo'));
      strip.appendChild(ms);
    } else strip.appendChild(el('div', '', '&nbsp;')).style.height = '66px';
    const fm = el('div', 'fm'), db = el('div', 'db'); db.dataset.tip = 'Poziom w dB. Klik = 0 dB';
    fm.appendChild(Fader(t.id, db));
    const cv = el('canvas', 'meter'); cv.width = 9; cv.height = 200; meterCv[t.id] = cv; fm.appendChild(cv);
    strip.append(fm, db); host.appendChild(strip);
  });
}

/* ================================================================ biblioteka */
function renderBrowser() {
  const b = $('#browser'); b.innerHTML = '';
  const grp = (title, items, note) => {
    const g = el('div', 'bgrp'); g.appendChild(el('div', 'bh', title)); items.forEach(i => g.appendChild(i)); if (note) g.appendChild(el('div', 'bnote', note)); b.appendChild(g);
  };
  const item = (txt, fn, cls = '', n = '', tip = '') => { const i = el('button', 'bi ' + cls, `<span class="n">${n}</span><span>${txt}</span>`); if (tip) i.dataset.tip = tip; i.addEventListener('click', fn); return i; };
  grp('Presety', Object.keys(PRESETS).map(n => item(n, () => applyPreset(n), '', '', 'Wczytuje tempo, tonację, wzór i brzmienie')));
  grp('Wzory', [item('Losuj wzór', randomize, '', '', '', ), item('Pusty wzór', () => { mutate(() => { P.pat = emptyPattern(); }); refreshAll(); flash('Wyczyszczono wzór.'); }), item('Wzór domyślny', () => { mutate(() => { P.pat = defaultPattern(); }); refreshAll(); })]);
  if (typeof LESSONS !== 'undefined') grp('Samouczek', LESSONS.map((l, i) => { const x = item(l.title, () => tutStart(i), tutIndex === i && tutOpen ? 'cur' : '', String(i + 1)); if (tutDone[l.id]) x.appendChild(el('span', 'ck', '✓')); return x; }), 'Interaktywne lekcje. Każda podświetla odpowiedni element i może wykonać krok za Ciebie.');
}
function applyPreset(name) {
  const pr = PRESETS[name]; if (!pr) return;
  snap(); const f = structuredClone(DEFAULT);
  Object.assign(P.k, f.k, pr.k); P.bpm = pr.bpm; P.transpose = pr.transpose; P.seed = pr.seed; P.pat = pr.pattern === 'default' ? defaultPattern() : randomPattern(pr.pattern); P.sections = defaultSections();
  sel = 0; save(); refreshAll(); flash('Wczytano preset: ' + name);
}
function randomize() { snap(); P.seed = Math.floor(Math.random() * 99999); P.pat = randomPattern(P.seed); save(); refreshAll(); flash('Wylosowano nowy wzór (seed ' + P.seed + ').'); }

/* ================================================================ projekt / eksport */
function newProject() { snap(); const n = structuredClone(DEFAULT); n.pat = emptyPattern(); n.name = 'Nowy projekt'; replaceState(n); sel = 0; save(); refreshAll(); flash('Utworzono pusty projekt.'); }
function saveProject() {
  const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' })); a.download = (P.name || 'projekt').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '.phonk.json';
  document.body.appendChild(a); a.click(); a.remove(); flash('Zapisano projekt do pliku.');
}
async function openProject(file) {
  try { const j = JSON.parse(await file.text()); if (!j.pat || !j.sections) throw new Error('to nie jest projekt Phonk Studio'); snap(); replaceState(j); sel = 0; save(); refreshAll(); flash('Wczytano projekt: ' + P.name); }
  catch (e) { flash('Nie udało się otworzyć pliku: ' + e.message, 6000); }
}
async function doExport() {
  const btn = $('#btnExport'); btn.disabled = true; $('#busy').hidden = false;
  try {
    const buf = await renderBuffer(structuredClone(P)), pk = peakOf(buf), norm = pk > 0 ? .89 / pk : 1;
    const blob = encodeWav(buf, norm), a = el('a');
    a.href = URL.createObjectURL(blob); a.download = `${(P.name || 'phonk_drift').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_')}_${P.bpm}bpm.wav`; document.body.appendChild(a); a.click(); a.remove();
    flash(`Wyeksportowano: ${buf.duration.toFixed(1)} s, peak ${(20 * Math.log10(pk)).toFixed(1)} dBFS → -1 dBFS.`, 8000);
  } catch (err) { console.error(err); flash('Błąd renderowania: ' + err.message, 8000); }
  $('#busy').hidden = true; btn.disabled = false;
}

/* ================================================================== menu */
function openDialog(title, html) {
  const d = $('#dlg'); d.innerHTML = `<div class="dh">${title}</div><div class="db2">${html}</div><div class="df"><button class="btn" id="dlgOk">Zamknij</button></div>`;
  $('#dlgOk', d).addEventListener('click', () => d.close()); d.showModal();
}
function showKeys() {
  openDialog('Skróty klawiszowe', `<table>${[['Spacja', 'Odtwarzaj / stop'], ['Ctrl/⌘ + Z', 'Cofnij'], ['Ctrl/⌘ + Shift + Z', 'Ponów'], ['R (przytrzymaj)', 'Rozkręć silnik'], ['B', 'Blow-off'], ['S', 'Pisk opon'], ['P', 'Strzały z wydechu'], ['W', 'Szept'], ['C', 'Crash'], ['H', 'Uderzenie cowbella'], ['Dwuklik na knobie', 'Wartość domyślna'], ['Shift + przeciąganie', 'Precyzyjna zmiana']].map(([k, d]) => `<tr><td><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table>`);
}
function buildMenus() {
  const MENUS = [
    ['Plik', [['Nowy pusty projekt', '', newProject], ['Zapisz projekt (.json)', '', saveProject], ['Otwórz projekt…', '', () => $('#file').click()], '-', ['Eksport WAV…', '', doExport]]],
    ['Edycja', [['Cofnij', 'Ctrl+Z', doUndo], ['Ponów', 'Ctrl+Shift+Z', doRedo], '-', ['Losuj wzór', '', randomize]]],
    ['Presety', Object.keys(PRESETS).map(n => [n, '', () => applyPreset(n)])],
    ['Pomoc', [['Samouczek: krok po kroku', '', () => tutStart(0)], ['Kontrola jakości utworu', '', () => tutStart(QC_INDEX)], '-', ['Skróty klawiszowe', '', showKeys]]],
  ];
  const nav = $('#menus'); nav.innerHTML = '';
  MENUS.forEach(([label, items]) => {
    const m = el('div', 'mn'), b = el('button', '', label), dd = el('div', 'dd'); b.setAttribute('aria-haspopup', 'true');
    items.forEach(it => { if (it === '-') { dd.appendChild(el('hr')); return; } const x = el('button', '', `<span>${it[0]}</span><small>${it[1]}</small>`); x.addEventListener('click', () => { closeMenus(); it[2](); }); dd.appendChild(x); });
    b.addEventListener('click', e => { e.stopPropagation(); const was = m.classList.contains('open'); closeMenus(); if (!was) m.classList.add('open'); });
    b.addEventListener('mouseenter', () => { if (document.querySelector('.mn.open') && !m.classList.contains('open')) { closeMenus(); m.classList.add('open'); } });
    m.append(b, dd); nav.appendChild(m);
  });
}
function closeMenus() { document.querySelectorAll('.mn.open').forEach(x => x.classList.remove('open')); }
function doUndo() { if (undo()) { refreshAll(); flash('Cofnięto.'); } else flash('Nie ma czego cofać.'); }
function doRedo() { if (redo()) { refreshAll(); flash('Ponowiono.'); } else flash('Nie ma czego ponowić.'); }

/* ================================================================ transport */
function syncTransport() {
  $('#bpm').value = P.bpm; $('#loop').value = P.loop; $('#projName').value = P.name;
  $('#key').innerHTML = arr(12, i => i - 5).map(tr => `<option value="${tr}"${tr === P.transpose ? ' selected' : ''}>${NAMES[((tr % 12) + 12) % 12]} moll</option>`).join('');
}
function refreshAll() {
  sel = clamp(sel, 0, P.sections.length - 1); syncTransport(); renderBrowser(); renderArrangement(); renderEditor(); renderMixer(); if (G) applyParams(G); tutTouch();
}
function tutTouch() { if (typeof tutOnChange === 'function') tutOnChange(); }

function initUI() {
  $('#brand').innerHTML = SVG.logo + '<span>PHONK DRIFT STUDIO</span>';
  $('#btnStop').innerHTML = SVG.stop; $('#btnPlay').innerHTML = SVG.play;
  buildMenus();
  $('#btnPlay').addEventListener('click', () => play(0)); $('#btnStop').addEventListener('click', stop);
  $('#btnExport').addEventListener('click', doExport); $('#btnAddSec').addEventListener('click', () => mutate(() => { P.sections.push({ name: 'Drop ' + (P.sections.length + 1), kind: 'drop', bars: 4, layers: LY(1, 1, 1, 0, 1) }); sel = P.sections.length - 1; refreshAll(); }));
  $('#zoomIn').addEventListener('click', () => { ZOOM = Math.min(64, ZOOM + 6); renderArrangement(); }); $('#zoomOut').addEventListener('click', () => { ZOOM = Math.max(10, ZOOM - 6); renderArrangement(); });
  $('#bpm').addEventListener('change', e => { snap(); P.bpm = clamp(Math.round(+e.target.value) || 140, 90, 190); e.target.value = P.bpm; if (G) applyParams(G); save(); renderArrangement(); });
  $('#key').addEventListener('change', e => { snap(); P.transpose = +e.target.value; save(); renderEditor(); });
  $('#loop').addEventListener('change', e => { P.loop = e.target.value; save(); });
  $('#projName').addEventListener('change', e => { P.name = e.target.value.slice(0, 40) || 'Bez tytułu'; save(); });
  $('#file').addEventListener('change', e => { if (e.target.files[0]) openProject(e.target.files[0]); e.target.value = ''; });
  $('#arrHeads').addEventListener('click', e => { const b = e.target.closest('.ms-b'); if (b) toggleMS(b.dataset.t, b.dataset.k); });
  document.addEventListener('click', e => { if (!e.target.closest('.mn')) closeMenus(); });
  document.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); $('#tip').textContent = t ? t.dataset.tip : 'Najedź na element, aby zobaczyć opis.'; });
  const KEYS = { b: 'blow', s: 'screech', p: 'pops', w: 'whisper', c: 'crash', h: 'hit' };
  let revKey = false;
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeMenus(); return; }
    if (e.target.matches('input,select,textarea') || $('#dlg').open) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) playing ? stop() : play(0); return; }
    const k = e.key.toLowerCase();
    if (k === 'r' && !revKey) { revKey = true; const p = $('#pad-rev'); if (p) p.classList.add('hold'); revOn(); }
    else if (KEYS[k] && !e.repeat) { ensureAudio(); FX[KEYS[k]](); }
  });
  addEventListener('keyup', e => { if (e.key.toLowerCase() === 'r' && revKey) { revKey = false; const p = $('#pad-rev'); if (p) p.classList.remove('hold'); revOff(); } });
  refreshAll(); frame();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => flash('Zapisano do pracy offline.')).catch(() => { /* bez offline */ });
  }
  window.__studio = { P, renderBuffer, peakOf, layout, totalBars, scheduleStep, V, play, stop, setTab, refreshAll, get G() { return G; }, get AC() { return AC; } };
}
