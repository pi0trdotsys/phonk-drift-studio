'use strict';
/* ============================================================ pomocnicze UI */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SVG = {
  play: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" fill="currentColor"/></svg>',
  logo: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><defs><linearGradient id="lgo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa13d"/><stop offset="1" stop-color="#d93a1c"/></linearGradient></defs><rect width="20" height="20" rx="5" fill="url(#lgo)"/><g transform="scale(.039) rotate(-9 256 270)" fill="#fff"><rect x="226" y="128" width="60" height="44" rx="14"/><path d="M190 168H322Q336 168 340 182L376 340Q380 356 364 356H148Q132 356 136 340L172 182Q176 168 190 168Z"/><ellipse cx="256" cy="356" rx="118" ry="20" fill="#c8330f"/></g></svg>',
};
const COL = { drums: '#d08a52', bass: '#6c9bd2', cow: '#d2b258', lead: '#e0786b', keys: '#4fb5b0', vox: '#d98cb6', fx: '#b9c26a', car: '#7fb08a', atm: '#a08ac0' };
const KIND_COL = { intro: '#7c8791', build: '#d0a04a', drop: '#cf5d4c', break: '#6c9bd2', outro: '#8d8d8d' };
let sel = 0, tab = 'seq', tachRpm = 0, editPatId = null, secClip = null;
const meterCv = {}, meterState = {};

function flash(msg, ms = 4000) { $('#msg').textContent = msg; clearTimeout(flash.t); flash.t = setTimeout(() => { $('#msg').textContent = ''; }, ms); }
function mutate(fn) { snap(); fn(); save(); }
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const isTouch = () => matchMedia('(pointer: coarse)').matches;

/* ====================================================== motyw i język */
const THEME_KEY = 'phonkStudio.theme';
let THEME = 'auto';
function applyTheme(mode, persist = true) {
  THEME = ['auto', 'dark', 'light'].includes(mode) ? mode : 'auto';
  if (persist) { try { localStorage.setItem(THEME_KEY, THEME); } catch (e) { /* ok */ } }
  const eff = THEME === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : THEME;
  document.documentElement.dataset.theme = eff;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = eff === 'light' ? '#e9ebee' : '#17181a';
  if (typeof roll !== 'undefined' && roll) roll.draw();
}
function applyStaticText() {
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-tip]').forEach(e => { e.dataset.tip = t(e.dataset.i18nTip); });
  document.querySelectorAll('[data-i18n-label]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nLabel)); });
  $('#tip').textContent = t('tip.default');
  document.title = t('app.title');
}
function changeLang(l) {
  setLang(l); applyStaticText(); buildMenus(); syncTransport(); refreshAll(); if (typeof tutRerender === 'function') tutRerender();
  flash(t('msg.lang'));
}

/* =================================================================== knob */
function Knob(o) {
  const size = o.size || 44, root = el('div', 'knob' + (o.sm ? ' sm' : '')); root.tabIndex = 0; root.setAttribute('role', 'slider');
  root.setAttribute('aria-label', o.label); root.setAttribute('aria-valuemin', o.min); root.setAttribute('aria-valuemax', o.max);
  if (o.color) root.style.setProperty('--kc', o.color);
  if (o.tip) root.dataset.tip = o.tip;
  if (o.id) root.id = o.id;
  root.innerHTML = `<svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true"><path class="kt"/><path class="kv"/><circle class="kb" cx="22" cy="22" r="11"/><line class="kp"/></svg><div class="kl">${esc(o.label)}</div><div class="kn"></div>`;
  const a0 = 135, a1 = 405, C = 22, R = 17, fmt = o.fmt || (v => v.toFixed(2));
  const pt = (a, r) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
  const arc = (f, tt) => { const [x0, y0] = pt(f, R), [x1, y1] = pt(tt, R); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${(tt - f) > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  function paint() {
    const v = o.get(), f = clamp((v - o.min) / (o.max - o.min), 0, 1), a = a0 + (a1 - a0) * f;
    $('.kt', root).setAttribute('d', arc(a0, a1)); $('.kv', root).setAttribute('d', f > .004 ? arc(a0, a) : '');
    const [x0, y0] = pt(a, 4), [x1, y1] = pt(a, 10), p = $('.kp', root);
    p.setAttribute('x1', x0); p.setAttribute('y1', y0); p.setAttribute('x2', x1); p.setAttribute('y2', y1);
    $('.kn', root).textContent = fmt(v); root.setAttribute('aria-valuenow', v); root.setAttribute('aria-valuetext', fmt(v));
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
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4 }[e.key];
    if (e.key === 'Home') { e.preventDefault(); setv(o.min); if (o.commit) o.commit(); return; }
    if (e.key === 'End') { e.preventDefault(); setv(o.max); if (o.commit) o.commit(); return; }
    if (!d) return;
    e.preventDefault(); setv(o.get() + d * step * (e.shiftKey ? 1 : 5)); if (o.commit) o.commit();
  });
  paint(); root.paint = paint; return root;
}
function kSet(key, v) { P.k[key] = v; if (G) applyParams(G); }
function KK(key, label, min, max, step, tip, color) {
  return Knob({ id: 'kn-' + key, label, min, max, step, def: DEFAULT.k[key], get: () => P.k[key], set: v => kSet(key, v), commit: save, tip, color });
}
/* knob w skali logarytmicznej (częstotliwości): wartość w Hz, ruch w skali log */
function LogKnob(o) {
  const lo = Math.log(o.min), hi = Math.log(o.max), toN = v => (Math.log(clamp(v, o.min, o.max)) - lo) / (hi - lo), fromN = n => Math.exp(lo + n * (hi - lo));
  return Knob({ ...o, min: 0, max: 1, step: .005, def: toN(o.def), get: () => toN(o.get()), set: n => o.set(Math.round(fromN(n))), fmt: n => { const f = fromN(n); return f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 0 : 1) + 'k' : Math.round(f) + ''; } });
}

/* ================================================================= fader */
const FMIN = -48, FMAX = 6, fpos = db => clamp((db - FMIN) / (FMAX - FMIN), 0, 1);
function dbText(db) { return db <= -47.9 ? '-∞' : (db > 0 ? '+' : '') + db.toFixed(1); }
function Fader(id, readout) {
  const root = el('div', 'fader'); root.tabIndex = 0; root.setAttribute('role', 'slider'); root.setAttribute('aria-label', t('mixer.level', { name: id === 'master' ? t('trk.master') : trkName(id) }));
  root.setAttribute('aria-valuemin', -60); root.setAttribute('aria-valuemax', FMAX);
  root.innerHTML = '<div class="ft"></div>' + [6, 0, -6, -12, -24, -48].map(m => `<span class="fs" aria-hidden="true" style="bottom:calc(6px + (100% - 12px)*${fpos(m)})">${m === -48 ? '∞' : m}</span>`).join('') + '<div class="fth"></div>';
  const th = $('.fth', root);
  const paint = () => { th.style.bottom = `calc(6px + (100% - 12px)*${fpos(P.mixdb[id])})`; readout.textContent = dbText(P.mixdb[id]); root.setAttribute('aria-valuenow', P.mixdb[id]); root.setAttribute('aria-valuetext', dbText(P.mixdb[id]) + ' dB'); };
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
  for (const n of [...TRK.map(x => x.id), 'master']) {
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
  const tm = AC.currentTime; G.engines = G.engines.filter(E => E.endT > tm);
  let best = 0, ba = .02;
  for (const E of G.engines) { const a = E.amp.gain.value; if (a > ba) { ba = a; best = E.cs.offset.value * E.div; } }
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
  tx.fillStyle = '#8f969f'; tx.font = mono(s * .042); tx.fillText('RPM × 1000', c0, c0 - R * .3);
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
function secAtBar(bar) { const Ls = layout(P); return Ls.find(s => bar < s.startBar + s.bars) || Ls[Ls.length - 1]; }
function playBar(bar, opts = {}) {
  newGraph(); if (AC.state === 'suspended') AC.resume();
  const total = totalBars(P); bar = clamp(Math.floor(bar), 0, total - 1);
  const mode = opts.loop || P.loop, s = secAtBar(bar);
  loopOverride = opts.loop || null; gstep = bar * 16; loopFrom = 0; loopTo = total * 16;
  if (mode === 'section') { loopFrom = s.startBar * 16; loopTo = (s.startBar + s.bars) * 16; }
  else if (mode === 'range' && P.loopRange) { loopFrom = P.loopRange[0] * 16; loopTo = P.loopRange[1] * 16; }
  nextTime = AC.currentTime + .1; playing = true; queue = []; endAt = null; lastCur = null;
  clearInterval(timer); timer = setInterval(pump, 25); setPlayUi();
}
function play(si = 0, opts = {}) { const Ls = layout(P); playBar(Ls[clamp(si, 0, Ls.length - 1)].startBar, opts); }
function playDefault() {
  if (P.loop === 'range' && P.loopRange) return playBar(P.loopRange[0]);
  if (P.loop === 'section') return play(sel);
  play(0);
}
function pump() {
  if (!playing) return;
  const Ls = layout(P), sl = beatOf(P) / 4, mode = loopOverride || P.loop;
  if (mode === 'range' && P.loopRange) { loopFrom = P.loopRange[0] * 16; loopTo = P.loopRange[1] * 16; }
  while (nextTime < AC.currentTime + .15) {
    const total = totalBars(P) * 16, to = (mode === 'section' || mode === 'range') ? Math.min(loopTo, total) : total;
    if (gstep >= to) {
      if (mode !== 'off') gstep = (mode === 'section' || mode === 'range') ? loopFrom : 0;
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
function setPlayUi() {
  const b = $('#btnPlay'); b.classList.toggle('on', playing); b.setAttribute('aria-pressed', playing);
  b.dataset.tip = playing ? t('tip.pause') : t('tip.play');
}
function clearPos() {
  $('#tBars').textContent = '001.1.01'; $('#tClock').textContent = '00:00.0'; $('#tSec').textContent = '—';
  const ph = $('.playhead'); if (ph) ph.style.display = 'none';
  document.querySelectorAll('.sec.now').forEach(x => x.classList.remove('now'));
  document.querySelectorAll('.sq-c.now').forEach(x => x.classList.remove('now'));
  if (roll) roll.setPlayhead(-1);
  lastCol = -1; lastSi = -1;
}
let lastCol = -1, lastSi = -1, seqCols = [];
function setPos(cur) {
  lastCur = cur; const r = cur.ref; if (!r) return;
  $('#tBars').textContent = `${String(r.gbar + 1).padStart(3, '0')}.${Math.floor(r.step / 4) + 1}.${String(r.step % 4 + 1).padStart(2, '0')}`;
  const secs = cur.g * 60 / P.bpm / 4, m = Math.floor(secs / 60);
  $('#tClock').textContent = `${String(m).padStart(2, '0')}:${(secs - m * 60).toFixed(1).padStart(4, '0')}`;
  $('#tSec').textContent = secName(P, r.si);
  const ph = $('.playhead'), x = cur.g / 16 * ZOOM;
  if (ph) { ph.style.display = 'block'; ph.style.transform = `translateX(${x}px)`; }
  const sc = $('#arrScroll'); if (sc && (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 30)) sc.scrollLeft = Math.max(0, x - 40);
  if (r.si !== lastSi) { lastSi = r.si; document.querySelectorAll('.sec').forEach(s => s.classList.toggle('now', +s.dataset.i === r.si)); }
  const pat = patOfSec(P, r.sec);
  if (pat.id === editPatId) {
    const idx = (r.bar % pat.bars) * 16 + r.step, pg = idx - pageStart();
    if (idx !== lastCol) {
      if (lastCol >= 0 && seqCols[lastCol - pageStart()]) seqCols[lastCol - pageStart()].forEach(c => c.classList.remove('now'));
      const cols = seqCols[pg]; if (cols) cols.forEach(c => c.classList.add('now'));
      lastCol = idx; if (roll) roll.setPlayhead(pg);
    }
  } else if (lastCol >= 0) { seqCols.forEach(cs => cs && cs.forEach(c => c.classList.remove('now'))); lastCol = -1; if (roll) roll.setPlayhead(-1); }
}
function frame() {
  requestAnimationFrame(frame);
  if (AC && playing) { const now = AC.currentTime; let cur = null; while (queue.length && queue[0].t <= now) cur = queue.shift(); if (cur) setPos(cur); }
  drawTach(); drawMeters();
}

/* ================================================================== mikser */
function renderMixer() {
  const host = $('#mixer'); host.innerHTML = '';
  [...TRK, { id: 'master' }].forEach(tr => {
    const name = tr.id === 'master' ? t('trk.master') : trkName(tr.id);
    const strip = el('div', 'strip' + (tr.id === 'master' ? ' master' : '')); strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', name);
    if (tr.id !== 'master') strip.style.setProperty('--col', COL[tr.id]);
    strip.appendChild(el('div', 'sh', esc(tr.id === 'fx' ? t('trk.fx.short') : name)));
    if (tr.id !== 'master') {
      const pan = el('div', 'sp-pan');
      pan.appendChild(Knob({ label: t('mixer.pan'), min: -1, max: 1, step: .05, def: 0, size: 34, sm: true, tip: t('tip.pan', { name }), get: () => P.pan[tr.id], set: v => { P.pan[tr.id] = v; if (G) applyParams(G); }, commit: save, fmt: v => Math.abs(v) < .03 ? 'C' : (v < 0 ? 'L' : 'R') + Math.round(Math.abs(v) * 100), color: COL[tr.id] }));
      strip.appendChild(pan);
      const ms = el('div', 'sms');
      ms.innerHTML = `<button class="ms-b m${P.mute[tr.id] ? ' on' : ''}" data-tip="${esc(t('tip.mute'))}" aria-label="${esc(t('mixer.mute', { name }))}" aria-pressed="${!!P.mute[tr.id]}">M</button><button class="ms-b s${P.solo[tr.id] ? ' on' : ''}" data-tip="${esc(t('tip.solo'))}" aria-label="${esc(t('mixer.solo', { name }))}" aria-pressed="${!!P.solo[tr.id]}">S</button>`;
      ms.children[0].addEventListener('click', () => toggleMS(tr.id, 'mute')); ms.children[1].addEventListener('click', () => toggleMS(tr.id, 'solo'));
      strip.appendChild(ms);
    } else strip.appendChild(el('div', 'sp-spacer'));
    const fm = el('div', 'fm'), db = el('div', 'db'); db.dataset.tip = t('tip.db'); db.setAttribute('role', 'button'); db.tabIndex = 0;
    db.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); db.click(); } });
    fm.appendChild(Fader(tr.id, db));
    const cv = el('canvas', 'meter'); cv.width = 9; cv.height = 200; cv.setAttribute('aria-hidden', 'true'); meterCv[tr.id] = cv; fm.appendChild(cv);
    strip.append(fm, db); host.appendChild(strip);
  });
}
function toggleMS(id, k) {
  P[k][id] = !P[k][id];
  if (G) applyParams(G); save(); renderArrangement(); renderMixer();
}

/* ================================================================ projekt / eksport */
function newProject() { snap(); const n = structuredClone(DEFAULT); n.patterns = [emptyPattern(2, 'A')]; n.name = t('proj.new'); replaceState(n); sel = 0; editPatId = null; save(); refreshAll(); flash(t('msg.newproj')); }
function fileBase() { return (P.name || t('proj.untitled')).replace(/[^\p{L}\p{N}\-_ ]+/gu, '').trim().replace(/\s+/g, '_') || 'phonk'; }
function saveProject() {
  const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' })); a.download = fileBase() + '.phonk.json';
  document.body.appendChild(a); a.click(); a.remove(); flash(t('msg.saved'));
}
async function openProject(file) {
  try { const j = JSON.parse(await file.text()); if (!(j.patterns || j.pat) || !j.sections) throw new Error(t('err.notproject')); snap(); replaceState(j); sel = 0; editPatId = null; save(); refreshAll(); flash(t('msg.opened', { name: P.name || t('proj.untitled') })); }
  catch (e) { flash(t('err.open', { msg: e.message }), 6000); }
}
let exportJob = null;
async function doExport() {
  const btn = $('#btnExport'); if (exportJob) return; btn.disabled = true;
  const sig = { cancelled: false }, bar = $('#busyBar'), lab = $('#busyLabel'); exportJob = sig;
  bar.value = 0; lab.textContent = t('busy.schedule'); $('#busy').hidden = false; $('#busyCancel').focus();
  try {
    const buf = await renderBuffer(structuredClone(P), (f, phase) => { bar.value = f; $('#busyPct').textContent = Math.round(f * 100) + '%'; lab.textContent = t(phase === 'schedule' ? 'busy.schedule' : 'busy.render'); }, { signal: sig });
    const pk = peakOf(buf), norm = pk > 0 ? .89 / pk : 1, blob = encodeWav(buf, norm), a = el('a');
    a.href = URL.createObjectURL(blob); a.download = `${fileBase()}_${P.bpm}bpm.wav`; document.body.appendChild(a); a.click(); a.remove();
    flash(t('msg.exported', { dur: buf.duration.toFixed(1), peak: (20 * Math.log10(pk)).toFixed(1) }), 8000);
  } catch (err) { if (!sig.cancelled) { console.error(err); flash(t('err.render', { msg: err.message }), 8000); } else flash(t('msg.cancelled')); }
  $('#busy').hidden = true; btn.disabled = false; exportJob = null; btn.focus();
}
function cancelExport() { if (exportJob) { exportJob.cancelled = true; if (exportJob.onCancel) exportJob.onCancel(); } }

/* ---- link do projektu */
async function copyShareLink() {
  try {
    const code = await encodeShare(P), url = location.origin + location.pathname + '#p=' + code;
    try { await navigator.clipboard.writeText(url); flash(t('msg.linkcopied', { n: url.length }), 6000); return; } catch (e) { /* brak dostępu do schowka */ }
    const d = $('#dlg'); d.innerHTML = `<div class="dh">${esc(t('share.title'))}</div><div class="db2"><p>${esc(t('share.manual'))}</p><input id="shareUrl" type="text" readonly style="width:100%" aria-label="${esc(t('share.title'))}"></div><div class="df"><button class="btn" id="dlgOk">${esc(t('dlg.close'))}</button></div>`;
    $('#shareUrl').value = url; $('#dlgOk').onclick = () => d.close(); d.showModal(); $('#shareUrl').select();
  } catch (e) { flash(t('err.share', { msg: e.message }), 6000); }
}
async function offerSharedProject() {
  const code = shareCodeFromHash(location.hash); if (!code) return;
  const clear = () => history.replaceState(null, '', location.pathname + location.search);
  let proj; try { proj = await decodeShare(code); } catch (e) { clear(); flash(t('err.badlink'), 7000); return; }
  const d = $('#dlg'), np = normalize(proj);
  d.innerHTML = `<div class="dh">${esc(t('share.open.title'))}</div><div class="db2"><p>${esc(t('share.open.body', { name: np.name || t('proj.untitled'), bpm: np.bpm, bars: totalBars(np) }))}</p></div><div class="df"><button class="btn" id="shNo">${esc(t('dlg.cancel'))}</button> <button class="btn primary" id="shYes">${esc(t('share.open.yes'))}</button></div>`;
  $('#shNo').onclick = () => { clear(); d.close(); };
  $('#shYes').onclick = () => { snap(); replaceState(proj); sel = 0; editPatId = null; save(); refreshAll(); clear(); d.close(); flash(t('msg.sharedopened')); };
  d.addEventListener('cancel', clear, { once: true }); d.showModal(); $('#shYes').focus();
}

/* ================================================================== menu */
function openDialog(title, html) {
  const d = $('#dlg'); d.innerHTML = `<div class="dh">${esc(title)}</div><div class="db2">${html}</div><div class="df"><button class="btn" id="dlgOk">${esc(t('dlg.close'))}</button></div>`;
  $('#dlgOk', d).addEventListener('click', () => d.close()); d.showModal();
}
function showKeys() {
  const rows = [['Space', 'k.space'], ['Ctrl/⌘ + Z', 'k.undo'], ['Ctrl/⌘ + Shift + Z', 'k.redo'], ['Ctrl/⌘ + C / V / D', 'k.copy'], ['Alt + ← / →', 'k.move'], ['Ctrl/⌘ + wheel', 'k.zoom'],
    ['R', 'k.rev'], ['B S P W C H G U K F O D I J', 'k.fx'], ['← → ↑ ↓, Space, V', 'k.grid'], ['Shift', 'k.fine']];
  openDialog(t('dlg.keys'), `<table>${rows.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(t(d))}</td></tr>`).join('')}</table>`);
}
function buildMenus() {
  const radio = (label, on, fn) => ({ label, check: on, fn });
  const MENUS = [
    [t('menu.file'), [[t('menu.new'), '', newProject], [t('menu.save'), '', saveProject], [t('menu.open'), '', () => $('#file').click()], '-', [t('menu.share'), '', copyShareLink], [t('menu.export'), '', doExport]]],
    [t('menu.edit'), [[t('menu.undo'), 'Ctrl+Z', doUndo], [t('menu.redo'), 'Ctrl+Shift+Z', doRedo], '-', [t('menu.copysec'), 'Ctrl+C', copySection], [t('menu.pastesec'), 'Ctrl+V', pasteSection], [t('menu.dupsec'), 'Ctrl+D', duplicateSection], [t('menu.delsec'), 'Del', deleteSection], [t('menu.moveleft'), 'Alt+←', () => moveSection(-1)], [t('menu.moveright'), 'Alt+→', () => moveSection(1)], '-', [t('menu.loopsec'), '', loopSelectedSection], [t('menu.clearrange'), '', clearLoopRange], [t('menu.random'), '', randomize]]],
    [t('menu.view'), [
      { head: t('menu.language') }, radio('Polski', LANG === 'pl', () => changeLang('pl')), radio('English', LANG === 'en', () => changeLang('en')),
      { head: t('menu.theme') }, radio(t('theme.auto'), THEME === 'auto', () => { applyTheme('auto'); buildMenus(); }), radio(t('theme.dark'), THEME === 'dark', () => { applyTheme('dark'); buildMenus(); }), radio(t('theme.light'), THEME === 'light', () => { applyTheme('light'); buildMenus(); }),
      '-', [t('menu.zoomin'), 'Ctrl+wheel', () => setZoom(ZOOM * 1.25)], [t('menu.zoomout'), '', () => setZoom(ZOOM / 1.25)], [t('menu.zoomfit'), '', zoomFit]]],
    [t('menu.presets'), Object.keys(PRESETS).map(n => [n, '', () => applyPreset(n)])],
    [t('menu.help'), [[t('menu.tutorial'), '', () => tutStart(0)], [t('menu.qc'), '', () => tutStart(QC_INDEX)], '-', [t('menu.keys'), '', showKeys]]],
  ];
  const nav = $('#menus'); nav.innerHTML = '';
  MENUS.forEach(([label, items]) => {
    const m = el('div', 'mn'), b = el('button', '', esc(label)), dd = el('div', 'dd'); b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); dd.setAttribute('role', 'menu');
    items.forEach(it => {
      if (it === '-') { dd.appendChild(el('hr')); return; }
      if (it.head) { dd.appendChild(el('div', 'dd-h', esc(it.head))); return; }
      const isRadio = !Array.isArray(it), lbl = isRadio ? it.label : it[0], keyHint = isRadio ? '' : it[1], fn = isRadio ? it.fn : it[2];
      const x = el('button', '', `<span>${isRadio ? `<i class="chk" aria-hidden="true">${it.check ? '✓' : ''}</i>` : ''}${esc(lbl)}</span><small>${esc(keyHint)}</small>`);
      x.setAttribute('role', isRadio ? 'menuitemradio' : 'menuitem'); if (isRadio) x.setAttribute('aria-checked', !!it.check);
      x.addEventListener('click', () => { closeMenus(); fn(); }); dd.appendChild(x);
    });
    b.addEventListener('click', e => { e.stopPropagation(); const was = m.classList.contains('open'); closeMenus(); if (!was) { m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
    b.addEventListener('mouseenter', () => { if (document.querySelector('.mn.open') && !m.classList.contains('open')) { closeMenus(); m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
    m.addEventListener('keydown', e => {
      const items2 = [...dd.querySelectorAll('button')], i = items2.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!m.classList.contains('open')) { closeMenus(); m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } (items2[i + 1] || items2[0]).focus(); }
      else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); (items2[i - 1] || items2[items2.length - 1]).focus(); }
      else if (e.key === 'Escape' && m.classList.contains('open')) { e.stopPropagation(); closeMenus(); b.focus(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const ms = [...document.querySelectorAll('.mn > button')], j = ms.indexOf(b); if (document.activeElement !== b && i < 0) return; e.preventDefault(); const nb = ms[(j + (e.key === 'ArrowRight' ? 1 : -1) + ms.length) % ms.length]; closeMenus(); nb.focus(); }
    });
    m.append(b, dd); nav.appendChild(m);
  });
}
function closeMenus() { document.querySelectorAll('.mn.open').forEach(x => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); }); }
function doUndo() { if (undo()) { refreshAll(); flash(t('msg.undone')); } else flash(t('msg.nothingundo')); }
function doRedo() { if (redo()) { refreshAll(); flash(t('msg.redone')); } else flash(t('msg.nothingredo')); }

/* ================================================================ transport */
function syncTransport() {
  $('#bpm').value = P.bpm; $('#loop').value = P.loop; $('#projName').value = P.name || ''; $('#projName').placeholder = t('proj.untitled');
  $('#key').innerHTML = arr(12, i => i - 5).map(tr => `<option value="${tr}"${tr === P.transpose ? ' selected' : ''}>${NAMES[((tr % 12) + 12) % 12]} ${esc(t('key.minor'))}</option>`).join('');
  $('#styleSel').innerHTML = `<option value="">${esc(t('style.choose'))}</option>` + BP_GROUPS.map(g => `<optgroup label="${esc(t('bpg.' + g))}">${STYLES.filter(x => x.group === g).map(x => `<option value="${x.id}">${esc(t('st.' + x.id))} (${x.bpm})</option>`).join('')}</optgroup>`).join('');
  [...$('#loop').options].forEach(o => { o.textContent = t('loop.' + o.value); }); $('#loop').querySelector('[value="range"]').disabled = !P.loopRange;
}
function refreshAll() {
  sel = clamp(sel, 0, P.sections.length - 1);
  if (!P.patterns.some(x => x.id === editPatId)) editPatId = patOfSec(P, P.sections[sel]).id;
  syncTransport(); renderBrowser(); renderArrangement(); renderEditor(); renderMixer(); if (G) applyParams(G); tutTouch();
}
function tutTouch() { if (typeof tutOnChange === 'function') tutOnChange(); }

function initUI() {
  applyTheme((() => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return 'auto'; } })() || 'auto', false);
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (THEME === 'auto') applyTheme('auto', false); });
  setLang(LANG, false); applyStaticText();
  $('#brand').innerHTML = SVG.logo + '<span>PHONK DRIFT STUDIO</span>';
  $('#btnStop').innerHTML = SVG.stop; $('#btnPlay').innerHTML = SVG.play;
  buildMenus();
  $('#btnPlay').addEventListener('click', () => (playing ? stop() : playDefault())); $('#btnStop').addEventListener('click', stop);
  $('#btnExport').addEventListener('click', doExport); $('#busyCancel').addEventListener('click', cancelExport);
  $('#btnAddSec').addEventListener('click', () => mutate(() => { P.sections.push({ name: null, kind: 'drop', bars: 4, pattern: P.sections[sel].pattern, layers: LY(1, 1, 1, 0, 1) }); sel = P.sections.length - 1; refreshAll(); }));
  $('#btnAddAuto').addEventListener('click', addAutoLane);
  $('#zoomIn').addEventListener('click', () => setZoom(ZOOM * 1.25)); $('#zoomOut').addEventListener('click', () => setZoom(ZOOM / 1.25));
  $('#bpm').addEventListener('change', e => { snap(); P.bpm = clamp(Math.round(+e.target.value) || 140, 90, 190); e.target.value = P.bpm; if (G) applyParams(G); save(); renderArrangement(); });
  $('#key').addEventListener('change', e => { snap(); P.transpose = +e.target.value; save(); renderEditor(); });
  $('#styleSel').addEventListener('change', e => {
    const id = e.target.value; if (!id) return;
    snap(); applyStyle(P, id); save(); refreshAll(); flash(t('msg.style', { name: t('st.' + id) }));
  });
  $('#loop').addEventListener('change', e => { P.loop = e.target.value; save(); renderArrangement(); });
  $('#projName').addEventListener('change', e => { P.name = e.target.value.slice(0, 40) || null; save(); });
  $('#file').addEventListener('change', e => { if (e.target.files[0]) openProject(e.target.files[0]); e.target.value = ''; });
  $('#arrHeads').addEventListener('click', e => { const b = e.target.closest('.ms-b'); if (b) toggleMS(b.dataset.t, b.dataset.k); });
  document.addEventListener('click', e => { if (!e.target.closest('.mn')) closeMenus(); });
  document.addEventListener('mouseover', e => { const x = e.target.closest('[data-tip]'); $('#tip').textContent = x ? x.dataset.tip : t('tip.default'); });
  document.addEventListener('focusin', e => { const x = e.target.closest && e.target.closest('[data-tip]'); if (x) $('#tip').textContent = x.dataset.tip; });
  const KEYS = { b: 'blow', s: 'screech', p: 'pops', w: 'whisper', c: 'crash', h: 'hit', g: 'shift', u: 'burble', k: 'chirp', f: 'flutter', o: 'burnout', d: 'handbrake', i: 'start', j: 'passby', l: 'limiter', a: 'launch', t: 'downshift', y: 'donut', n: 'horn', e: 'siren', x: 'nitro', q: 'door', m: 'gearwhine' };
  let revKey = false;
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeMenus(); return; }
    if (e.target.matches('input,select,textarea') || $('#dlg').open) return;
    const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
    if (mod && k === 'c' && !getSelection().toString()) { e.preventDefault(); copySection(); return; }
    if (mod && k === 'v') { e.preventDefault(); pasteSection(); return; }
    if (mod && k === 'd') { e.preventDefault(); duplicateSection(); return; }
    if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); moveSection(e.key === 'ArrowLeft' ? -1 : 1); return; }
    if (mod || e.altKey) return;
    if (e.code === 'Space') { if (e.target.closest && e.target.closest('button,[role=button],[role=radio],a') && e.target.matches(':focus-visible')) return; e.preventDefault(); if (!e.repeat) playing ? stop() : playDefault(); return; }
    if (k === 'v' && tab === 'seq' && !e.repeat) { velMode = !velMode; renderEditor(); announce(t(velMode ? 'seq.velon' : 'seq.veloff')); return; }
    if (k === 'r' && !revKey) { revKey = true; const p = $('#pad-rev'); if (p) p.classList.add('hold'); revOn(); }
    else if (KEYS[k] && !e.repeat) { ensureAudio(); FX[KEYS[k]](); }
    else if (e.key === 'Delete' && document.activeElement && document.activeElement.closest('.sec')) deleteSection();
  });
  addEventListener('keyup', e => { if (e.key.toLowerCase() === 'r' && revKey) { revKey = false; const p = $('#pad-rev'); if (p) p.classList.remove('hold'); revOff(); } });
  initArrangement();
  refreshAll(); frame(); offerSharedProject();
  addEventListener('hashchange', () => { if (shareCodeFromHash(location.hash)) offerSharedProject(); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => flash(t('msg.offline'))).catch(() => { /* bez offline */ });
  }
  /* pomocnik do testów i strojenia: renderuje jedno uderzenie offline i zwraca próbki lewego kanału */
  const renderVoice = async (call, { secs = 1.8, patch } = {}) => {
    const p = structuredClone(P); if (patch) patch(p);
    const oc = new OfflineAudioContext(2, Math.ceil(secs * 44100), 44100), og = makeGraph(oc, normalize(p), false);
    call(og, .1, og.P); const b = await oc.startRendering(); return Array.from(b.getChannelData(0));
  };
  window.__studio = { P, renderVoice, renderBuffer, peakOf, layout, totalBars, scheduleStep, V, play, playBar, stop, setTab, refreshAll, setZoom, encodeShare, decodeShare, changeLang, applyTheme, get G() { return G; }, get AC() { return AC; }, get zoom() { return ZOOM; } };
}
