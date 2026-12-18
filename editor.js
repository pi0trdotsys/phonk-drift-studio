'use strict';
/* ================================================================ edytor */
const TAB_IDS = ['seq', 'carfx', 'bass', 'cow', 'lead', 'keys', 'vox', 'sound', 'eq', 'eng', 'sec'];
const ROLL_ROOT = { bass: 0, cow: 24, lead: 24, keys: 12, vox: 24 };
let roll = null, velMode = false, rollMode = false, page = 0;
const nextRoll = v => RATCHETS[(Math.max(0, RATCHETS.indexOf(v)) + 1) % RATCHETS.length];
const VEL_STEPS = [1, .65, .35];

const curPat = () => patOfSec(P, P.sections[clamp(sel, 0, P.sections.length - 1)]);
const pageStart = () => page * 32;
const pageLen = pat => Math.min(32, pat.bars * 16 - pageStart());
const pageCount = pat => Math.ceil(pat.bars / 2);
function announce(msg) { const l = $('#live'); if (!l) return; l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); }
function setTab(k) { tab = k; renderEditor(); }
function nextVel(v) { if (!v) return 1; const i = VEL_STEPS.findIndex(x => Math.abs(x - v) < .01); return i < 0 || i === VEL_STEPS.length - 1 ? 0 : VEL_STEPS[i + 1]; }

function renderEditor() {
  const pat = curPat(); editPatId = pat.id; page = clamp(page, 0, pageCount(pat) - 1);
  const tabs = $('#tabs'); tabs.innerHTML = '';
  TAB_IDS.forEach(k => {
    const b = el('button', 'tab' + (k === tab ? ' on' : ''), esc(t('tab.' + k))); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === tab); b.tabIndex = k === tab ? 0 : -1; b.dataset.tab = k;
    b.addEventListener('click', () => setTab(k));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const nk = TAB_IDS[(TAB_IDS.indexOf(k) + d + TAB_IDS.length) % TAB_IDS.length]; setTab(nk); const nb = $(`.tab[data-tab="${nk}"]`); if (nb) nb.focus(); });
    tabs.appendChild(b);
  });
  const pane = $('#pane'); pane.innerHTML = ''; roll = null; seqCols = []; lastCol = -1; pane.setAttribute('role', 'tabpanel');
  ({ seq: p => paneGrid(p, DRUM_ROWS, 'drum'), carfx: p => paneGrid(p, CARFX_ROWS, 'cfx'), bass: p => paneRoll(p, 'bass'), cow: p => paneRoll(p, 'cow'), lead: p => paneRoll(p, 'lead'), keys: p => paneRoll(p, 'keys'), vox: p => paneRoll(p, 'vox'), sound: paneSound, eq: paneEq, eng: paneEngine, sec: paneSection })[tab](pane);
  if (lastCur) { lastCol = -1; setPos(lastCur); }
}

/* --- pasek wzoru: wybór, długość, strony */
function patBar(pat, withScale) {
  const bar = el('div', 'patbar'), used = P.sections.filter(s => patOfSec(P, s) === pat).map(s => secName(P, P.sections.indexOf(s)));
  const chips = el('div', 'chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', t('pat.choose'));
  P.patterns.forEach(p => {
    const b = el('button', 'chip' + (p === pat ? ' on' : ''), esc(p.id)); b.setAttribute('aria-pressed', p === pat); b.dataset.tip = t('pat.chip', { id: p.id, bars: p.bars });
    b.setAttribute('aria-label', t('pat.chip', { id: p.id, bars: p.bars }));
    b.addEventListener('click', () => { if (p === pat) return; mutate(() => { P.sections[sel].pattern = p.id; }); page = 0; renderArrangement(); renderEditor(); });
    chips.appendChild(b);
  });
  const add = el('button', 'chip add', '+'); add.dataset.tip = t('pat.new'); add.setAttribute('aria-label', t('pat.new'));
  add.addEventListener('click', () => {
    const id = nextPatternId(P); if (!id) { flash(t('msg.toomanypat')); return; }
    mutate(() => { const c = structuredClone(pat); c.id = id; c.name = id; P.patterns.push(c); P.sections[sel].pattern = id; }); page = 0; renderArrangement(); renderEditor(); flash(t('msg.patnew', { id }));
  });
  chips.appendChild(add); bar.appendChild(el('span', 'pl', esc(t('pat.label')))); bar.appendChild(chips);
  const len = el('label', 'pl2', `${esc(t('pat.len'))} <select aria-label="${esc(t('pat.len'))}">${PATTERN_BARS.map(n => `<option value="${n}"${n === pat.bars ? ' selected' : ''}>${esc(tn('unit.bars', n))}</option>`).join('')}</select>`);
  $('select', len).addEventListener('change', e => { mutate(() => resizePattern(pat, +e.target.value)); page = 0; renderArrangement(); renderEditor(); });
  bar.appendChild(len);
  if (pat.bars > 2) {
    const pg = el('div', 'pager'), n = pageCount(pat);
    pg.innerHTML = `<button class="btn sm" aria-label="${esc(t('pat.prev'))}"${page === 0 ? ' disabled' : ''}>◀</button><span aria-live="polite">${esc(t('pat.page', { p: page + 1, n }))}</span><button class="btn sm" aria-label="${esc(t('pat.next'))}"${page >= n - 1 ? ' disabled' : ''}>▶</button>`;
    pg.children[0].addEventListener('click', () => { page--; renderEditor(); }); pg.children[2].addEventListener('click', () => { page++; renderEditor(); });
    bar.appendChild(pg);
  }
  if (withScale) {
    const sc = el('label', 'pl2', `${esc(t('scale.label'))} <select aria-label="${esc(t('scale.label'))}">${Object.keys(SCALES).map(k => `<option value="${k}"${k === P.scale ? ' selected' : ''}>${esc(t('scale.' + k))}</option>`).join('')}</select>`);
    $('select', sc).addEventListener('change', e => setScale(e.target.value)); bar.appendChild(sc);
  }
  if (P.patterns.length > 1) {
    const del = el('button', 'btn sm', esc(t('pat.delete'))); del.dataset.tip = t('pat.deletetip');
    del.addEventListener('click', () => { mutate(() => { P.patterns = P.patterns.filter(x => x !== pat); const fb = P.patterns[0].id; P.sections.forEach(s => { if (s.pattern === pat.id) s.pattern = fb; }); }); page = 0; refreshAll(); flash(t('msg.patdeleted', { id: pat.id })); });
    bar.appendChild(del);
  }
  bar.appendChild(el('span', 'pused', esc(t('pat.usedby', { list: used.join(', ') || '—' }))));
  return bar;
}
function setScale(sc) {
  mutate(() => { P.scale = sc; P.patterns.forEach(p => NOTE_KEYS.forEach(k => { p[k] = p[k].map(n => (n === null ? null : snapToScale(n, sc, k))); })); });
  refreshAll(); flash(t('msg.scale', { name: t('scale.' + sc) }));
}

/* --- sekwencer perkusji */
const AUDITION = {
  kick: (tt, v) => V.kick(G, tt, v), snare: (tt, v) => V.snare(G, tt, .85 * v), clap: (tt, v) => V.clap(G, tt, .75 * v), hat: (tt, v) => V.hat(G, tt, v, false), ohat: (tt, v) => V.hat(G, tt, v, true),
  rim: (tt, v) => V.rim(G, tt, v), shaker: (tt, v) => V.shaker(G, tt, v, 0, true), perc: (tt, v) => V.perc(G, tt, v),
  blow: (tt, v) => V.blow(G, tt, v), burble: (tt, v) => V.burble(G, tt, v), chirp: (tt, v) => V.chirp(G, tt, v), shift: (tt, v) => V.shift(G, tt, v),
};
function auditionDrum(k, v = 1) { ensureAudio(); if (AUDITION[k]) AUDITION[k](AC.currentTime + .02, v); }
/* wybór gotowego wzoru perkusji: nadpisuje rzędy perkusji bieżącego wzoru (można cofnąć) */
function drumLib(pat) {
  const lab = el('label', 'pl2', `${esc(t('dp.label'))} <select aria-label="${esc(t('dp.label'))}"><option value="">${esc(t('dp.choose'))}</option>${DP_GROUPS.map(g => `<optgroup label="${esc(t('dpg.' + g))}">${DRUM_PATTERNS.filter(d => d.group === g).map(d => `<option value="${d.id}">${esc(t('dp.' + d.id))} (${d.bpm})</option>`).join('')}</optgroup>`).join('')}</select>`);
  lab.dataset.tip = t('dp.tip');
  $('select', lab).addEventListener('change', e => {
    const id = e.target.value; if (!id) return;
    mutate(() => applyDrumPattern(pat, id)); refreshAll(); flash(t('msg.dp', { name: t('dp.' + id) }));
  });
  return lab;
}
/* wybór gotowego wzoru nut dla ścieżki melodycznej (bas 808, cowbell, lead, klawisze, wokal): nadpisuje jej rząd w bieżącym wzorze,
   nuty są przyciągane do skali, reszta ścieżek zostaje, całość można cofnąć */
const LIB_PRE = { bass: 'bp', cow: 'cp', lead: 'lp', keys: 'kp', vox: 'vp' };
function noteLib(pat, key) {
  const pre = LIB_PRE[key], lib = NOTE_LIBS[key];
  const lab = el('label', 'pl2', `${esc(t(pre + '.label'))} <select aria-label="${esc(t(pre + '.label'))}"><option value="">${esc(t('bp.choose'))}</option>${BP_GROUPS.map(g => `<optgroup label="${esc(t('bpg.' + g))}">${lib.filter(b => b.group === g).map(b => `<option value="${b.id}">${esc(t(pre + '.' + b.id))}</option>`).join('')}</optgroup>`).join('')}</select>`);
  lab.dataset.tip = t(key === 'bass' ? 'bp.tip' : 'np.tip');
  $('select', lab).addEventListener('change', e => {
    const id = e.target.value; if (!id) return;
    mutate(() => applyNotePattern(pat, key, id, P.scale)); refreshAll(); flash(t(key === 'bass' ? 'msg.bp' : 'msg.np', { name: t(pre + '.' + id) }));
  });
  return lab;
}
/* siatka kroków: perkusja (rzędy DRUM_ROWS) i efekty auta (CARFX_ROWS); prefix wybiera nazwy rzędów w słowniku */
function paneGrid(pane, DR, prefix) {
  const pat = curPat(), ps = pageStart(), n = pageLen(pat), rowName = k => t(prefix + '.' + k);
  if (!pat.hatR) pat.hatR = arr(pat.kick.length, () => 0);
  const pb = patBar(pat, false);
  if (prefix === 'drum') pb.appendChild(drumLib(pat));
  pane.appendChild(pb);
  const main = el('div', 'sq-main'), wrap = el('div', 'sq'); wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', t('seq.aria'));
  wrap.style.setProperty('--n', n);
  const rl = el('div', 'sq-row'); rl.innerHTML = '<div class="sq-l"></div>';
  const rg = el('div', 'sq-grid'); rg.style.setProperty('--n', n);
  for (let i = 0; i < n; i++) rg.appendChild(el('div', 'sq-n' + (i % 4 === 0 ? ' b' : '') + (i % 16 === 0 && i > 0 ? ' bar2' : ''), i % 4 === 0 ? String(i / 4 % 4 + 1) : ''));
  rl.appendChild(rg); wrap.appendChild(rl);
  const grids = {}; let focus = { r: 0, c: 0 };
  DR.forEach((k, r) => {
    const nm = rowName(k), row = el('div', 'sq-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', nm); row.innerHTML = `<div class="sq-l">${esc(nm)}</div>`;
    const g = el('div', 'sq-grid'); g.style.setProperty('--n', n); grids[k] = g;
    for (let i = 0; i < n; i++) {
      const v = pat[k][ps + i], c = el('button', 'sq-c' + (Math.floor(i / 4) % 2 ? ' g' : '') + (i % 16 === 0 && i > 0 ? ' bar2' : '') + (v > 0 ? ' on' : ''));
      c.dataset.k = k; c.dataset.i = i; c.dataset.r = r; c.style.setProperty('--v', v > 0 ? v : 0); c.tabIndex = (r === 0 && i === 0) ? 0 : -1;
      c.setAttribute('aria-pressed', v > 0); labelCell(c, nm, ps + i, v);
      if (k === 'hat') markRoll(c);
      (seqCols[i] || (seqCols[i] = [])).push(c); g.appendChild(c);
    }
    row.appendChild(g); wrap.appendChild(row);
  });
  function labelCell(c, nm, abs, v) {
    const rl = c.dataset.k === 'hat' && v > 0 && pat.hatR[abs] > 0 ? ', ' + t('seq.roll', { n: pat.hatR[abs] }) : '';
    c.setAttribute('aria-label', t('seq.cell', { name: nm, bar: Math.floor(abs / 16) + 1, step: abs % 16 + 1, state: (v > 0 ? (v >= .99 ? t('seq.on') : t('seq.vel', { v: Math.round(v * 100) })) : t('seq.off')) + rl }));
  }
  function markRoll(c) { const r = c.dataset.k === 'hat' ? pat.hatR[ps + +c.dataset.i] : 0; c.classList.toggle('rt', r > 0); if (r > 0) c.dataset.rt = '×' + r; else delete c.dataset.rt; }
  const setRoll = (c, r) => {                          // ustawia roll na kroku hi-hata (włącza krok, jeśli był pusty)
    const i = +c.dataset.i; if (r > 0 && !(pat.hat[ps + i] > 0)) setCell(c, 1);
    pat.hatR[ps + i] = r; markRoll(c); labelCell(c, rowName('hat'), ps + i, pat.hat[ps + i]); if (r > 0) auditionDrum('hat', 1);
  };
  const setCell = (c, v) => {
    const k = c.dataset.k, i = +c.dataset.i; if (pat[k][ps + i] === v) return;
    pat[k][ps + i] = v; if (k === 'hat' && v === 0) { pat.hatR[ps + i] = 0; markRoll(c); } c.classList.toggle('on', v > 0); c.style.setProperty('--v', v); c.setAttribute('aria-pressed', v > 0); labelCell(c, rowName(k), ps + i, v);
    if (v > 0) auditionDrum(k, v);
  };
  let paint = null;
  const cellAt = (x, y) => {                          // przyciąganie do najbliższej komórki, także w szczelinach
    const rows = [...wrap.querySelectorAll('.sq-row')].slice(1); let row = null, best = 1e9;
    for (const r of rows) { const b = r.getBoundingClientRect(), d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0; if (d < best) { best = d; row = r; } }
    if (!row) return null; const cells = [...row.querySelectorAll('.sq-c')], f = cells[0].getBoundingClientRect(), l = cells[cells.length - 1].getBoundingClientRect();
    const idx = clamp(Math.floor((x - f.left) / ((l.right - f.left) / cells.length)), 0, cells.length - 1); return cells[idx];
  };
  wrap.addEventListener('pointerdown', e => {
    const c = e.target.closest('.sq-c'); if (!c) return; e.preventDefault(); snap(); c.focus({ preventScroll: true });
    const k = c.dataset.k, i = +c.dataset.i, cur = pat[k][ps + i];
    if (rollMode && k === 'hat') { paint = 'vel'; setRoll(c, nextRoll(pat.hatR[ps + i])); }
    else if (velMode) { paint = 'vel'; setCell(c, nextVel(cur)); } else { paint = cur > 0 ? 0 : 1; setCell(c, paint); }
    if (e.pointerType !== 'mouse') try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  });
  wrap.addEventListener('pointermove', e => {
    if (paint === null || paint === 'vel' || (e.pointerType === 'mouse' && !(e.buttons & 1))) return;
    const c = cellAt(e.clientX, e.clientY); if (c) setCell(c, paint);
  });
  const endPaint = () => { if (paint !== null) { paint = null; save(); tutTouch(); renderArrangement(); } };
  wrap.addEventListener('pointerup', endPaint); wrap.addEventListener('pointercancel', endPaint);
  addEventListener('pointerup', () => { if (paint !== null && !wrap.isConnected) paint = null; });
  /* klawiatura: strzałki poruszają fokusem, spacja/enter przełącza, V = głośność kroku */
  const cellOf = (r, c) => grids[DR[r]].children[c];
  wrap.addEventListener('keydown', e => {
    const c = e.target.closest('.sq-c'); if (!c) return; let r = +c.dataset.r, col = +c.dataset.i;
    const mv = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (mv) { e.preventDefault(); r = clamp(r + mv[0], 0, DR.length - 1); col = clamp(col + mv[1], 0, n - 1); }
    else if (e.key === 'Home') { e.preventDefault(); col = 0; } else if (e.key === 'End') { e.preventDefault(); col = n - 1; }
    else if (e.key === 'PageDown' && page < pageCount(pat) - 1) { e.preventDefault(); page++; renderEditor(); const nc = $('.sq-c'); if (nc) nc.focus(); return; }
    else if (e.key === 'PageUp' && page > 0) { e.preventDefault(); page--; renderEditor(); const nc = $('.sq-c'); if (nc) nc.focus(); return; }
    else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey && c.dataset.k === 'hat') {
      e.preventDefault(); e.stopPropagation(); snap(); setRoll(c, nextRoll(pat.hatR[ps + col])); save(); renderArrangement(); announce(c.getAttribute('aria-label')); return;
    } else if (e.key.toLowerCase() === 'v' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); e.stopPropagation(); snap(); const k = c.dataset.k, cur = pat[k][ps + col]; setCell(c, nextVel(cur)); save(); renderArrangement(); announce(c.getAttribute('aria-label')); return;
    } else return;
    const nc = cellOf(r, col); if (nc && nc !== c) { c.tabIndex = -1; nc.tabIndex = 0; nc.focus(); }
  });
  wrap.addEventListener('click', e => {                // klawiatura (Enter/Spacja) wywołuje click z detail = 0
    if (e.detail !== 0) return; const c = e.target.closest('.sq-c'); if (!c) return;
    snap(); const k = c.dataset.k, cur = pat[k][ps + +c.dataset.i];
    if (rollMode && k === 'hat') setRoll(c, nextRoll(pat.hatR[ps + +c.dataset.i])); else setCell(c, velMode ? nextVel(cur) : (cur > 0 ? 0 : 1));
    save(); tutTouch(); renderArrangement(); announce(c.getAttribute('aria-label'));
  });
  main.appendChild(wrap);
  const side = el('div', 'sq-side');
  const vb = el('button', 'btn' + (velMode ? ' on' : ''), esc(t('seq.velmode'))); vb.setAttribute('aria-pressed', velMode); vb.dataset.tip = t('tip.velmode');
  vb.addEventListener('click', () => { velMode = !velMode; renderEditor(); });
  side.appendChild(vb);
  if (prefix === 'drum') {
    const rb = el('button', 'btn' + (rollMode ? ' on' : ''), esc(t('seq.rollmode'))); rb.setAttribute('aria-pressed', rollMode); rb.dataset.tip = t('tip.rollmode');
    rb.addEventListener('click', () => { rollMode = !rollMode; renderEditor(); });
    side.appendChild(rb);
  }
  const gk = el('div', 'devs-mini');
  gk.appendChild(Knob({ id: 'kn-swing', label: t('seq.swing'), min: 0, max: 100, step: 1, def: 0, size: 40, sm: true, tip: t('tip.swing'), get: () => P.swing, set: v => { P.swing = v; }, commit: save, fmt: v => Math.round(v) + '%', color: COL.drums }));
  gk.appendChild(Knob({ id: 'kn-human', label: t('seq.human'), min: 0, max: 100, step: 1, def: 0, size: 40, sm: true, tip: t('tip.human'), get: () => P.humanize, set: v => { P.humanize = v; }, commit: save, fmt: v => Math.round(v) + '%', color: COL.drums }));
  if (prefix === 'drum') side.appendChild(gk); main.appendChild(side); pane.appendChild(main);
  pane.appendChild(el('p', 'hint', esc(t(prefix === 'drum' ? 'hint.seq' : 'hint.carfx'))));
}

/* --- piano roll (bas 808 i cowbell) */
function paneRoll(pane, key) {
  const pat = curPat(), ps = pageStart(), n = pageLen(pat), rows = scaleRows(P.scale, key), RH = isTouch() ? 30 : 22, col = COL[key], rootSemi = ROLL_ROOT[key];
  const pb = patBar(pat, true);
  pb.appendChild(noteLib(pat, key));
  pane.appendChild(pb);
  const host = el('div', 'pr'), keys = el('div', 'pr-keys'), gw = el('div', 'pr-grid'), cv = el('canvas'), ph = el('div', 'pr-ph');
  rows.forEach(s => { const nm = noteName(P, s); keys.appendChild(el('div', 'pr-key' + (nm.includes('#') ? ' blk' : '') + (s === rootSemi ? ' root' : ''), nm)); });
  keys.style.setProperty('--rh', RH + 'px'); gw.append(cv, ph); host.append(keys, gw); pane.appendChild(host);
  pane.appendChild(el('p', 'hint', esc(t('hint.' + key))));
  cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', t('roll.aria', { track: trkName(key) }));
  let hover = null, cur = { s: 0, r: Math.max(0, rows.indexOf(rootSemi)) }, focused = false;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function draw() {
    const w = gw.clientWidth, h = rows.length * RH, d = devicePixelRatio || 1; if (!w) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    rows.forEach((s, r) => { c.fillStyle = cssv(noteName(P, s).includes('#') ? '--rl-blk' : '--rl-wht'); c.fillRect(0, r * RH, w, RH); c.fillStyle = cssv('--ln'); c.fillRect(0, (r + 1) * RH - 1, w, 1); });
    const sw = w / n;
    for (let i = 0; i <= n; i++) { c.fillStyle = cssv((ps + i) % 16 === 0 ? '--rl-bar' : i % 4 === 0 ? '--rl-beat' : '--rl-step'); c.fillRect(Math.round(i * sw), 0, 1, h); }
    for (let i = 0; i < n; i++) {
      const o = Math.floor((ps + i) / 16) * 16, s = (ps + i) % 16, v = pat[key][ps + i]; if (v === null || v === undefined) continue; const r = rows.indexOf(v); if (r < 0) continue;
      let len = 1; if (key !== 'cow') for (let j = s + 1; j < 16 && (pat.bass[o + j] === null || pat.bass[o + j] === undefined); j++) len++;
      len = Math.min(len, n - i);
      const x = i * sw + 1, y = r * RH + 1, ww = len * sw - 2;
      c.fillStyle = col; rr(c, x, y, ww, RH - 3, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 1, y, ww - 2, 1);
      if (ww > 24) { c.fillStyle = 'rgba(0,0,0,.78)'; c.font = '600 10px system-ui,sans-serif'; c.textBaseline = 'middle'; c.fillText(noteName(P, v), x + 5, y + (RH - 3) / 2); }
    }
    if (hover) { c.fillStyle = 'rgba(128,128,128,.25)'; c.fillRect(hover.s * sw + 1, hover.r * RH, sw - 1, RH - 1); }
    if (focused) { c.strokeStyle = cssv('--bl'); c.lineWidth = 2; c.strokeRect(cur.s * sw + 1.5, cur.r * RH + 1.5, sw - 3, RH - 3); }
  }
  const cell = e => { const r = cv.getBoundingClientRect(); return { s: clamp(Math.floor((e.clientX - r.left) / r.width * n), 0, n - 1), r: clamp(Math.floor((e.clientY - r.top) / RH), 0, rows.length - 1) }; };
  function toggle(s, r) {
    const semi = rows[r], idx = ps + s, was = pat[key][idx] === semi;
    snap(); pat[key][idx] = was ? null : semi; save(); draw(); tutTouch(); renderArrangement();
    if (!was) { ensureAudio(); const tt = AC.currentTime + .02; G.prevBass = null; if (key === 'bass') V.bass(G, tt, semi, .45); else if (key === 'cow') V.cow(G, tt, semi); else if (key === 'lead') V.lead(G, tt, semi, .35); else if (key === 'keys') V.keys(G, tt, semi, .6); else V.vox(G, tt, semi, .5); }
    return !was;
  }
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; hover = cell(e); draw(); });
  cv.addEventListener('pointerleave', () => { hover = null; draw(); });
  cv.addEventListener('pointerdown', e => { const c = cell(e); cur = c; cv.focus({ preventScroll: true }); toggle(c.s, c.r); });
  cv.addEventListener('focus', () => { focused = true; draw(); announce(t('roll.focus')); }); cv.addEventListener('blur', () => { focused = false; draw(); });
  cv.addEventListener('keydown', e => {
    const mv = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (mv) { e.preventDefault(); cur = { s: clamp(cur.s + mv[0], 0, n - 1), r: clamp(cur.r + mv[1], 0, rows.length - 1) }; }
    else if (e.key === 'Home') { e.preventDefault(); cur.s = 0; } else if (e.key === 'End') { e.preventDefault(); cur.s = n - 1; }
    else if (e.key === 'PageDown' && page < pageCount(pat) - 1) { e.preventDefault(); page++; renderEditor(); $('.pr-grid canvas').focus(); return; }
    else if (e.key === 'PageUp' && page > 0) { e.preventDefault(); page--; renderEditor(); $('.pr-grid canvas').focus(); return; }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const on = toggle(cur.s, cur.r); announce(t(on ? 'roll.added' : 'roll.removed', { note: noteName(P, rows[cur.r]), bar: Math.floor((ps + cur.s) / 16) + 1, step: (ps + cur.s) % 16 + 1 })); return; }
    else return;
    const v = pat[key][ps + cur.s]; draw();
    announce(t('roll.pos', { note: noteName(P, rows[cur.r]), bar: Math.floor((ps + cur.s) / 16) + 1, step: (ps + cur.s) % 16 + 1, state: v === rows[cur.r] ? t('roll.has') : t('roll.empty') }));
  });
  new ResizeObserver(draw).observe(gw); draw();
  roll = { draw, setPlayhead(i) { if (i < 0 || i >= n) { ph.style.display = 'none'; return; } ph.style.display = 'block'; ph.style.left = i / n * 100 + '%'; ph.style.width = 100 / n + '%'; } };
}

/* --- brzmienie */
function segmented(label, options, value, onPick) {
  const g = el('div', 'seg'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
  options.forEach(([id, txt, tip]) => {
    const b = el('button', 'segb' + (id === value ? ' on' : ''), esc(txt)); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === value); if (tip) b.dataset.tip = tip;
    b.addEventListener('click', () => onPick(id)); g.appendChild(b);
  });
  return g;
}
const KIT_AUD = { kick: () => V.kick(G, AC.currentTime + .03, 1), snare: () => V.snare(G, AC.currentTime + .03, .85), clap: () => V.clap(G, AC.currentTime + .03, .75), hat: () => { V.hat(G, AC.currentTime + .03, 1, false); V.hat(G, AC.currentTime + .25, 1, true); }, perc: () => V.perc(G, AC.currentTime + .03, 1) };
function paneSound(pane) {
  const devs = el('div', 'devs snd');
  const dev = (title, knobs, extras) => { const d = el('div', 'dev'), b = el('div', 'dev-b'); d.appendChild(el('div', 'dev-h', esc(title))); (extras || []).forEach(x => d.appendChild(x)); knobs.forEach(k => b.appendChild(k)); if (knobs.length) d.appendChild(b); devs.appendChild(d); };
  const refresh = () => { if (G) applyParams(G); renderEditor(); };
  const pick = (label, prefix, table, cur, set, aud, tipKey) => segmented(label, Object.keys(table).map(k => [k, t(prefix + '.' + k), tipKey ? t(prefix + '.' + k + '.tip') : '']), cur, id => { mutate(() => set(id)); refresh(); ensureAudio(); G.prevBass = null; aud(); });
  const sub = txt => el('div', 'dev-s', esc(txt));
  // perkusja: wybór brzmień zestawu
  const kit = KIT_KEYS.flatMap(k => [sub(t('kit.' + k)), pick(t('kit.' + k), k, KIT_TABLES[k], P.kit[k], id => { P.kit[k] = id; }, KIT_AUD[k])]);
  dev(t('dev.kit'), [], kit);
  dev(t('dev.bass'), [KK('bassDecay', t('k.decay'), .3, 2.5, .05, t('tip.k.decay'), COL.bass), KK('bassDrive', t('k.drive'), 0, 2, .05, t('tip.k.bdrive'), COL.bass), KK('bassGlide', t('k.glide'), 0, 1, .05, t('tip.k.glide'), COL.bass)],
    [pick(t('bass.type'), 'bass', BASS_TYPES, P.bassType, id => { P.bassType = id; }, auditionBass, true)]);
  dev(t('dev.cow'), [KK('cowDelay', t('k.delay'), 0, 1, .05, t('tip.k.delay'), COL.cow), KK('cowVerb', t('k.verb'), 0, 1.5, .05, t('tip.k.verb'), COL.cow)],
    [pick(t('cow.type'), 'cow', COW_TYPES, P.cowType, id => { P.cowType = id; }, () => V.cow(G, AC.currentTime + .03, 24))]);
  dev(t('dev.lead'), [KK('leadGate', t('k.gate'), .2, 1, .05, t('tip.k.gate'), COL.lead), KK('leadDelay', t('k.delay'), 0, 1, .05, t('tip.k.sdelay'), COL.lead), KK('leadVerb', t('k.verb'), 0, 1.5, .05, t('tip.k.sverb'), COL.lead)],
    [pick(t('lead.type'), 'lead', LEAD_TYPES, P.leadType, id => { P.leadType = id; }, () => V.lead(G, AC.currentTime + .03, 31, .45))]);
  dev(t('dev.keys'), [KK('keysGate', t('k.gate'), .2, 1, .05, t('tip.k.gate'), COL.keys), KK('keysDelay', t('k.delay'), 0, 1, .05, t('tip.k.sdelay'), COL.keys), KK('keysVerb', t('k.verb'), 0, 1.5, .05, t('tip.k.sverb'), COL.keys)],
    [pick(t('keys.type'), 'keys', KEYS_TYPES, P.keysType, id => { P.keysType = id; }, () => V.keys(G, AC.currentTime + .03, 17, .8)), sub(t('chord.label')),
     pick(t('chord.label'), 'chord', CHORD_MODES, P.chord, id => { P.chord = id; }, () => V.keys(G, AC.currentTime + .03, 17, .8))]);
  dev(t('dev.vox'), [KK('voxGate', t('k.gate'), .2, 1, .05, t('tip.k.gate'), COL.vox), KK('voxDelay', t('k.delay'), 0, 1, .05, t('tip.k.sdelay'), COL.vox), KK('voxVerb', t('k.verb'), 0, 1.5, .05, t('tip.k.sverb'), COL.vox)],
    [pick(t('vox.type'), 'vox', VOX_TYPES, P.voxType, id => { P.voxType = id; }, () => V.vox(G, AC.currentTime + .03, 29, .6))]);
  dev(t('dev.char'), [KK('unsettle', t('k.unsettle'), 0, 2, .05, t('tip.k.unsettle'), COL.atm), KK('sc', t('k.sc'), 0, 1, .05, t('tip.k.sc'), COL.atm), KK('drive', t('k.sat'), .2, 3, .05, t('tip.k.sat'), COL.atm)]);
  pane.appendChild(devs); pane.appendChild(el('p', 'hint', esc(t('hint.sound'))));
}
function auditionBass() { ensureAudio(); G.prevBass = null; V.bass(G, AC.currentTime + .03, 0, .6); }

/* --- EQ i filtry ścieżek */
function paneEq(pane) {
  const wrap = el('div', 'eqs');
  TRK.forEach(tr => {
    const e = P.eq[tr.id], nm = trkName(tr.id), d = el('div', 'dev eqdev'); d.style.setProperty('--col', COL[tr.id]); d.setAttribute('role', 'group'); d.setAttribute('aria-label', nm);
    d.appendChild(el('div', 'dev-h', esc(nm)));
    const b = el('div', 'dev-b'), db = v => (v > 0 ? '+' : '') + v.toFixed(1), cm = () => { if (G) applyParams(G); };
    const gk = (k, lbl, tip) => Knob({ label: lbl, min: -12, max: 12, step: .5, def: 0, size: 38, sm: true, tip, color: COL[tr.id], get: () => e[k], set: v => { e[k] = v; cm(); }, commit: save, fmt: db });
    b.appendChild(LogKnob({ label: t('eq.hp'), min: 20, max: 2000, def: 20, size: 38, sm: true, tip: t('tip.eq.hp'), color: COL[tr.id], get: () => e.hp, set: v => { e.hp = v; cm(); }, commit: save }));
    b.appendChild(gk('lo', t('eq.lo'), t('tip.eq.lo'))); b.appendChild(gk('mid', t('eq.mid'), t('tip.eq.mid'))); b.appendChild(gk('hi', t('eq.hi'), t('tip.eq.hi')));
    b.appendChild(LogKnob({ label: t('eq.lp'), min: 500, max: 20000, def: 20000, size: 38, sm: true, tip: t('tip.eq.lp'), color: COL[tr.id], get: () => e.lp, set: v => { e.lp = v; cm(); }, commit: save }));
    d.appendChild(b); wrap.appendChild(d);
  });
  pane.appendChild(wrap); pane.appendChild(el('p', 'hint', esc(t('hint.eq'))));
}

/* --- silnik */
const sceneSec = (car, bars = 2) => ({ kind: 'drop', bars, car, layers: {}, fxIn: 'none', fxOut: 'none' });
const FX = {
  shift: () => V.shift(G, AC.currentTime + .02), burble: () => V.burble(G, AC.currentTime + .02), chirp: () => V.chirp(G, AC.currentTime + .02, 1, (Math.random() - .5) * .8),
  flutter: () => V.flutter(G, AC.currentTime + .02), burnout: () => V.burnout(G, AC.currentTime + .02, 2.2), handbrake: () => V.handbrake(G, AC.currentTime + .02),
  start: () => playCarScene(G, AC.currentTime + .03, sceneSec('start', 3)), passby: () => playCarScene(G, AC.currentTime + .03, sceneSec('passby', 3)),
  blow: () => V.blow(G, AC.currentTime + .02), screech: () => V.screech(G, AC.currentTime + .02, 2, (Math.random() - .5) * 1.2),
  pops: () => { for (let i = 0; i < 7; i++) V.pop(G, AC.currentTime + .02 + i * .07 + Math.random() * .05, .4 + Math.random() * .6, (Math.random() - .5) * .8); },
  whisper: () => V.whisper(G, AC.currentTime + .02, ['a', 'o', 'e'][Math.floor(Math.random() * 3)], Math.random() < .4, (Math.random() - .5) * 1.4, .6 * P.k.unsettle),
  crash: () => V.crash(G, AC.currentTime + .02), hit: () => V.cow(G, AC.currentTime + .02, 24),
  limiter: () => playCarScene(G, AC.currentTime + .03, sceneSec('limiter', 1)), launch: () => playCarScene(G, AC.currentTime + .03, sceneSec('launch', 2)),
  downshift: () => playCarScene(G, AC.currentTime + .03, sceneSec('downshift', 2)), donut: () => playCarScene(G, AC.currentTime + .03, sceneSec('donut', 2)),
  horn: () => V.horn(G, AC.currentTime + .02, .55), siren: () => V.siren(G, AC.currentTime + .02, 2.6), nitro: () => V.nitro(G, AC.currentTime + .02),
  door: () => V.door(G, AC.currentTime + .02), gearwhine: () => V.gearwhine(G, AC.currentTime + .02, 2.4),
};
function revOn() {
  ensureAudio(); if (!liveEng) { liveEng = makeEngine(G); liveEng.start(AC.currentTime); liveEng.cs.offset.value = 850 / liveEng.div; }
  const tt = AC.currentTime, E = liveEng;
  [E.cs.offset, E.amp.gain, E.thr.gain, E.tg.gain].forEach(p => p.cancelScheduledValues(tt));
  E.cs.offset.setTargetAtTime(7800 / E.div, tt, .75); E.amp.gain.setTargetAtTime(.9, tt, .05); if (E.T.vtec) { E.hiG.gain.cancelScheduledValues(tt); E.hiG.gain.setTargetAtTime(E.hiBase + E.T.vtecAmt, tt + .9, .15); } E.thr.gain.setTargetAtTime(1, tt, .1); E.tg.gain.setTargetAtTime(.05 * E.turbo, tt, .8);
}
function revOff() {
  if (!liveEng) return; const tt = AC.currentTime, E = liveEng;
  [E.cs.offset, E.amp.gain, E.thr.gain, E.tg.gain].forEach(p => p.cancelScheduledValues(tt));
  E.cs.offset.setTargetAtTime(850 / E.div, tt, .45); if (E.T.vtec) { E.hiG.gain.cancelScheduledValues(tt); E.hiG.gain.setTargetAtTime(E.hiBase, tt, .2); } E.thr.gain.setTargetAtTime(.45, tt, .1); E.tg.gain.setTargetAtTime(0, tt, .1); E.amp.gain.setTargetAtTime(0, tt + .15, .35);
  for (let i = 0; i < 4; i++) V.pop(G, tt + .05 + i * .09 + Math.random() * .04, .5 + Math.random() * .5, (Math.random() - .5) * .8);
  V.blow(G, tt + .02, .8);
}
const PADS = [['rev', 'R'], ['blow', 'B'], ['screech', 'S'], ['pops', 'P'], ['shift', 'G'], ['burble', 'U'], ['chirp', 'K'], ['flutter', 'F'], ['burnout', 'O'], ['handbrake', 'D'], ['start', 'I'], ['passby', 'J'], ['whisper', 'W'], ['crash', 'C'], ['hit', 'H'],
  ['limiter', 'L'], ['launch', 'A'], ['downshift', 'T'], ['donut', 'Y'], ['horn', 'N'], ['siren', 'E'], ['nitro', 'X'], ['door', 'Q'], ['gearwhine', 'M']];
function paneEngine(pane) {
  const w = el('div', 'eng'), left = el('div'), right = el('div');
  left.innerHTML = `<canvas id="tach" width="200" height="200" role="img" aria-label="${esc(t('eng.tach'))}"></canvas>`;
  const sel = el('label', 'pl2 engsel', `${esc(t('eng.type'))} <select id="engSel" aria-label="${esc(t('eng.type'))}">${ENGINE_GROUPS.map(g => `<optgroup label="${esc(t('eng.grp.' + g))}">${Object.keys(ENGINES).filter(k => ENGINES[k].group === g).map(k => `<option value="${k}"${k === P.engine ? ' selected' : ''}>${esc(t('eng.' + k))}</option>`).join('')}</optgroup>`).join('')}</select>`);
  $('select', sel).addEventListener('change', e => { const id = e.target.value; mutate(() => { P.engine = id; }); liveEng = null; renderEditor(); flash(t('msg.engine', { name: t('eng.' + id) })); ensureAudio(); playCarScene(G, AC.currentTime + .03, sceneSec('passby', 2)); });
  right.appendChild(sel); right.appendChild(el('p', 'engnote', esc(t('eng.' + P.engine + '.tip'))));
  const pads = el('div', 'pads');
  PADS.forEach(([id, key]) => {
    const b = el('button', 'pad' + (id === 'rev' ? ' rev' : ''), `${esc(t('pad.' + id))}<small>${id === 'rev' ? esc(t('pad.hold')) + ' · ' : ''}${key}</small>`); b.dataset.tip = t('padtip.' + id); b.id = 'pad-' + id;
    if (id === 'rev') {
      b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } b.classList.add('hold'); revOn(); });
      const off = () => { if (b.classList.contains('hold')) { b.classList.remove('hold'); revOff(); } };
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('blur', off);
      b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); b.classList.add('hold'); revOn(); } });
      b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') off(); });
    } else b.addEventListener('pointerdown', () => { ensureAudio(); FX[id](); });
    if (id !== 'rev') b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ensureAudio(); FX[id](); } });
    pads.appendChild(b);
  });
  right.appendChild(pads); right.appendChild(el('p', 'hint', esc(t('hint.eng'))));
  w.append(left, right); pane.appendChild(w);
}

/* --- sekcja (inspektor) */
function paneSection(pane) {
  sel = clamp(sel, 0, P.sections.length - 1); const s = P.sections[sel], g = el('div', 'insp'), auto = secName(P, sel);
  g.innerHTML = `<label for="iName">${esc(t('sec.name'))}</label><div><input type="text" id="iName" maxlength="24" value="${esc(s.name || '')}" placeholder="${esc(auto)}"></div>
    <label for="iKind">${esc(t('sec.kind'))}</label><div><select id="iKind">${KIND_KEYS.map(k => `<option value="${k}"${k === s.kind ? ' selected' : ''}>${esc(kindName(k))}</option>`).join('')}</select></div>
    <label>${esc(t('sec.len'))}</label><div class="step"><button id="iM" aria-label="${esc(t('sec.less'))}">−</button><b id="iB" style="min-width:64px;text-align:center">${esc(tn('unit.bars', s.bars))}</b><button id="iP" aria-label="${esc(t('sec.more'))}">+</button></div>
    <label for="iPat">${esc(t('sec.pattern'))}</label><div><select id="iPat">${P.patterns.map(p => `<option value="${p.id}"${p.id === s.pattern ? ' selected' : ''}>${esc(p.id)} · ${esc(tn('unit.bars', p.bars))}</option>`).join('')}</select></div>
    <label>${esc(t('sec.layers'))}</label><div class="togs">${TRK.map(tr => `<button class="tog${s.layers[tr.id] ? ' on' : ''}" style="--col:${COL[tr.id]}" data-l="${tr.id}" aria-pressed="${!!s.layers[tr.id]}">${esc(trkName(tr.id))}</button>`).join('')}</div>
    <label for="iCar">${esc(t('sec.car'))}</label><div><select id="iCar">${CAR_SCENES.map(k => `<option value="${k}"${k === (s.car || 'auto') ? ' selected' : ''}>${esc(t('scene.' + k))}</option>`).join('')}</select></div>
    <label for="iFxIn">${esc(t('sec.fx'))}</label><div class="acts"><select id="iFxIn" aria-label="${esc(t('sec.fxin'))}">${FX_IN.map(k => `<option value="${k}"${k === (s.fxIn || 'none') ? ' selected' : ''}>${esc(t('fxin.' + k))}</option>`).join('')}</select><select id="iFxOut" aria-label="${esc(t('sec.fxout'))}">${FX_OUT.map(k => `<option value="${k}"${k === (s.fxOut || 'none') ? ' selected' : ''}>${esc(t('fxout.' + k))}</option>`).join('')}</select></div>
    <label>${esc(t('sec.what'))}</label><div style="color:var(--tx2);max-width:60ch">${esc(kindInfo(s.kind))}</div>
    <label>${esc(t('sec.actions'))}</label><div class="acts"><button class="btn" id="iPlay">${esc(t('sec.play'))}</button><button class="btn" id="iLoop">${esc(t('sec.loop'))}</button><button class="btn" id="iCopy">${esc(t('sec.copy'))}</button><button class="btn" id="iDup">${esc(t('sec.dup'))}</button><button class="btn" id="iL" aria-label="${esc(t('menu.moveleft'))}"${sel === 0 ? ' disabled' : ''}>◀</button><button class="btn" id="iR" aria-label="${esc(t('menu.moveright'))}"${sel === P.sections.length - 1 ? ' disabled' : ''}>▶</button><button class="btn" id="iDel">${esc(t('sec.del'))}</button></div>
    <label>${esc(t('sec.options'))}</label><div class="acts"><label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" id="oFill"${P.fill ? ' checked' : ''}> ${esc(t('opt.fill'))}</label><label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" id="oRoll"${P.hatRoll ? ' checked' : ''}> ${esc(t('opt.roll'))}</label></div>`;
  pane.appendChild(g);
  const re = () => { renderArrangement(); renderEditor(); tutTouch(); };
  $('#iName', g).addEventListener('change', e => mutate(() => { s.name = e.target.value.trim().slice(0, 24) || null; renderArrangement(); }));
  $('#iKind', g).addEventListener('change', e => mutate(() => { s.kind = e.target.value; re(); }));
  $('#iM', g).addEventListener('click', () => mutate(() => { s.bars = Math.max(1, s.bars - 1); re(); }));
  $('#iP', g).addEventListener('click', () => mutate(() => { s.bars = Math.min(32, s.bars + 1); re(); }));
  $('#iPat', g).addEventListener('change', e => mutate(() => { s.pattern = e.target.value; re(); }));
  g.querySelectorAll('.tog').forEach(b => b.addEventListener('click', () => mutate(() => { s.layers[b.dataset.l] = s.layers[b.dataset.l] ? 0 : 1; re(); })));
  $('#iCar', g).addEventListener('change', e => mutate(() => { s.car = e.target.value; if (s.car !== 'auto') s.layers.car = 1; re(); }));
  const fxCh = (key, e) => mutate(() => { s[key] = e.target.value; if (e.target.value !== 'none') s.layers.fx = 1; re(); });
  $('#iFxIn', g).addEventListener('change', e => fxCh('fxIn', e)); $('#iFxOut', g).addEventListener('change', e => fxCh('fxOut', e));
  $('#iPlay', g).addEventListener('click', () => play(sel));
  $('#iLoop', g).addEventListener('click', loopSelectedSection);
  $('#iCopy', g).addEventListener('click', copySection); $('#iDup', g).addEventListener('click', duplicateSection); $('#iDel', g).addEventListener('click', deleteSection);
  $('#iL', g).addEventListener('click', () => moveSection(-1)); $('#iR', g).addEventListener('click', () => moveSection(1));
  $('#oFill', g).addEventListener('change', e => { P.fill = e.target.checked; save(); });
  $('#oRoll', g).addEventListener('change', e => { P.hatRoll = e.target.checked; save(); });
}

/* ================================================================ biblioteka */
function renderBrowser() {
  const b = $('#browser'); b.innerHTML = '';
  const grp = (title, items, note) => {
    const g = el('div', 'bgrp'); g.appendChild(el('div', 'bh', esc(title))); items.forEach(i => g.appendChild(i)); if (note) g.appendChild(el('div', 'bnote', esc(note))); b.appendChild(g);
  };
  const item = (txt, fn, cls = '', n = '', tip = '') => { const i = el('button', 'bi ' + cls, `<span class="n">${n}</span><span>${esc(txt)}</span>`); if (tip) i.dataset.tip = tip; i.addEventListener('click', fn); return i; };
  grp(t('br.presets'), Object.keys(PRESETS).map(n => item(n, () => applyPreset(n), '', '', t('tip.preset'))));
  grp(t('br.patterns'), [item(t('br.random'), randomize), item(t('br.empty'), () => { mutate(() => { const p = curPat(), e = emptyPattern(p.bars, p.id, p.name); Object.assign(p, e); }); refreshAll(); flash(t('msg.cleared')); }), item(t('br.default'), () => { mutate(() => { const p = curPat(), d = defaultPattern(p.id, p.name); Object.assign(p, resizePattern(d, p.bars)); }); refreshAll(); })]);
  if (typeof LESSONS !== 'undefined') grp(t('br.tutorial'), LESSONS.map((l, i) => { const x = item(t('les.' + l.id + '.title'), () => tutStart(i), tutIndex === i && tutOpen ? 'cur' : '', String(i + 1)); if (tutDone[l.id]) x.appendChild(el('span', 'ck', '✓')); return x; }), t('br.tutnote'));
}
function applyPreset(name) {
  const pr = PRESETS[name]; if (!pr) return;
  snap(); const f = structuredClone(DEFAULT);
  Object.assign(P.k, f.k, pr.k); P.bpm = pr.bpm; P.transpose = pr.transpose; P.seed = pr.seed; P.scale = pr.scale || 'phrygian'; P.engine = pr.engine || 'v6'; P.bassType = pr.bassType || 'classic';
  P.swing = pr.swing || 0; P.humanize = pr.humanize || 0; P.loopRange = null; if (P.loop === 'range') P.loop = 'song'; P.auto = [];
  P.kit = { ...f.kit, ...(pr.kit || {}) }; P.cowType = pr.cowType || f.cowType; P.leadType = pr.leadType || f.leadType; P.keysType = pr.keysType || f.keysType; P.voxType = pr.voxType || f.voxType; P.chord = pr.chord || f.chord;
  if (pr.full) { P.patterns = [randomPattern(pr.pattern, P.scale, 2, 'A', 'A', { full: true }), randomPattern(pr.pattern + 7, P.scale, 4, 'B', 'B', { full: true })]; P.sections = fullSections(); }
  else { P.patterns = [pr.pattern === 'default' ? defaultPattern('A') : randomPattern(pr.pattern, P.scale, 2, 'A')]; P.sections = defaultSections().map(s => ({ ...s, pattern: 'A' })); }
  liveEng = null; sel = 0; page = 0; save(); refreshAll(); flash(t('msg.preset', { name }));
}
function randomize() {
  snap(); P.seed = Math.floor(Math.random() * 99999); const p = curPat(), full = P.sections.some(s => s.layers.lead || s.layers.keys || s.layers.vox || s.layers.fx), r = randomPattern(P.seed, P.scale, p.bars, p.id, p.name, { full }); Object.assign(p, r);
  save(); refreshAll(); flash(t('msg.random', { seed: P.seed }));
}
