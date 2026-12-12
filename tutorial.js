'use strict';
/* ============================================================ samouczek */
const TUT_KEY = 'phonkStudio.tut';
let tutIndex = 0, tutOpen = false, tutDone = {}, tutFlags = {}, tutRaf = 0;
try { tutDone = JSON.parse(localStorage.getItem(TUT_KEY) || '{}').done || {}; } catch (e) { tutDone = {}; }

const hasKind = k => P.sections.some(s => s.kind === k);
const bars = k => P.sections.filter(s => s.kind === k).reduce((a, s) => a + s.bars, 0);
const cnt = a => a.slice(0, 16).filter(v => v > 0).length;                   // bębny: głośność > 0
const cntN = a => a.slice(0, 16).filter(v => v !== null && v !== undefined).length; // nuty: null albo półton (0 = pryma)
const songSec = () => totalBars(P) * 4 * 60 / P.bpm;

/* wzór sprawdzany przez lekcje i kontrolę jakości: pierwszy drop (albo pierwszy wzór) */
const dropPat = () => { const s = P.sections.find(x => x.kind === 'drop'); return s ? patOfSec(P, s) : P.patterns[0]; };
function fillFromDefault(p, keys) { const d = defaultPattern(); keys.forEach(k => { p[k] = arr(p.bars * 16, i => d[k][i % 32]); }); }

/* kontrola jakości: lista sprawdzeń na bieżącym projekcie (teksty w słownikach: qc.<id>.t / qc.<id>.h) */
function qualityChecks() {
  const pt = dropPat(), Ls = layout(P), out = [];
  const add = (id, ok, params) => out.push({ id, ok, title: t('qc.' + id + '.t', params), hint: t('qc.' + id + '.h', params) });
  add('tempo', P.bpm >= 130 && P.bpm <= 150);
  add('parts', hasKind('intro') && hasKind('drop') && hasKind('outro'));
  const dropPrev = Ls.filter(s => s.kind === 'drop' && s.si > 0).every(s => ['build', 'break'].includes(Ls[s.si - 1].kind));
  add('prebuild', hasKind('drop') && dropPrev);
  add('dropbars', bars('drop') >= 8);
  const dur = songSec(); add('length', dur >= 40 && dur <= 180, { len: `${Math.floor(dur / 60)}:${String(Math.round(dur % 60)).padStart(2, '0')}` });
  add('kick', pt.kick[0] > 0 && cnt(pt.kick) >= 3 && cnt(pt.kick) <= 8);
  add('clap', pt.clap[4] > 0 && pt.clap[12] > 0);
  add('hat', cnt(pt.hat) >= 12);
  add('bassroot', pt.bass[0] === 0);
  add('bassn', cntN(pt.bass) >= 2 && cntN(pt.bass) <= 6);
  add('cown', cntN(pt.cow) >= 3 && cntN(pt.cow) <= 8);
  add('unsettle', P.k.unsettle >= .8);
  add('sc', P.k.sc >= .4);
  add('ms', !TRK.some(x => P.mute[x.id] || P.solo[x.id]));
  add('master', P.mixdb.master <= 0);
  add('dropcar', !Ls.some(s => s.kind === 'drop' && s.layers.car));
  return out;
}

/* lekcje: teksty w słownikach (les.<id>.title / .body / .act) */
const LESSONS = [
  { id: 'intro', target: null },
  { id: 'tempo', target: '#tempoGrp', check: () => P.bpm >= 130 && P.bpm <= 150,
    act: () => { snap(); P.bpm = 140; P.transpose = 0; save(); syncTransport(); renderEditor(); } },
  { id: 'struct', target: '#arrPanel', check: () => hasKind('intro') && hasKind('build') && hasKind('drop') && hasKind('outro'),
    act: () => { snap(); P.sections = defaultSections().map(x => ({ ...x, pattern: P.patterns[0].id })); sel = 0; save(); refreshAll(); } },
  { id: 'drums', tab: 'seq', target: '#pane', check: () => { const p = dropPat(); return p.kick[0] > 0 && p.clap[4] > 0 && p.clap[12] > 0 && cnt(p.hat) >= 12; },
    act: () => { snap(); fillFromDefault(dropPat(), ['kick', 'clap', 'hat', 'ohat']); save(); renderEditor(); renderArrangement(); } },
  { id: 'bass', tab: 'bass', target: '#pane', check: () => { const p = dropPat(); return p.bass[0] === 0 && cntN(p.bass) >= 2 && cntN(p.bass) <= 6; },
    act: () => { snap(); fillFromDefault(dropPat(), ['bass']); save(); renderEditor(); renderArrangement(); } },
  { id: 'cow', tab: 'cow', target: '#pane', check: () => { const p = dropPat(); return cntN(p.cow) >= 3 && cntN(p.cow) <= 8; },
    act: () => { snap(); fillFromDefault(dropPat(), ['cow']); save(); renderEditor(); renderArrangement(); } },
  { id: 'engine', tab: 'eng', target: '#pane', check: () => !!tutFlags.rev },
  { id: 'sound', tab: 'sound', target: '#pane', check: () => P.k.unsettle >= .8,
    act: () => { snap(); P.k.unsettle = 1.4; if (G) applyParams(G); save(); renderEditor(); } },
  { id: 'vary', target: '#arrPanel', check: () => P.patterns.length > 1 || P.auto.length > 0 || !!P.loopRange },
  { id: 'full', tab: 'sound', target: '#pane', check: () => P.sections.some(s => ['lead', 'keys', 'vox'].some(k => s.layers[k] && patOfSec(P, s)[k].some(n => n !== null && n !== undefined))),
    act: () => { applyPreset('Neon AE86 – full track (142)'); } },
  { id: 'mix', target: '#mixer', check: () => P.mixdb.master <= 0 && !TRK.some(x => P.mute[x.id] || P.solo[x.id]) },
  { id: 'export', target: '#btnExport', check: () => !!tutFlags.exported },
  { id: 'qc', target: null, qc: true, check: () => qualityChecks().every(c => c.ok) },
];
const QC_INDEX = LESSONS.length - 1;
function tutRerender() { if (tutOpen) tutRender(false); renderBrowser(); }

function tutSave() { try { localStorage.setItem(TUT_KEY, JSON.stringify({ done: tutDone })); } catch (e) { /* ok */ } }
function tutMark(i) { const l = LESSONS[i]; if (l && !tutDone[l.id]) { tutDone[l.id] = 1; tutSave(); renderBrowser(); } }

function tutStart(i = 0) {
  tutIndex = clamp(i, 0, LESSONS.length - 1); tutOpen = true; closeMenus(); tutRender(true); renderBrowser();
}
function tutClose() {
  tutOpen = false; $('#tut').hidden = true; $('#spot').hidden = true; renderBrowser();
  try { localStorage.setItem(TUT_KEY + '.seen', '1'); } catch (e) { /* ok */ }
}
function tutGo(d) {
  tutMark(tutIndex); const n = tutIndex + d;
  if (n < 0) return; if (n >= LESSONS.length) { tutClose(); flash(t('tut.finished'), 6000); return; }
  tutIndex = n; tutRender(true); renderBrowser();
}
function tutRender(enter) {
  if (!tutOpen) return;
  const L = LESSONS[tutIndex], box = $('#tut'); if (enter && L.tab && tab !== L.tab) setTab(L.tab);
  const ok = L.check ? L.check() : false, title = t('les.' + L.id + '.title');
  let body = t('les.' + L.id + '.body', { n: LESSONS.length });
  if (L.qc) {
    const c = qualityChecks(), n = c.filter(x => x.ok).length;
    body = `<p class="qcsum">${esc(n === c.length ? t('qc.allok') : t('qc.some', { n, total: c.length }))}</p><ul class="qc">${c.map(x => `<li><span class="${x.ok ? 'ok' : 'no'}" aria-hidden="true">${x.ok ? '✓' : '!'}</span><span><span class="sr">${esc(t(x.ok ? 'qc.pass' : 'qc.fail'))}: </span>${esc(x.title)}${x.ok ? '' : `<small>${esc(x.hint)}</small>`}</span></li>`).join('')}</ul>
      <p>${esc(t('qc.note'))}</p>`;
  }
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', t('tut.title'));
  box.innerHTML = `<div class="th"><span>${esc(t('tut.lesson', { i: tutIndex + 1, n: LESSONS.length }))}</span>${ok ? `<span class="done">${esc(t('tut.done'))}</span>` : ''}<button class="x" aria-label="${esc(t('tut.close'))}" id="tutX">×</button></div>
    <div class="tb"><h3>${esc(title)}</h3>${body}</div>
    <div class="dots" aria-hidden="true">${LESSONS.map((l, i) => `<i class="${i === tutIndex ? 'on' : tutDone[l.id] ? 'vis' : ''}"></i>`).join('')}</div>
    <div class="tf"><button class="btn" id="tutPrev"${tutIndex === 0 ? ' disabled' : ''}>${esc(t('tut.prev'))}</button><span class="sp"></span>${L.act ? `<button class="btn" id="tutAct">${esc(t('les.' + L.id + '.act'))}</button>` : ''}<button class="btn primary" id="tutNext">${esc(t(tutIndex === LESSONS.length - 1 ? 'tut.finish' : 'tut.next'))}</button></div>`;
  box.hidden = false;
  $('#tutX').onclick = tutClose; $('#tutPrev').onclick = () => tutGo(-1); $('#tutNext').onclick = () => tutGo(1);
  if ($('#tutAct')) $('#tutAct').onclick = () => { L.act(); tutRender(false); flash(t('tut.ok')); };
  tutSpot(enter);
}
function tutSpot(scroll) {
  const L = LESSONS[tutIndex], sp = $('#spot'), box = $('#tut'), tg = L.target && $(L.target);
  if (!tg || !tg.getBoundingClientRect().width) { sp.hidden = true; box.style.left = 'auto'; box.style.right = '16px'; box.style.top = '64px'; box.style.bottom = 'auto'; return; }
  if (scroll) tg.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = tg.getBoundingClientRect(), pad = 4;
  sp.hidden = false; sp.style.left = r.left - pad + 'px'; sp.style.top = r.top - pad + 'px'; sp.style.width = r.width + pad * 2 + 'px'; sp.style.height = r.height + pad * 2 + 'px';
  /* panel po stronie, gdzie jest więcej miejsca i nie zasłania celu */
  const bw = box.offsetWidth || 392, bh = box.offsetHeight || 300, vw = innerWidth, vh = innerHeight;
  const narrow = vw < 1000;
  if (narrow) { box.style.left = '8px'; box.style.right = '8px'; box.style.top = r.top > vh / 2 ? '40px' : 'auto'; box.style.bottom = r.top > vh / 2 ? 'auto' : '8px'; return; }
  const freeRight = vw - r.right, freeLeft = r.left; let left;
  if (freeRight >= bw + 24) left = Math.min(vw - bw - 16, r.right + 16);
  else if (freeLeft >= bw + 24) left = Math.max(16, r.left - bw - 16);
  else left = r.left + r.width / 2 > vw / 2 ? 16 : vw - bw - 16;
  box.style.left = left + 'px'; box.style.right = 'auto';
  const overlapX = left < r.right && left + bw > r.left;
  let top = overlapX ? (r.top + r.height / 2 > vh / 2 ? 40 : vh - bh - 40) : clamp(r.top, 40, Math.max(40, vh - bh - 40));
  box.style.top = Math.max(32, top) + 'px'; box.style.bottom = 'auto';
}
function tutOnChange() {
  if (!tutOpen || tutRaf) return;
  tutRaf = requestAnimationFrame(() => {
    tutRaf = 0; const L = LESSONS[tutIndex]; if (L.check && L.check()) tutMark(tutIndex);
    const box = $('#tut'), keep = box.scrollTop; tutRender(false); box.scrollTop = keep;
  });
}
function initTutorial() {
  addEventListener('resize', () => { if (tutOpen) tutSpot(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && tutOpen && !$('#dlg').open) tutClose(); });
  document.addEventListener('pointerdown', e => { if (e.target.closest('#pad-rev')) { tutFlags.rev = true; tutOnChange(); } }, true);
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'r' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.target.matches('input,select,textarea')) { tutFlags.rev = true; tutOnChange(); } });
  $('#btnExport').addEventListener('click', () => { tutFlags.exported = true; tutOnChange(); });
  $('#arrScroll').addEventListener('scroll', () => { if (tutOpen && ['#arrPanel'].includes(LESSONS[tutIndex].target)) tutSpot(false); }, { passive: true });
  let seen = null; try { seen = localStorage.getItem(TUT_KEY + '.seen'); } catch (e) { seen = '1'; }
  if (!seen) setTimeout(() => tutStart(0), 400);
  window.__tut = { start: tutStart, close: tutClose, qualityChecks, LESSONS };
}
