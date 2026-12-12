'use strict';
/* ================================================================ aranżacja */
let ZOOM = 28;
const ZMIN = 6, ZMAX = 96, pinch = { active: false };
let secDrag = null, zoomJob = null;

function interp(pts, u) { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], f = (u - a[0]) / Math.max(1e-6, b[0] - a[0]); return lerp(a[1], b[1], f); } return pts[pts.length - 1][1]; }
function carCurve(sec, u) {
  const bars = sec.bars, g = (c, w) => Math.exp(-Math.pow((u - c) / w, 2));
  if (sec.kind === 'intro') return .1 + .12 * u + .7 * g((bars - 1 + .146) / bars, .08 / bars * 1.5) + .8 * g((bars - 1 + .55) / bars, .1 / bars * 1.5);
  if (sec.kind === 'build') {
    const specs = bars >= 3 ? [[2000, 7200, 2.4], [4600, 7500, 2.1], [5000, 8200, 1.55]] : [[3000, 8200, 3]], sh = .2;
    const sum = specs.reduce((a, s) => a + s[2], 0) + sh * (specs.length - 1), use = (bars * 4 - 1) / (bars * 4);
    let t0 = 0;
    for (let i = 0; i < specs.length; i++) {
      const d = specs[i][2] / sum * use, e = t0 + d;
      if (u >= t0 && u < e) return lerp(specs[i][0], specs[i][1], Math.pow((u - t0) / d, .8)) / 9000;
      t0 = e; if (i < specs.length - 1) { const s2 = sh / sum * use; if (u < t0 + s2) return .3; t0 += s2; }
    }
    return 0;
  }
  if (sec.kind === 'outro') return .85 * Math.exp(-3.2 * u);
  return .1 + .02 * Math.sin(u * 30);
}
function drawClip(cv, w, h, tr, sec) {
  const d = devicePixelRatio || 1; cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  const bars = sec.bars, bw = w / bars, pt = patOfSec(P, sec), ink = 'rgba(0,0,0,';
  if (tr === 'drums') {
    for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) {
      const x = b * bw + s * bw / 16, sw = Math.max(1, bw / 16 - .7);
      if (sec.kind === 'build') { const f = (b + s / 16) / bars, hh = 2 + f * (h - 3); c.fillStyle = ink + '.42)'; c.fillRect(x, h - hh, sw, hh); continue; }
      const pi = (b % pt.bars) * 16 + s, k = pt.kick[pi], cl = Math.max(pt.clap[pi], pt.snare[pi] || 0), hh2 = Math.max(pt.hat[pi], (pt.shaker[pi] || 0) * .8);
      if (k > 0) { c.fillStyle = ink + (.2 + .3 * k) + ')'; c.fillRect(x, h * .3, sw, h * .7); } else if (cl > 0) { c.fillStyle = ink + (.2 + .3 * cl) + ')'; c.fillRect(x, h * .5, sw, h * .5); } else if (hh2 > 0) { c.fillStyle = ink + (.15 + .3 * hh2) + ')'; c.fillRect(x, h * .8, sw, h * .2); }
    }
  } else if (NOTE_KEYS.includes(tr)) {
    const rows = scaleRows(P.scale, tr), arrN = pt[tr], rh = h / rows.length; c.fillStyle = ink + '.42)';
    for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) {
      const o = (b % pt.bars) * 16, n = arrN[o + s]; if (n === null || n === undefined) continue;
      const r = rows.indexOf(n); if (r < 0) continue;
      let len = 1; if (tr !== 'cow') for (let j = s + 1; j < 16 && (arrN[o + j] === null || arrN[o + j] === undefined); j++) len++;
      c.fillRect(b * bw + s * bw / 16, r * rh, Math.max(1, len * bw / 16 - .7), Math.max(1.5, rh - .5));
    }
  } else if (tr === 'fx') {
    c.fillStyle = ink + '.5)'; const bw1 = bw;
    if (sec.fxIn && sec.fxIn !== 'none') { c.fillRect(0, h * .2, Math.max(3, Math.min(bw1 * .5, 10)), h * .8); }
    if (sec.fxOut && sec.fxOut !== 'none') {
      const L = Math.min(sec.bars, sec.fxOut === 'riser' ? 2 : 1) * bw1, x0 = w - L;
      if (sec.fxOut === 'roll') { for (let i = 0; i < 14; i++) { const u = i / 14, x = x0 + L * (1 - Math.pow(1 - u, 1.6)); c.fillRect(x, h * (.9 - .6 * u), 1.5, h * (.6 * u + .1)); } }
      else { c.beginPath(); c.moveTo(x0, h); for (let x = 0; x <= L; x += 1.5) { const u = x / L; c.lineTo(x0 + x, h - h * .9 * (sec.fxOut === 'reverse' ? Math.pow(u, 2.2) : u * u)); } c.lineTo(w, h); c.closePath(); c.fill(); }
    }
  } else {
    const A = ATM[sec.kind]; c.fillStyle = ink + '.42)';
    const sc = tr === 'car' ? carScene({ P }, sec) : null;
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 1.5) { const u = x / w, v = tr === 'car' ? (() => { const q = sc.fn(Math.min(u * (sec.bars * beatOf(P) * 4), sc.len)); return q.rpm / 9000 * (.35 + .65 * Math.min(1, q.amp)); })() : interp(A.d, u) * .8 + interp(A.s, u) * .15; c.lineTo(x, h - clamp(v, 0, 1) * h * .95); }
    c.lineTo(w, h); c.closePath(); c.fill();
  }
}

/* ---- sekcje: operacje */
function selectSection(i, opts = {}) {
  i = clamp(i, 0, P.sections.length - 1); const changed = i !== sel; sel = i;
  document.querySelectorAll('.sec').forEach(x => { const on = +x.dataset.i === sel; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); x.tabIndex = on ? 0 : -1; });
  const pid = patOfSec(P, P.sections[sel]).id;
  if (changed && (tab === 'sec' || pid !== editPatId || opts.force)) renderEditor();
  if (changed) syncAssignInfo();
}
function syncAssignInfo() { /* miejsce na rozszerzenia: wskaźniki zależne od wyboru sekcji */ }
function focusSec(i) { const e = document.querySelector(`.sec[data-i="${i}"]`); if (e) e.focus(); }
function copySection() { secClip = structuredClone(P.sections[sel]); flash(t('msg.copied', { name: secName(P, sel) })); announce(t('msg.copied', { name: secName(P, sel) })); }
function pasteSection() {
  if (!secClip) { flash(t('msg.nothingpaste')); return; }
  if (P.sections.length >= 64) { flash(t('msg.toomany')); return; }
  mutate(() => { const n = structuredClone(secClip); if (!P.patterns.some(p => p.id === n.pattern)) n.pattern = P.patterns[0].id; P.sections.splice(sel + 1, 0, n); sel++; });
  refreshAll(); flash(t('msg.pasted')); focusSec(sel);
}
function duplicateSection() { secClip = structuredClone(P.sections[sel]); pasteSection(); }
function deleteSection() {
  if (P.sections.length < 2) { flash(t('msg.onesec')); return; }
  const lr = P.loopRange; mutate(() => { P.sections.splice(sel, 1); sel = Math.max(0, sel - 1); if (lr && lr[1] > totalBars(P)) { P.loopRange = null; if (P.loop === 'range') P.loop = 'song'; } });
  refreshAll(); flash(t('msg.deleted'));
}
function moveSectionTo(from, to) {
  if (from === to || to < 0 || to >= P.sections.length) return;
  mutate(() => { const [s] = P.sections.splice(from, 1); P.sections.splice(to, 0, s); sel = to; });
  refreshAll(); focusSec(sel);
}
function moveSection(dir) {
  const to = sel + dir; if (to < 0 || to >= P.sections.length) return;
  moveSectionTo(sel, to); announce(t('msg.moved', { name: secName(P, sel), pos: sel + 1, n: P.sections.length }));
}
function clearLoopRange() { P.loopRange = null; if (P.loop === 'range') P.loop = 'song'; save(); syncTransport(); renderArrangement(); }
function loopSelectedSection() { const s = layout(P)[sel]; setLoopRange(s.startBar, s.startBar + s.bars, true); }
function setLoopRange(a, b, activate) {
  a = clamp(Math.round(a), 0, totalBars(P) - 1); b = clamp(Math.round(b), a + 1, totalBars(P));
  P.loopRange = [a, b]; if (activate) P.loop = 'range';
  save(); syncTransport(); renderArrangement(); flash(t('msg.looprange', { a: a + 1, b }));
}

/* ---- zoom */
function setZoom(z, anchorX, scrollTo) {
  z = clamp(z, ZMIN, ZMAX); if (Math.abs(z - ZOOM) < .01) return;
  const sc = $('#arrScroll'), ax = anchorX === undefined ? sc.clientWidth / 2 : anchorX, bar = (sc.scrollLeft + ax) / ZOOM;
  ZOOM = z;
  if (zoomJob) cancelAnimationFrame(zoomJob.id);
  zoomJob = { bar, ax, to: scrollTo, id: requestAnimationFrame(() => { const j = zoomJob; zoomJob = null; renderArrangement(); sc.scrollLeft = j.to !== undefined ? j.to : Math.max(0, j.bar * ZOOM - j.ax); }) };
}
function zoomFit() { const sc = $('#arrScroll'); setZoom((sc.clientWidth - 24) / (totalBars(P) + 1), undefined, 0); sc.scrollLeft = 0; }

/* ---- renderowanie */
function renderArrangement() {
  const Ls = layout(P), total = totalBars(P), heads = $('#arrHeads'), body = $('#arrBody');
  heads.innerHTML = `<div class="ah ah-ruler"></div><div class="ah ah-sec">${esc(t('arr.sections'))}</div>`;
  TRK.forEach(tr => {
    const nm = trkName(tr.id), h = el('div', 'ah ah-trk'); h.style.setProperty('--col', COL[tr.id]);
    h.innerHTML = `<i class="cbar"></i><span class="nm">${esc(nm)}</span><span class="ms"><button class="ms-b m${P.mute[tr.id] ? ' on' : ''}" data-t="${tr.id}" data-k="mute" data-tip="${esc(t('tip.mute'))}" aria-label="${esc(t('mixer.mute', { name: nm }))}" aria-pressed="${!!P.mute[tr.id]}">M</button><button class="ms-b s${P.solo[tr.id] ? ' on' : ''}" data-t="${tr.id}" data-k="solo" data-tip="${esc(t('tip.solo'))}" aria-label="${esc(t('mixer.solo', { name: nm }))}" aria-pressed="${!!P.solo[tr.id]}">S</button></span>`;
    heads.appendChild(h);
  });
  body.innerHTML = ''; body.style.setProperty('--z', ZOOM + 'px'); body.style.width = (total + 10) * ZOOM + 'px';
  /* linijka + markery pętli */
  const ru = el('div', 'ruler'); ru.dataset.tip = t('tip.ruler');
  const every = [1, 2, 4, 8, 16, 32].find(n => n * ZOOM >= 34) || 32;
  for (let i = 0; i < total; i += every) { const s = el('span', 'rn', String(i + 1)); s.style.left = i * ZOOM + 'px'; ru.appendChild(s); }
  const lr = P.loopRange;
  if (lr) {
    const band = el('div', 'lr-band' + (P.loop === 'range' ? ' on' : '')); band.style.left = lr[0] * ZOOM + 'px'; band.style.width = (lr[1] - lr[0]) * ZOOM + 'px';
    band.dataset.tip = t('tip.looprange');
    ['l', 'r'].forEach(side => {
      const hd = el('button', 'lr-h ' + side); hd.setAttribute('aria-label', t(side === 'l' ? 'loop.start' : 'loop.end', { bar: side === 'l' ? lr[0] + 1 : lr[1] }));
      hd.addEventListener('pointerdown', e => startLoopHandle(e, side, ru));
      hd.addEventListener('keydown', e => {
        const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation();
        const [a, b] = P.loopRange; if (side === 'l') setLoopRange(Math.min(a + d, b - 1), b); else setLoopRange(a, Math.max(b + d, a + 1));
        const nb = document.querySelector('.lr-h.' + side); if (nb) nb.focus();
      });
      band.appendChild(hd);
    });
    ru.appendChild(band);
  }
  ru.addEventListener('pointerdown', e => { if (e.target.closest('.lr-h')) return; startRulerDrag(e, ru); });
  body.appendChild(ru);
  /* sekcje */
  const sl = el('div', 'seclane'); sl.setAttribute('role', 'group'); sl.setAttribute('aria-label', t('arr.sections'));
  Ls.forEach(s => {
    const nm = secName(P, s.si), d = el('div', 'sec' + (s.si === sel ? ' sel' : '')); d.dataset.i = s.si; d.style.left = s.startBar * ZOOM + 1 + 'px'; d.style.width = s.bars * ZOOM - 2 + 'px'; d.style.setProperty('--kc', KIND_COL[s.kind]);
    d.setAttribute('role', 'button'); d.tabIndex = s.si === sel ? 0 : -1; d.setAttribute('aria-pressed', s.si === sel);
    d.dataset.tip = t('tip.sec', { name: nm, kind: kindName(s.kind), bars: s.bars });
    d.innerHTML = `<b aria-hidden="true">${esc(nm)}</b><small aria-hidden="true">${esc(kindName(s.kind))} · ${s.bars} · ${esc(patOfSec(P, s).id)}</small><span class="sr">${esc(t('sec.aria', { name: nm, kind: kindName(s.kind), bars: s.bars, pos: s.si + 1, n: Ls.length }))}</span><i class="grip" aria-hidden="true"></i>`;
    d.addEventListener('pointerdown', e => startSecPointer(e, s, d));
    d.addEventListener('focus', () => selectSection(s.si));
    d.addEventListener('dblclick', () => play(s.si));
    d.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' && !e.altKey) { e.preventDefault(); focusSec(Math.max(0, s.si - 1)); }
      else if (e.key === 'ArrowRight' && !e.altKey) { e.preventDefault(); focusSec(Math.min(Ls.length - 1, s.si + 1)); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(s.si); }
    });
    $('.grip', d).addEventListener('pointerdown', e => startResize(e, s.si));
    sl.appendChild(d);
  });
  body.appendChild(sl);
  /* ścieżki */
  TRK.forEach(tr => {
    const lane = el('div', 'lane'); lane.dataset.t = tr.id; const nm = trkName(tr.id);
    Ls.forEach(s => {
      const on = !!s.layers[tr.id], c = el('button', 'clip' + (on ? '' : ' off')); c.style.setProperty('--col', COL[tr.id]);
      c.style.left = s.startBar * ZOOM + 1 + 'px'; c.style.width = s.bars * ZOOM - 2 + 'px';
      c.setAttribute('aria-pressed', on); c.setAttribute('aria-label', t('clip.aria', { trk: nm, sec: secName(P, s.si) }));
      c.dataset.tip = t(on ? 'tip.clip.on' : 'tip.clip.off', { trk: nm, sec: secName(P, s.si) });
      c.innerHTML = `<div class="ch">${esc(nm)}</div>`;
      if (on) { const cv = el('canvas'); cv.setAttribute('aria-hidden', 'true'); c.appendChild(cv); drawClip(cv, Math.max(1, s.bars * ZOOM - 4), 20, tr.id, s); }
      c.addEventListener('click', () => mutate(() => { P.sections[s.si].layers[tr.id] = on ? 0 : 1; renderArrangement(); if (tab === 'sec') renderEditor(); tutTouch(); }));
      lane.appendChild(c);
    });
    body.appendChild(lane);
  });
  /* automatyka */
  P.auto.forEach((lane, li) => renderAutoLane(lane, li, total, heads, body));
  if (lr) { const ov = el('div', 'lr-ov' + (P.loop === 'range' ? ' on' : '')); ov.style.left = lr[0] * ZOOM + 'px'; ov.style.width = (lr[1] - lr[0]) * ZOOM + 'px'; body.appendChild(ov); }
  body.appendChild(el('div', 'dropmark')); body.appendChild(el('div', 'playhead'));
  $('#btnAddAuto').disabled = P.auto.length >= 8;
  lastSi = -1; if (lastCur) setPos(lastCur);
}

/* ---- linijka: kliknięcie = graj od taktu, przeciągnięcie = zakres pętli */
function barAt(ru, x) { const r = ru.getBoundingClientRect(); return clamp(Math.floor((x - r.left) / ZOOM), 0, totalBars(P) - 1); }
function startRulerDrag(e, ru) {
  if (pinch.active) return; e.preventDefault();
  const x0 = e.clientX, b0 = barAt(ru, x0); let made = false;
  const mv = ev => {
    if (pinch.active) return; const b1 = barAt(ru, ev.clientX);
    if (!made && Math.abs(ev.clientX - x0) < Math.min(10, ZOOM * .6)) return;
    made = true; const a = Math.min(b0, b1), b = Math.max(b0, b1) + 1; P.loopRange = [a, b]; paintLoopPreview(ru);
  };
  const up = () => {
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    if (made) { const [a, b] = P.loopRange; setLoopRange(a, b, true); }
    else { sel = secAtBar(b0).si; if (playing && (P.loop === 'range' || P.loop === 'section')) P.loop = 'song'; playBar(b0, P.loop === 'range' ? { loop: 'song' } : {}); selectSection(sel); }
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function paintLoopPreview(ru) {
  const lr = P.loopRange; if (!lr) return; let band = $('.lr-band', ru);
  if (!band) { band = el('div', 'lr-band on'); ru.appendChild(band); }
  band.style.left = lr[0] * ZOOM + 'px'; band.style.width = (lr[1] - lr[0]) * ZOOM + 'px';
}
function startLoopHandle(e, side, ru) {
  if (pinch.active) return; e.preventDefault(); e.stopPropagation();
  const handle = e.currentTarget; try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  const mv = ev => {
    if (pinch.active) return; const r = ru.getBoundingClientRect(), edge = clamp(Math.round((ev.clientX - r.left) / ZOOM), 0, totalBars(P)), [a, b] = P.loopRange;
    P.loopRange = side === 'l' ? [Math.min(edge, b - 1), b] : [a, Math.max(edge, a + 1)]; paintLoopPreview(ru);
  };
  const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); const [a, b] = P.loopRange; setLoopRange(a, b); };
  handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
}

/* ---- sekcje: zmiana długości i przeciąganie (zmiana kolejności) */
function startResize(e, i) {
  e.preventDefault(); e.stopPropagation(); snap();
  const startX = e.clientX, startBars = P.sections[i].bars;
  const mv = ev => { if (pinch.active) return; const nb = clamp(Math.round(startBars + (ev.clientX - startX) / ZOOM), 1, 32); if (nb !== P.sections[i].bars) { P.sections[i].bars = nb; renderArrangement(); if (tab === 'sec') renderEditor(); } };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); save(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function startSecPointer(e, s, node) {
  if (e.target.classList.contains('grip') || (e.pointerType === 'mouse' && e.button !== 0) || pinch.active) return;
  selectSection(s.si);
  const x0 = e.clientX, touch = e.pointerType !== 'mouse'; let dragging = false, ready = !touch, timer = null, target = s.si;
  try { node.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  if (touch) timer = setTimeout(() => { ready = true; node.classList.add('lift'); if (navigator.vibrate) navigator.vibrate(12); }, 300);
  const others = layout(P).filter(x => x.si !== s.si), mark = $('.dropmark'), cleanup = () => {
    clearTimeout(timer); node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', cancel);
    node.classList.remove('drag', 'lift'); node.style.transform = ''; node.style.zIndex = ''; if (mark) mark.style.display = 'none';
  };
  function mv(ev) {
    if (pinch.active) { cleanup(); return; }
    const dx = ev.clientX - x0;
    if (!dragging) { if (Math.abs(dx) < 6) return; if (!ready) { cleanup(); return; } dragging = true; node.classList.add('drag'); node.style.zIndex = 20; }
    node.style.transform = `translateX(${dx}px)`;
    const center = (s.startBar + s.bars / 2) * ZOOM + dx; let j = 0, pos = 0;
    for (const o of others) { if ((o.startBar + o.bars / 2) * ZOOM < center) { j++; pos += o.bars; } else break; }
    target = j; if (mark) { mark.style.display = 'block'; mark.style.left = pos * ZOOM + 'px'; }
    const sc = $('#arrScroll'), r = sc.getBoundingClientRect(); if (ev.clientX > r.right - 30) sc.scrollLeft += 12; else if (ev.clientX < r.left + 30) sc.scrollLeft -= 12;
  }
  function up() { const was = dragging, to = target; cleanup(); if (was && to !== s.si) moveSectionTo(s.si, to); }
  function cancel() { cleanup(); }
  node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', cancel);
}

/* ---- automatyka: ścieżki z punktami */
const AUTO_H = 56;
function autoLabel(param) { return param.includes(':') ? t('auto.' + param.split(':')[0], { name: trkName(param.split(':')[1]) }) : t('auto.' + param); }
function addAutoLane() {
  if (P.auto.length >= 8) return;
  const used = new Set(P.auto.map(l => l.param)), param = ['mlp', 'mvol', 'mhp', ...TRK.flatMap(x => ['vol:' + x.id, 'lp:' + x.id])].find(p => !used.has(p)); if (!param) return;
  const total = totalBars(P), n = autoNeutral(param);
  mutate(() => P.auto.push({ param, points: [[0, n], [total, n]] })); renderArrangement(); announce(t('auto.added', { name: autoLabel(param) }));
}
function resetAutoNodes() {
  if (!G) return; const now = AC.currentTime, active = new Set(P.auto.map(l => l.param));
  for (const par of AUTO_PARAMS) if (!active.has(par)) { const tg = autoTarget(G, par); tg.cancelScheduledValues(now); tg.setValueAtTime(autoMap(par, autoNeutral(par)), now); }
}
function renderAutoLane(lane, li, total, heads, body) {
  const head = el('div', 'ah ah-auto'); head.style.height = AUTO_H + 'px';
  const used = new Set(P.auto.map(l => l.param)), opts = AUTO_PARAMS.filter(p => p === lane.param || !used.has(p));
  head.innerHTML = `<select aria-label="${esc(t('auto.param'))}">${opts.map(p => `<option value="${p}"${p === lane.param ? ' selected' : ''}>${esc(autoLabel(p))}</option>`).join('')}</select><button class="ms-b" aria-label="${esc(t('auto.addpoint'))}" data-tip="${esc(t('auto.addpoint'))}">+</button><button class="ms-b" aria-label="${esc(t('auto.remove'))}" data-tip="${esc(t('auto.remove'))}">×</button>`;
  const [sel2, addB, delB] = head.children;
  sel2.addEventListener('change', () => { mutate(() => { lane.param = sel2.value; }); resetAutoNodes(); renderArrangement(); });
  delB.addEventListener('click', () => { mutate(() => P.auto.splice(li, 1)); resetAutoNodes(); renderArrangement(); announce(t('auto.removed')); });
  addB.addEventListener('click', () => {
    const last = lane.points[lane.points.length - 1], bar = Math.min(total, (last ? last[0] : 0) + Math.max(1, Math.round(total / 8)));
    mutate(() => { lane.points.push([bar, last ? last[1] : autoNeutral(lane.param)]); lane.points.sort((a, b) => a[0] - b[0]); }); renderArrangement();
    const row = document.querySelector(`.alane[data-li="${li}"] .ap:last-of-type`); if (row) row.focus();
  });
  heads.appendChild(head);
  const row = el('div', 'lane alane'); row.dataset.li = li; row.style.height = AUTO_H + 'px'; row.dataset.tip = t('tip.autolane');
  const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'), poly = document.createElementNS(svgNS, 'polyline'), area = document.createElementNS(svgNS, 'polygon');
  svg.setAttribute('width', (total + 10) * ZOOM); svg.setAttribute('height', AUTO_H); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('asvg'); area.setAttribute('class', 'aarea'); poly.setAttribute('class', 'aline'); svg.append(area, poly); row.appendChild(svg);
  const yOf = v => 6 + (1 - v) * (AUTO_H - 12), vOf = y => clamp(1 - (y - 6) / (AUTO_H - 12), 0, 1), snapBar = () => (isTouch() ? .5 : .25);
  const paint = () => {
    const pts = lane.points.map(p => `${p[0] * ZOOM},${yOf(p[1])}`), first = lane.points[0], last = lane.points[lane.points.length - 1];
    const line = [`0,${yOf(first[1])}`, ...pts, `${(total + 10) * ZOOM},${yOf(last[1])}`].join(' ');
    poly.setAttribute('points', line); area.setAttribute('points', `0,${AUTO_H} ${line} ${(total + 10) * ZOOM},${AUTO_H}`);
    row.querySelectorAll('.ap').forEach((b, i) => { const p = lane.points[i]; if (!p) return; b.style.left = p[0] * ZOOM + 'px'; b.style.top = yOf(p[1]) + 'px'; b.setAttribute('aria-label', ptLabel(p)); });
  };
  const ptLabel = p => t('auto.point', { name: autoLabel(lane.param), bar: (Math.round(p[0] * 100) / 100 + 1), val: Math.round(p[1] * 100) });
  const makePoint = (p, idx) => {
    const b = el('button', 'ap'); b.setAttribute('aria-label', ptLabel(p)); b.dataset.tip = t('auto.pointtip');
    b.addEventListener('pointerdown', e => {
      if (pinch.active) return; e.preventDefault(); e.stopPropagation(); snap(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } b.focus();
      const mv = ev => {
        if (pinch.active) return; const r = row.getBoundingClientRect(), pt = lane.points.find(q => q === p); if (!pt) return;
        pt[0] = clamp(Math.round((ev.clientX - r.left) / ZOOM / snapBar()) * snapBar(), 0, total); pt[1] = Math.round(vOf(ev.clientY - r.top) * 100) / 100; paint();
      };
      const up = () => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); lane.points.sort((a, c) => a[0] - c[0]); save(); renderArrangement(); const nb = document.querySelector(`.alane[data-li="${li}"] .ap[data-k="${lane.points.indexOf(p)}"]`); if (nb) nb.focus(); };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    b.addEventListener('dblclick', e => { e.stopPropagation(); if (lane.points.length > 1) { mutate(() => lane.points.splice(lane.points.indexOf(p), 1)); renderArrangement(); } });
    b.addEventListener('keydown', e => {
      const k = e.key, fine = e.shiftKey;
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); if (lane.points.length > 1) { mutate(() => lane.points.splice(lane.points.indexOf(p), 1)); renderArrangement(); announce(t('auto.ptremoved')); } return; }
      const dx = { ArrowLeft: -1, ArrowRight: 1 }[k], dy = { ArrowUp: 1, ArrowDown: -1 }[k]; if (!dx && !dy) return; e.preventDefault(); e.stopPropagation();
      snap(); if (dx) p[0] = clamp(p[0] + dx * (fine ? 1 : .25), 0, total); if (dy) p[1] = clamp(Math.round((p[1] + dy * (fine ? .01 : .05)) * 100) / 100, 0, 1);
      paint(); save(); announce(ptLabel(p));
    });
    b.dataset.k = idx; row.appendChild(b); return b;
  };
  lane.points.forEach((p, i) => makePoint(p, i));
  row.addEventListener('pointerdown', e => {
    if (e.target.closest('.ap') || pinch.active) return;
    const r = row.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    const up = ev => {
      removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
      if (Math.abs(ev.clientX - x0) > 6 || Math.abs(ev.clientY - y0) > 6 || pinch.active) return;
      const bar = clamp(Math.round((x0 - r.left) / ZOOM / snapBar()) * snapBar(), 0, total), v = Math.round(vOf(y0 - r.top) * 100) / 100;
      mutate(() => { lane.points.push([bar, v]); lane.points.sort((a, c) => a[0] - c[0]); }); renderArrangement();
    };
    const cancel = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); };
    addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  });
  paint(); body.appendChild(row);
}

function initArrangement() {
  const sc = $('#arrScroll');
  sc.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault();
    const r = sc.getBoundingClientRect(); setZoom(ZOOM * Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0025)), e.clientX - r.left);
  }, { passive: false });
  /* pinch-zoom dwoma palcami */
  const ptrs = new Map(); let d0 = 0, z0 = ZOOM;
  const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  sc.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { pinch.active = true; d0 = dist(); z0 = ZOOM; }
  });
  sc.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2 && pinch.active) { const [a, b] = [...ptrs.values()], r = sc.getBoundingClientRect(); setZoom(z0 * dist() / d0, (a.x + b.x) / 2 - r.left); }
  });
  const end = e => { if (ptrs.delete(e.pointerId) && ptrs.size < 2) setTimeout(() => { if (ptrs.size < 2) pinch.active = false; }, 80); };
  sc.addEventListener('pointerup', end); sc.addEventListener('pointercancel', end);
  window.__pinch = pinch;
}
