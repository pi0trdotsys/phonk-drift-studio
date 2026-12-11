'use strict';
/* ============================================================ samouczek */
const TUT_KEY = 'phonkStudio.tut';
let tutIndex = 0, tutOpen = false, tutDone = {}, tutFlags = {}, tutRaf = 0;
try { tutDone = JSON.parse(localStorage.getItem(TUT_KEY) || '{}').done || {}; } catch (e) { tutDone = {}; }

const hasKind = k => P.sections.some(s => s.kind === k);
const bars = k => P.sections.filter(s => s.kind === k).reduce((a, s) => a + s.bars, 0);
const cnt = a => a.slice(0, 16).filter(v => v === 1).length;                 // bębny: 0/1
const cntN = a => a.slice(0, 16).filter(v => v !== null && v !== undefined).length; // nuty: null albo półton (0 = pryma)
const songSec = () => totalBars(P) * 4 * 60 / P.bpm;

/* kontrola jakości: lista sprawdzeń na bieżącym projekcie */
function qualityChecks() {
  const pt = P.pat, Ls = layout(P), out = [];
  const add = (ok, title, hint) => out.push({ ok, title, hint });
  add(P.bpm >= 130 && P.bpm <= 150, 'Tempo 130–150 BPM', 'Phonk drift leży w tym zakresie. Wolniej: Memphis, szybciej: bardziej euro-dance.');
  add(hasKind('intro') && hasKind('drop') && hasKind('outro'), 'Są intro, drop i outro', 'Utwór potrzebuje początku, kulminacji i zakończenia. Dodaj brakującą sekcję w oknie Aranżacja.');
  const dropPrev = Ls.filter(s => s.kind === 'drop' && s.si > 0).every(s => ['build', 'break'].includes(Ls[s.si - 1].kind));
  add(hasKind('drop') && dropPrev, 'Każdy drop poprzedza build-up lub przerwa', 'Bez narastania drop nie robi wrażenia. Wstaw przed nim sekcję Build-up.');
  add(bars('drop') >= 8, 'Dropy mają łącznie co najmniej 8 taktów', 'Za krótki drop nie zdąży „zaskoczyć". Celuj w 8 taktów na drop.');
  const dur = songSec(); add(dur >= 40 && dur <= 180, `Długość 0:40–3:00 (teraz ${Math.floor(dur / 60)}:${String(Math.round(dur % 60)).padStart(2, '0')})`, 'Za krótki utwór to szkic, za długi traci napięcie bez zmian.');
  add(pt.kick[0] === 1 && cnt(pt.kick) >= 3 && cnt(pt.kick) <= 8, 'Kick: na „raz" i 3–8 uderzeń w takcie', 'Kick na pierwszym kroku daje punkt zaczepienia, reszta ma być synkopowana, ale nie gęsta.');
  add(pt.clap[4] === 1 && pt.clap[12] === 1, 'Clap na 2 i 4 uderzeniu', 'To „werbel" gatunku: kroki 5 i 13 w pierwszym takcie.');
  add(cnt(pt.hat) >= 12, 'Hi-haty trzymają puls (≥12 w takcie)', 'Gęste hi-haty niosą groove i dają miejsce na rolki.');
  const b0 = pt.bass[0];
  add(b0 === 0, '808 zaczyna od prymy', 'Pierwsza nuta basu = tonika (F). Reszta może iść w górę lub w półton.');
  add(cntN(pt.bass) >= 2 && cntN(pt.bass) <= 6, '808 ma 2–6 nut w takcie', 'Bas to fundament, nie melodia. Mniej nut = więcej miejsca na sub.');
  add(cntN(pt.cow) >= 3 && cntN(pt.cow) <= 8, 'Cowbell: 3–8 nut w takcie', 'Krótka, powtarzalna fraza zapada w pamięć. Za dużo nut rozmywa motyw.');
  add(P.k.unsettle >= .8, 'Niepokój ≥ 0,8', 'Dudniący półton, chór z trytonem i szepty robią klimat. Podnieś knob w zakładce Brzmienie.');
  add(P.k.sc >= .4, 'Sidechain ≥ 0,4', 'Bas i klimat muszą ustępować kickowi, inaczej miks „pływa".');
  const anyMS = TRK.some(t => P.mute[t.id] || P.solo[t.id]);
  add(!anyMS, 'Żadna ścieżka nie jest wyciszona ani w solo', 'Przed eksportem odznacz M i S, bo wylądują w pliku.');
  add(P.mixdb.master <= 0, 'Master nie powyżej 0 dB', 'Zostaw zapas (headroom). Eksport i tak normalizuje do -1 dBFS.');
  const dropCar = Ls.some(s => s.kind === 'drop' && s.layers.car);
  add(!dropCar, 'W dropie nie gra warstwa „Auto"', 'Silnik wchodzi w pasmo basu. Zostaw go na intro, build-up, przerwę i outro.');
  return out;
}

const LESSONS = [
  { id: 'intro', title: 'Jak działa phonk drift', target: null,
    body: `<p>Phonk drift to <b>ciemny, hipnotyczny</b> gatunek: ciężki bas 808, powtarzalna melodia z cowbella, dużo ciszy i dźwięki aut. Tutaj złożysz go z pięciu warstw: <b>bębny, 808, cowbell, auto i klimat</b>.</p>
      <div class="why">Zasada nr 1: <b>mało nut, dużo charakteru</b>. Utwory phonku trzymają jedną krótką frazę i zmieniają tylko napięcie wokół niej.</div>
      <p>Ten samouczek ma ${'11'} krótkich lekcji. W każdej podświetlę element, którego dotyczy, i podpowiem, co zrobić. Przy większości lekcji możesz kliknąć <b>„Zrób to za mnie"</b> i zobaczyć efekt.</p>` },
  { id: 'tempo', title: 'Tempo i tonacja', target: '#tempoGrp', check: () => P.bpm >= 130 && P.bpm <= 150,
    body: `<p>Ustaw <b>tempo 130–150 BPM</b>. Standard to 140: wystarczająco szybko, by jechało, wystarczająco wolno, by bas miał miejsce.</p>
      <p>Tonacja <b>molowa</b> daje mroczny nastrój. Domyślnie F moll: F to bardzo niski, „brzuchaty" dźwięk dla 808. Dla mniejszych głośników wybierz wyższą (np. G lub A).</p>
      <div class="why">Wysokość 808 dobierz do głośników: poniżej ok. 40 Hz laptop i telefon go nie odtworzą, choć słuchawki tak.</div>`,
    act: { label: 'Ustaw 140 BPM, F moll', fn: () => { snap(); P.bpm = 140; P.transpose = 0; save(); syncTransport(); renderEditor(); } } },
  { id: 'struct', title: 'Struktura utworu', target: '#arrPanel', check: () => hasKind('intro') && hasKind('build') && hasKind('drop') && hasKind('outro'),
    body: `<p>Dobry kawałek ma <b>łuk napięcia</b>. Wzorzec, który działa:</p>
      <ul><li><b>Intro</b> (4 takty): cisza, bieg jałowy, szepty</li><li><b>Build-up</b> (4): auto przyspiesza, rośnie napięcie</li><li><b>Drop</b> (8): pełna energia, wchodzi bas i bębny</li><li><b>Przerwa</b> (4): oddech, pisk opon</li><li><b>Build-up 2 → Drop 2</b>: powtórka mocniejsza</li><li><b>Outro</b>: auto odjeżdża</li></ul>
      <div class="why">Drop działa tylko wtedy, gdy <b>przed nim jest ciszej</b>. Napięcie to kontrast, nie głośność.</div>
      <p>Klik w klip włącza lub wyłącza warstwę w sekcji. Przeciągnij prawy brzeg sekcji, aby zmienić długość. Dwuklik zaczyna odtwarzanie.</p>`,
    act: { label: 'Wczytaj sprawdzoną strukturę', fn: () => { snap(); P.sections = defaultSections(); sel = 0; save(); refreshAll(); } } },
  { id: 'drums', title: 'Perkusja', tab: 'seq', target: '#pane', check: () => P.pat.kick[0] === 1 && P.pat.clap[4] === 1 && P.pat.clap[12] === 1 && cnt(P.pat.hat) >= 12,
    body: `<p>Kroki to szesnastki: <b>4 kroki = 1 uderzenie</b>. Zasady:</p>
      <ul><li><b>Clap</b> na 2 i 4 uderzeniu (kroki 5 i 13)</li><li><b>Kick</b> na „raz" oraz synkopowane uderzenia między clapami</li><li><b>Hi-haty</b> na każdym kroku, to nadaje puls</li><li><b>Open hat</b> raz na koniec taktu, jako „oddech"</li></ul>
      <div class="why">Nie kładź kicka tam, gdzie gra bas 808, jeśli chcesz uniknąć błota. Kick bywa krótki, 808 długi, a sidechain robi miejsce.</div>`,
    act: { label: 'Wstaw wzór perkusji', fn: () => { snap(); const d = defaultPattern(); ['kick', 'clap', 'hat', 'ohat'].forEach(k => { P.pat[k] = d[k]; }); save(); renderEditor(); } } },
  { id: 'bass', title: 'Bas 808', tab: 'bass', target: '#pane', check: () => P.pat.bass[0] === 0 && cntN(P.pat.bass) >= 2 && cntN(P.pat.bass) <= 6,
    body: `<p>Bas to <b>fundament utworu</b>. Zasady:</p>
      <ul><li>Zacznij od <b>prymy</b> (dolna nuta, F)</li><li>Gra <b>2–6 nut na takt</b>. Nuta trwa aż do następnej</li><li>Półton nad prymą (F → F#) <b>robi niepokój</b></li><li>Ostatnia nuta taktu może skoczyć w górę, to zapowiedź powtórki</li></ul>
      <div class="why">Jeśli bas jest za gęsty, brzmi jak „bzyczenie". Pozwól mu wybrzmieć.</div>
      <p>Klik w pustą kratkę dodaje nutę, klik w początek nuty usuwa ją.</p>`,
    act: { label: 'Wstaw bas startowy', fn: () => { snap(); P.pat.bass = defaultPattern().bass; save(); renderEditor(); } } },
  { id: 'cow', title: 'Melodia cowbella', tab: 'cow', target: '#pane', check: () => cntN(P.pat.cow) >= 3 && cntN(P.pat.cow) <= 8,
    body: `<p>Cowbell to <b>hak</b>, który zostaje w głowie. Zasady:</p>
      <ul><li><b>3–8 nut na takt</b>, krótka powtarzalna fraza</li><li>Trzymaj się nut skali: prymy, półtonu, kwarty</li><li>Rytm <b>3-3-2</b> (kroki 1, 4, 7) brzmi jak „odjazd"</li><li>Pogłos i delay (w zakładce Brzmienie) dodają głębi</li></ul>
      <div class="why">Pozwól cowbellowi grać <b>tę samą frazę przez cały drop</b>. Zmiany robi się przez dodawanie i odejmowanie warstw, nie przez zmianę nut.</div>`,
    act: { label: 'Wstaw melodię startową', fn: () => { snap(); P.pat.cow = defaultPattern().cow; save(); renderEditor(); } } },
  { id: 'engine', title: 'Silnik i auto', tab: 'eng', target: '#pane', check: () => !!tutFlags.rev,
    body: `<p>Dźwięki auta to <b>przyprawa, nie danie główne</b>. Wchodzą tam, gdzie bębny milczą:</p>
      <ul><li><b>Intro</b>: bieg jałowy i dwa „gazy"</li><li><b>Build-up</b>: przyspieszanie z przerzutkami</li><li><b>Przerwa</b>: pisk opon</li><li><b>Outro</b>: odjazd z efektem Dopplera</li></ul>
      <div class="why">W dropie wyłącz warstwę „Auto". Silnik zajmuje to samo pasmo co bas i robi chaos.</div>
      <p><b>Wypróbuj teraz:</b> przytrzymaj pad <b>REV</b> (lub klawisz <kbd>R</kbd>), a potem puść: usłyszysz blow-off turbo i strzały z wydechu.</p>` },
  { id: 'sound', title: 'Niepokój i brzmienie', tab: 'sound', target: '#pane', check: () => P.k.unsettle >= .8,
    body: `<p>Niepokój tworzą trzy rzeczy:</p>
      <ul><li><b>Półton</b>: dron z dwóch dźwięków o sekundę mniejszej, dudni i drażni</li><li><b>Tryton</b>: chór F + Gb + B, interwał uznawany kiedyś za „diabelski"</li><li><b>Szepty</b> w pogłosie, na krawędzi słyszalności</li></ul>
      <p>Knob <b>Niepokój</b> wzmacnia wszystkie trzy naraz. Dla <b>basu</b> przesuwaj Przester (słyszalność na małych głośnikach) i Zanik (długość nuty).</p>
      <div class="why">Przeciągnij knob w górę lub w dół, Shift = precyzyjnie, dwuklik = wartość domyślna.</div>`,
    act: { label: 'Podkręć niepokój', fn: () => { snap(); P.k.unsettle = 1.4; if (G) applyParams(G); save(); renderEditor(); } } },
  { id: 'mix', title: 'Miks', target: '#mixer', check: () => P.mixdb.master <= 0 && !TRK.some(t => P.mute[t.id] || P.solo[t.id]),
    body: `<p>Miks to <b>kolejność ważności</b>. Zacznij od kicka i basu, potem dodawaj resztę:</p>
      <ul><li><b>Bas</b> i <b>kick</b> są najgłośniejsze, ale nie czerwone</li><li><b>Cowbell</b> siedzi nad nimi, ale nie ostro</li><li><b>Klimat</b> ledwo słyszalny, tak by zniknął po wyciszeniu</li><li>Mierniki powinny dochodzić do <b>żółtego</b>, rzadko do czerwonego</li></ul>
      <div class="why">Zostaw zapas: <b>master na 0 dB lub niżej</b>. Eksport sam doprowadzi głośność do -1 dBFS.</div>
      <p>Użyj <b>S</b> (solo), aby usłyszeć jedną warstwę, i <b>M</b> (mute), aby sprawdzić, czego brakuje. Przed eksportem odznacz oba.</p>` },
  { id: 'export', title: 'Eksport', target: '#btnExport', check: () => !!tutFlags.exported,
    body: `<p>Klik <b>Eksport WAV</b> renderuje cały utwór (kilkanaście sekund) i pobiera plik bez utraty jakości. Do dalszej obróbki weź WAV, do publikacji skonwertuj na MP3.</p>
      <div class="why"><b>Prawa autorskie:</b> wszystkie dźwięki powstają tu syntezą, więc nie ma w nich cudzych sampli. Dla własnych nagrań aut użyj tylko takich, do których masz prawa.</div>
      <p>Zapisz też projekt (<b>Plik → Zapisz projekt</b>), jeśli chcesz wrócić do pracy później.</p>` },
  { id: 'qc', title: 'Kontrola jakości', target: null, qc: true, check: () => qualityChecks().every(c => c.ok),
    body: '' },
];
const QC_INDEX = LESSONS.length - 1;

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
  if (n < 0) return; if (n >= LESSONS.length) { tutClose(); flash('Samouczek ukończony. Powodzenia!', 6000); return; }
  tutIndex = n; tutRender(true); renderBrowser();
}
function tutRender(enter) {
  if (!tutOpen) return;
  const L = LESSONS[tutIndex], box = $('#tut'); if (enter && L.tab && tab !== L.tab) setTab(L.tab);
  const ok = L.check ? L.check() : false;
  let body = L.body;
  if (L.qc) {
    const c = qualityChecks(), n = c.filter(x => x.ok).length;
    body = `<p class="qcsum">${n === c.length ? 'Wszystko gra. Utwór spełnia zasady gatunku.' : `Spełnione ${n} z ${c.length} zasad.`}</p><ul class="qc">${c.map(x => `<li><span class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '!'}</span><span>${x.title}${x.ok ? '' : `<small>${x.hint}</small>`}</span></li>`).join('')}</ul>
      <p>To nie są reguły sztywne. Phonk lubi łamać zasady, ale warto to robić świadomie.</p>`;
  }
  box.innerHTML = `<div class="th"><span>Lekcja ${tutIndex + 1} z ${LESSONS.length}</span>${ok ? '<span class="done">✓ zrobione</span>' : ''}<button class="x" aria-label="Zamknij samouczek" id="tutX">×</button></div>
    <div class="tb"><h3>${L.title}</h3>${body}</div>
    <div class="dots">${LESSONS.map((l, i) => `<i class="${i === tutIndex ? 'on' : tutDone[l.id] ? 'vis' : ''}"></i>`).join('')}</div>
    <div class="tf"><button class="btn" id="tutPrev"${tutIndex === 0 ? ' disabled' : ''}>Wstecz</button><span class="sp"></span>${L.act ? `<button class="btn" id="tutAct">${L.act.label}</button>` : ''}<button class="btn primary" id="tutNext">${tutIndex === LESSONS.length - 1 ? 'Zakończ' : 'Dalej'}</button></div>`;
  box.hidden = false;
  $('#tutX').onclick = tutClose; $('#tutPrev').onclick = () => tutGo(-1); $('#tutNext').onclick = () => tutGo(1);
  if ($('#tutAct')) $('#tutAct').onclick = () => { L.act.fn(); tutRender(false); flash('Gotowe.'); };
  tutSpot(enter);
}
function tutSpot(scroll) {
  const L = LESSONS[tutIndex], sp = $('#spot'), box = $('#tut'), t = L.target && $(L.target);
  if (!t || !t.getBoundingClientRect().width) { sp.hidden = true; box.style.left = 'auto'; box.style.right = '16px'; box.style.top = '64px'; box.style.bottom = 'auto'; return; }
  if (scroll) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = t.getBoundingClientRect(), pad = 4;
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
