'use strict';
/* ====================================================================== biblioteka brzmień
   Wszystko jest syntezowane w locie (Web Audio), bez próbek. Tabele poniżej opisują warianty,
   a funkcje V.* grają pojedyncze uderzenia. Wybór wariantu trzyma projekt (P.kit, P.cowType, ...). */

const KICKS = {
  classic: { f0: 165, f1: 44, tau: .028, dec: .12, click: .25, drive: 0, lp: 0 },
  punch: { f0: 235, f1: 54, tau: .017, dec: .085, click: .5, drive: 0, lp: 0 },
  deep: { f0: 120, f1: 38, tau: .05, dec: .24, click: .1, drive: 0, lp: 0 },
  hard: { f0: 190, f1: 50, tau: .02, dec: .11, click: .32, drive: 5, lp: 0 },
  soft: { f0: 140, f1: 48, tau: .035, dec: .16, click: .06, drive: 0, lp: 900 },
};
const SNARES = {
  tight: { f: 185, n: 1800, nl: 8000, dec: .09, tone: .55, flam: 0 },
  snap: { f: 230, n: 3200, nl: 12000, dec: .07, tone: .4, flam: 0 },
  dark: { f: 150, n: 900, nl: 4200, dec: .15, tone: .7, flam: 0 },
  trap: { f: 205, n: 2300, nl: 10000, dec: .11, tone: .45, flam: .012 },
};
const CLAPS = {
  classic: { hp: 900, lp: 4200, tail: .07, bursts: 3, gap: .010, wide: 0 },
  tight: { hp: 1400, lp: 5000, tail: .035, bursts: 2, gap: .008, wide: 0 },
  wide: { hp: 700, lp: 3800, tail: .1, bursts: 3, gap: .012, wide: .7 },
  trap: { hp: 1600, lp: 6500, tail: .05, bursts: 5, gap: .006, wide: .2 },
};
const HATS = {
  crisp: { hp: 7500, kind: 'noise', closed: .016, open: .11, gain: 1 },
  dark: { hp: 4200, kind: 'noise', closed: .02, open: .14, gain: 1.05, lp: 9500 },
  metal: { hp: 6800, kind: 'metal', closed: .02, open: .16, gain: 3.4 },
  air: { hp: 10000, kind: 'noise', closed: .03, open: .22, gain: 1.35 },
};
const PERCS = {
  tom: { f: 125, f1: 78, dec: .2, kind: 'tom' },
  conga: { f: 310, f1: 255, dec: .13, kind: 'conga' },
  bongo: { f: 430, f1: 360, dec: .09, kind: 'conga' },
  block: { f: 880, f1: 880, dec: .045, kind: 'block' },
};
const COW_TYPES = {
  classic: { m: 1, ratio: 1.4815, hp: 500, lp: 3800, dec: .085, kind: 'sq' },
  dark: { m: .8, ratio: 1.4815, hp: 300, lp: 2300, dec: .11, kind: 'sq' },
  bright: { m: 1.25, ratio: 1.505, hp: 950, lp: 7000, dec: .06, kind: 'sq' },
  bell: { m: 1, ratio: 3.5, hp: 400, lp: 9000, dec: .42, kind: 'fm' },
  wood: { m: 1.4, ratio: 2.76, hp: 600, lp: 5000, dec: .035, kind: 'wood' },
  ring: { m: 1.1, ratio: 1.4815, hp: 450, lp: 4500, dec: .24, kind: 'ring' },
};
const LEAD_TYPES = { saw: {}, square: {}, pluck: {}, bell: {}, sine: {}, scream: {} };
const KEYS_TYPES = { pad: {}, epiano: {}, organ: {}, strings: {}, stab: {} };
const VOX_TYPES = { aah: { v: 'a' }, ooh: { v: 'u' }, eeh: { v: 'i' }, chop: { v: 'a' } };
const CHORD_MODES = { single: [0], power: null, triad: [0, 2, 4], seventh: [0, 2, 4, 6], sus: [0, 3, 4] };
const KIT_KEYS = ['kick', 'snare', 'clap', 'hat', 'perc'];
const KIT_TABLES = { kick: KICKS, snare: SNARES, clap: CLAPS, hat: HATS, perc: PERCS };
const FX_IN = ['none', 'impact', 'crash', 'down', 'boom'];
const FX_OUT = ['none', 'riser', 'reverse', 'roll'];
const CAR_SCENES = ['auto', 'idle', 'start', 'cruise', 'pull', 'drift', 'passby', 'limiter', 'launch', 'downshift', 'donut'];
const FORMANTS = { a: [800, 1150, 2900], o: [450, 800, 2830], e: [530, 1840, 2480], i: [270, 2140, 2950], u: [325, 700, 2530] };

/* akord zbudowany ze stopni skali (od nuty, którą wskazuje wzór) */
function chordTones(P, semi, mode) {
  if (mode === 'power') return [semi, semi + 7, semi + 12];
  const deg = CHORD_MODES[mode] || CHORD_MODES.triad, sc = SCALES[P.scale] || SCALES.phrygian, mod = n => ((n % 12) + 12) % 12, p0 = mod(semi);
  let idx = sc.indexOf(p0); if (idx < 0) { idx = 0; for (let i = 1; i < sc.length; i++) if (Math.abs(sc[i] - p0) < Math.abs(sc[idx] - p0)) idx = i; }
  return deg.map(d => { const j = idx + d, oct = Math.floor(j / sc.length), k = ((j % sc.length) + sc.length) % sc.length; return semi - p0 + oct * 12 + sc[k]; });
}

const panned = (c, v) => { const p = c.createStereoPanner(); p.pan.value = v; return p; };
const cur = (p, kit, key) => (kit[(p.kit || {})[key]] || kit[Object.keys(kit)[0]]);

/* ------------------------------------------------------------------ perkusja */
V.kick = (G, t, v = 1) => {
  const c = G.ctx, K = cur(G.P, KICKS, 'kick'), o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(K.f0, t); o.frequency.setTargetAtTime(K.f1, t, K.tau);
  g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .02, K.dec);
  let out = g;
  if (K.drive) { const sh = shaper(c, K.drive, .8); g.connect(sh.in); out = sh.out; }
  if (K.lp) { const l = filt(c, 'lowpass', K.lp); out.connect(l); out = l; }
  o.connect(g); out.connect(G.kickIn); o.start(t); o.stop(t + .7);
  const n = noiseSrc(G, t, .03), ng = gain(c, 0); ng.gain.setValueAtTime(K.click * v, t); ng.gain.setTargetAtTime(0, t, .002);
  n.connect(ng); ng.connect(G.kickIn);
  duck(G, t);
};
V.snare = (G, t, v = 1, pan = 0, dst) => {
  const c = G.ctx, S = cur(G.P, SNARES, 'snare'), pn = panned(c, pan), hits = S.flam ? [0, S.flam] : [0];
  pn.connect(dst || G.drums);
  hits.forEach((o, i) => {
    const tt = t + o, a = (i ? .7 : 1) * v;
    const osc = c.createOscillator(), og = gain(c, 0); osc.type = 'triangle'; osc.frequency.setValueAtTime(S.f * 1.6, tt); osc.frequency.setTargetAtTime(S.f, tt, .012);
    og.gain.setValueAtTime(.5 * S.tone * a, tt); og.gain.setTargetAtTime(0, tt, S.dec * .55); osc.connect(og); og.connect(pn); osc.start(tt); osc.stop(tt + .4);
    const n = noiseSrc(G, tt, S.dec * 5 + .1), hp = filt(c, 'highpass', S.n), lp = filt(c, 'lowpass', S.nl), e = gain(c, 0);
    e.gain.setValueAtTime(.62 * (1 - S.tone * .45) * a, tt); e.gain.setTargetAtTime(0, tt + .002, S.dec); n.connect(hp); hp.connect(lp); lp.connect(e); e.connect(pn);
  });
};
V.clap = (G, t, v = .75, pan = .1, dst) => {
  const c = G.ctx, C = cur(G.P, CLAPS, 'clap'), sides = C.wide ? [-C.wide, C.wide] : [pan], out = dst || G.drums;
  sides.forEach((pv, si) => {
    const n = noiseSrc(G, t, .5), hp = filt(c, 'highpass', C.hp), lp = filt(c, 'lowpass', C.lp), e = gain(c, 0), pn = panned(c, pv), off = si ? .006 : 0;
    e.gain.setValueAtTime(0, t);
    for (let b = 0; b < C.bursts; b++) { const o = off + b * C.gap; e.gain.setValueAtTime(1.3 * v / (C.wide ? 1.5 : 1), t + o); e.gain.setTargetAtTime(0, t + o + .001, .004); }
    const tl = off + C.bursts * C.gap + .002; e.gain.setValueAtTime(.9 * v / (C.wide ? 1.5 : 1), t + tl); e.gain.setTargetAtTime(0, t + tl, C.tail);
    n.connect(hp); hp.connect(lp); lp.connect(e); e.connect(pn); pn.connect(out);
  });
};
V.hat = (G, t, vel = 1, open = false, pan = 0) => {
  const c = G.ctx, H = cur(G.P, HATS, 'hat'), pn = panned(c, pan), e = gain(c, 0), hp = filt(c, 'highpass', H.hp);
  e.gain.setValueAtTime(.36 * vel * H.gain, t); e.gain.setTargetAtTime(0, t, open ? H.open : H.closed);
  const dur = open ? .5 : .12;
  if (H.kind === 'metal') {
    const sum = gain(c, .22); [2, 3, 4.16, 5.43, 6.79, 8.21].forEach(r => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 40 * r * 2.4; o.connect(sum); o.start(t); o.stop(t + dur); });
    sum.connect(hp);
  } else { const n = noiseSrc(G, t, dur); n.connect(hp); }
  let out = hp; if (H.lp) { const l = filt(c, 'lowpass', H.lp); hp.connect(l); out = l; }
  out.connect(e); e.connect(pn); pn.connect(G.drums);
};
V.crash = (G, t, dst) => {
  const c = G.ctx, n = noiseSrc(G, t, 2.4), f = filt(c, 'highpass', 3500), e = gain(c, 0);
  e.gain.setValueAtTime(.3, t); e.gain.setTargetAtTime(0, t, .7); n.connect(f); f.connect(e); e.connect(dst || G.drums);
};
V.rim = (G, t, v = 1, pan = .2) => {
  const c = G.ctx, pn = panned(c, pan), e = gain(c, 0), o1 = c.createOscillator(), o2 = c.createOscillator(), bp = filt(c, 'bandpass', 5200, 1.2), ng = gain(c, 0), n = noiseSrc(G, t, .05);
  o1.frequency.value = 1750; o2.frequency.value = 480; o1.type = 'triangle'; e.gain.setValueAtTime(.45 * v, t); e.gain.setTargetAtTime(0, t, .012);
  o1.connect(e); o2.connect(e); e.connect(pn); ng.gain.setValueAtTime(.5 * v, t); ng.gain.setTargetAtTime(0, t, .006); n.connect(bp); bp.connect(ng); ng.connect(pn); pn.connect(G.drums);
  o1.start(t); o2.start(t); o1.stop(t + .15); o2.stop(t + .15);
};
V.shaker = (G, t, v = 1, pan = -.25, accent = false) => {
  const c = G.ctx, n = noiseSrc(G, t, .2), bp = filt(c, 'bandpass', 8200, .9), e = gain(c, 0), pn = panned(c, pan), a = (accent ? 1 : .65) * v;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.42 * a, t + .012); e.gain.setTargetAtTime(0, t + .012, accent ? .05 : .035);
  n.connect(bp); bp.connect(e); e.connect(pn); pn.connect(G.drums);
};
V.perc = (G, t, v = 1, alt = false, pan = .3) => {
  const c = G.ctx, P = cur(G.P, PERCS, 'perc'), pn = panned(c, pan), e = gain(c, 0), o = c.createOscillator(), k = alt ? .84 : 1;
  pn.connect(G.drums);
  if (P.kind === 'block') {
    o.type = 'square'; o.frequency.value = P.f * k; const bp = filt(c, 'bandpass', P.f * k * 1.05, 6); o.connect(bp); bp.connect(e);
    e.gain.setValueAtTime(1.1 * v, t); e.gain.setTargetAtTime(0, t, P.dec * .5);
  } else {
    o.type = 'sine'; o.frequency.setValueAtTime(P.f * 1.35 * k, t); o.frequency.setTargetAtTime(P.f1 * k, t, P.kind === 'tom' ? .03 : .012); o.connect(e);
    e.gain.setValueAtTime(.9 * v, t); e.gain.setTargetAtTime(0, t + .004, P.dec * (P.kind === 'tom' ? .6 : .45));
    const n = noiseSrc(G, t, .04), bp = filt(c, 'bandpass', P.f * 4 * k, 1.2), ng = gain(c, 0); ng.gain.setValueAtTime(.28 * v, t); ng.gain.setTargetAtTime(0, t, .005); n.connect(bp); bp.connect(ng); ng.connect(pn);
  }
  e.connect(pn); o.start(t); o.stop(t + P.dec * 4 + .1);
};

/* ----------------------------------------------------------------------- 808 */
V.bass = (G, t, semi, dur, vel = 1) => {
  const c = G.ctx, p = G.P, bt = BASS_TYPES[p.bassType] || BASS_TYPES.classic, f = hz(p, semi), pf = G.prevBass, gl = p.k.bassGlide;
  let f0 = f; if (pf && Math.abs(t - pf.end) < .02 && gl > .02) f0 = f + (pf.f - f) * gl;
  const e = gain(c, 0), r = gain(c, 1), oscs = [];
  const mk = (type, mult, det) => {
    const o = c.createOscillator(); o.type = type; if (det) o.detune.value = det;
    if ((bt.slide || bt.punch) && !(pf && f0 !== f)) { o.frequency.setValueAtTime(f * mult * (bt.slide || 2.4), t); o.frequency.exponentialRampToValueAtTime(f * mult, t + (bt.slideT || .05)); }
    else { o.frequency.setValueAtTime(f0 * mult, t); if (f0 !== f) o.frequency.setTargetAtTime(f * mult, t, .045); }
    oscs.push(o); return o;
  };
  if (bt.saw) {                                   // growl: dwie rozstrojone piły + sub; reese: trzy piły z wolnym ruchem filtra
    const reese = bt.saw === 2, lp = filt(c, 'lowpass', reese ? 640 : 520, reese ? 1.6 : .8), sg = gain(c, reese ? .42 : .5), sub = mk('sine', 1, 0);
    const dets = reese ? [-15, 0, 15] : [9, -9]; dets.forEach(d => mk('sawtooth', 1, d).connect(sg));
    if (reese) { const lf = c.createOscillator(), lg = gain(c, 320); lf.frequency.value = 1.3; lf.connect(lg); lg.connect(lp.frequency); lf.start(t); lf.stop(t + dur + .02); }
    sg.connect(lp); lp.connect(e); sub.connect(e);
  } else if (bt.fm) {                             // fm: sinus z metalicznym „klankiem" na początku
    const o = mk('sine', 1, 0), mod = c.createOscillator(), mg = gain(c, 0); mod.frequency.value = f * 2.01; mg.gain.setValueAtTime(f * 5 * vel, t); mg.gain.setTargetAtTime(0, t, .05);
    mod.connect(mg); mg.connect(o.frequency); mod.start(t); mod.stop(t + dur + .02); o.connect(e);
  } else mk('sine', 1, 0).connect(e);
  if (bt.punch) { const n = noiseSrc(G, t, .03), ng = gain(c, 0); ng.gain.setValueAtTime(.35 * bt.punch * vel, t); ng.gain.setTargetAtTime(0, t, .003); n.connect(ng); ng.connect(G.bassIn); }
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel, t + .004); e.gain.setTargetAtTime(0, t + .004, Math.max(.05, dur * p.k.bassDecay * bt.decay));
  r.gain.setValueAtTime(1, t + dur - .02); r.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(r); r.connect(G.bassIn); oscs.forEach(o => { o.start(t); o.stop(t + dur + .01); });
  G.prevBass = { f, end: t + dur };
};

/* ------------------------------------------------------------------ cowbell */
V.cow = (G, t, semi, v = .9) => {
  const c = G.ctx, C = COW_TYPES[G.P.cowType] || COW_TYPES.classic, f = hz(G.P, semi) * C.m, hp = filt(c, 'highpass', C.hp), lp = filt(c, 'lowpass', C.lp), e = gain(c, 0), end = C.dec * 5 + .1;
  if (C.kind === 'fm') {                          // dzwonek FM: szklany, długo wybrzmiewa
    const o = c.createOscillator(), m = c.createOscillator(), mg = gain(c, 0), a = gain(c, .7); o.frequency.value = f; m.frequency.value = f * C.ratio;
    mg.gain.setValueAtTime(f * 2.4, t); mg.gain.setTargetAtTime(0, t, .25); m.connect(mg); mg.connect(o.frequency); o.connect(a); a.connect(hp);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .002); e.gain.setTargetAtTime(0, t + .002, C.dec);
    o.start(t); m.start(t); o.stop(t + end); m.stop(t + end);
  } else if (C.kind === 'wood') {                 // drewniany blok: krótki, suchy
    const o1 = c.createOscillator(), o2 = c.createOscillator(), m = gain(c, .6), n = noiseSrc(G, t, .03), ng = gain(c, 0); o1.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f * C.ratio;
    o1.connect(m); o2.connect(m); m.connect(hp); ng.gain.setValueAtTime(.35 * v, t); ng.gain.setTargetAtTime(0, t, .004); n.connect(ng); ng.connect(hp);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1.2 * v, t + .001); e.gain.setTargetAtTime(0, t + .001, C.dec * .5);
    o1.start(t); o2.start(t); o1.stop(t + end); o2.stop(t + end);
  } else {                                        // klasyczny i pochodne: dwie prostokątne w odstępie ok. kwinty zmniejszonej
    const o1 = c.createOscillator(), o2 = c.createOscillator(), m = gain(c, .5); o1.type = o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * C.ratio;
    o1.connect(m); o2.connect(m); m.connect(hp);
    if (C.kind === 'ring') { const rg = filt(c, 'bandpass', f * 2, 9), rgG = gain(c, 6); hp.connect(rg); rg.connect(rgG); rgG.connect(lp); } else hp.connect(lp);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .002); e.gain.setTargetAtTime(0, t + .002, C.dec);
    o1.start(t); o2.start(t); o1.stop(t + end); o2.stop(t + end);
    if (C.kind === 'ring') { lp.connect(e); e.connect(G.cowIn); return; }
  }
  if (C.kind === 'fm' || C.kind === 'wood') hp.connect(lp);
  lp.connect(e); e.connect(G.cowIn);
};

/* --------------------------------------------------------- lead, klawisze, wokal */
const envADSR = (g, t, a, peak, sus, dec, dur, rel) => {
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(peak * sus, t + a, Math.max(.01, dec));
  g.gain.setValueAtTime(peak * sus, t + Math.max(a, dur)); g.gain.setTargetAtTime(0, t + Math.max(a, dur), rel);
};
V.lead = (G, t, semi, dur, vel = 1) => {
  const c = G.ctx, p = G.P, f = hz(p, semi), ty = p.leadType, out = G.leadIn, e = gain(c, 0), len = dur * (p.k.leadGate || .9), oscs = [];
  const osc = (type, mult, det) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f * mult; if (det) o.detune.value = det; oscs.push(o); return o; };
  let tail = .1;
  if (ty === 'bell') {
    const o = osc('sine', 1), m = c.createOscillator(), mg = gain(c, 0); m.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 3, t); mg.gain.setTargetAtTime(0, t, .22); m.connect(mg); mg.connect(o.frequency); oscs.push(m);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.55 * vel, t + .003); e.gain.setTargetAtTime(0, t + .003, .38); o.connect(e); tail = 1.6;
  } else if (ty === 'pluck') {
    const lp = filt(c, 'lowpass', 400, 1.4), a = osc('sawtooth', 1, 6), b = osc('square', 1, -6), mix = gain(c, .35); a.connect(mix); b.connect(mix); mix.connect(lp);
    lp.frequency.setValueAtTime(5200, t); lp.frequency.setTargetAtTime(380, t, .07); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.9 * vel, t + .002); e.gain.setTargetAtTime(0, t + .002, .17); lp.connect(e); tail = .9;
  } else if (ty === 'sine') {
    const o = osc('sine', 1), o2 = osc('triangle', 2), g2 = gain(c, .12), lf = c.createOscillator(), lg = gain(c, 5); lf.frequency.value = 5.2; lf.connect(lg); lg.connect(o.detune); oscs.push(lf);
    o2.connect(g2); g2.connect(e); o.connect(e); envADSR(e, t, .025, .8 * vel, .85, .1, len, .14); tail = .6;
  } else if (ty === 'square') {
    const o = osc('square', 1), s = osc('square', .5), sg = gain(c, .4), lp = filt(c, 'lowpass', 2800, .6), lf = c.createOscillator(), lg = gain(c, 0); lf.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + .25); lf.connect(lg); lg.connect(o.detune); oscs.push(lf);
    o.connect(lp); s.connect(sg); sg.connect(lp); lp.connect(e); envADSR(e, t, .006, .42 * vel, .75, .08, len, .09); tail = .5;
  } else if (ty === 'scream') {
    const a = osc('sawtooth', 1, 12), b = osc('sawtooth', 1, -12), c2 = osc('sawtooth', 2, 0), mix = gain(c, .22), sh = shaper(c, 7, .5), bp = filt(c, 'peaking', 2300, 1.2); bp.gain.value = 7;
    const lp = filt(c, 'lowpass', 4200, .7); a.connect(mix); b.connect(mix); c2.connect(mix); mix.connect(sh.in); sh.out.connect(bp); bp.connect(lp); lp.connect(e); envADSR(e, t, .004, .5 * vel, .8, .09, len, .1); tail = .5;
  } else {                                        // saw: trzy rozstrojone piły, filtr domykający się po ataku
    const a = osc('sawtooth', 1, 9), b = osc('sawtooth', 1, -9), c2 = osc('sawtooth', 1, 0), mix = gain(c, .3), lp = filt(c, 'lowpass', 1200, .9);
    a.connect(mix); b.connect(mix); c2.connect(mix); mix.connect(lp); lp.frequency.setValueAtTime(3600, t); lp.frequency.setTargetAtTime(1500, t, .12);
    lp.connect(e); envADSR(e, t, .005, .55 * vel, .7, .1, len, .1); tail = .5;
  }
  e.connect(out); const end = t + Math.max(len, .05) + tail; oscs.forEach(o => { o.start(t); o.stop(end); });
};
V.keys = (G, t, semi, dur, vel = 1) => {
  const c = G.ctx, p = G.P, ty = p.keysType, tones = chordTones(p, semi, p.chord), len = dur * (p.k.keysGate || .95), n = tones.length, sc = 1 / Math.sqrt(n), oscs = [], out = G.keysIn;
  tones.forEach((st, i) => {
    const f = hz(p, st), e = gain(c, 0), vg = sc * vel; let rel = .2;
    const osc = (type, mult, det) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f * mult; if (det) o.detune.value = det; oscs.push(o); return o; };
    if (ty === 'epiano') {
      const o = osc('sine', 1), m = c.createOscillator(), mg = gain(c, 0), tine = osc('sine', 14.2), tg = gain(c, 0); m.frequency.value = f; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.setTargetAtTime(f * .25, t, .35); m.connect(mg); mg.connect(o.frequency); oscs.push(m);
      tg.gain.setValueAtTime(.05 * vg, t); tg.gain.setTargetAtTime(0, t, .02); tine.connect(tg); tg.connect(out); o.connect(e);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5 * vg, t + .004); e.gain.setTargetAtTime(.0, t + .004, Math.max(.25, len * .5)); rel = .3;
      e.gain.setTargetAtTime(0, t + len, .25);
    } else if (ty === 'organ') {
      const lf = c.createOscillator(), lg = gain(c, .12), tr = gain(c, 1); lf.frequency.value = 6.4; lf.connect(lg); lg.connect(tr.gain); oscs.push(lf);
      [[1, .5], [2, .35], [3, .2], [4, .12]].forEach(([m, w]) => { const o = osc('sine', m, 0), og = gain(c, w); o.connect(og); og.connect(tr); }); tr.connect(e); envADSR(e, t, .01, .42 * vg, 1, .05, len, .06); rel = .08;
    } else if (ty === 'strings') {
      const lp = filt(c, 'lowpass', 2300, .5), mix = gain(c, .3); [-12, 0, 12].forEach(d => osc('sawtooth', 1, d).connect(mix)); mix.connect(lp); lp.connect(e); envADSR(e, t, .22, .6 * vg, .9, .2, len, .35); rel = .5;
    } else if (ty === 'stab') {
      const lp = filt(c, 'lowpass', 400, 1), mix = gain(c, .3); osc('sawtooth', 1, 7).connect(mix); osc('sawtooth', 1, -7).connect(mix); mix.connect(lp);
      lp.frequency.setValueAtTime(4200, t); lp.frequency.setTargetAtTime(500, t, .1); lp.connect(e); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.8 * vg, t + .003); e.gain.setTargetAtTime(0, t + .003, Math.min(.22, len * .4)); rel = .3;
    } else {                                      // pad: ciepłe, rozstrojone piły z wolnym atakiem
      const lp = filt(c, 'lowpass', 1500, .6), mix = gain(c, .3); [-8, 8].forEach(d => osc('sawtooth', 1, d).connect(mix)); osc('triangle', .5, 0).connect(mix); mix.connect(lp); lp.connect(e);
      envADSR(e, t, .14, .62 * vg, .9, .2, len, .4); rel = .55;
    }
    e.connect(out); oscs.forEach(o => { try { o.start(t); o.stop(t + Math.max(len, .05) + rel * 5 + .2); } catch (err) { /* już uruchomiony */ } });
    oscs.length = 0;
  });
};
V.vox = (G, t, semi, dur, vel = 1) => {
  const c = G.ctx, p = G.P, ty = VOX_TYPES[p.voxType] || VOX_TYPES.aah, chop = p.voxType === 'chop', f = hz(p, semi), len = chop ? Math.min(dur, .16) : dur * (p.k.voxGate || .9), fm = FORMANTS[ty.v], out = G.voxIn;
  const src = c.createOscillator(), g2 = c.createOscillator(), mix = gain(c, .4), lf = c.createOscillator(), lg = gain(c, 0), e = gain(c, 0), sum = gain(c);
  src.type = 'sawtooth'; g2.type = 'sawtooth'; g2.detune.value = 7; src.frequency.value = f; g2.frequency.value = f;
  if (chop) { src.frequency.setValueAtTime(f * .94, t); src.frequency.setTargetAtTime(f, t, .03); g2.frequency.setValueAtTime(f * .94, t); g2.frequency.setTargetAtTime(f, t, .03); }
  lf.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(chop ? 0 : 10, t + .35); lf.connect(lg); lg.connect(src.detune); lg.connect(g2.detune);
  src.connect(mix); g2.connect(mix);
  fm.forEach((fr, i) => {
    const b = filt(c, 'bandpass', fr, 9 - i * 1.5), bg = gain(c, [3.2, 2.2, 1.4][i]); mix.connect(b); b.connect(bg); bg.connect(sum);
    if (chop) { b.frequency.setValueAtTime(fr * 1.12, t); b.frequency.setTargetAtTime(fr, t, .05); }
  });
  const n = noiseSrc(G, t, len + .4), nb = filt(c, 'bandpass', fm[1], 3), ng = gain(c, .1 * vel); n.connect(nb); nb.connect(ng); ng.connect(sum);
  sum.connect(e);
  if (chop) { e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.95 * vel, t + .006); e.gain.setTargetAtTime(0, t + .006, .06); }
  else envADSR(e, t, .06, .8 * vel, .85, .12, len, .18);
  e.connect(out); const end = t + len + (chop ? .5 : 1.2); [src, g2, lf].forEach(o => { o.start(t); o.stop(end); });
};

/* ----------------------------------------------------- efekty przejść (ścieżka FX) */
V.impact = (G, t, v = 1) => {
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t, 1.6), lp = filt(c, 'lowpass', 3200), ne = gain(c, 0);
  o.frequency.setValueAtTime(75, t); o.frequency.setTargetAtTime(28, t, .35); e.gain.setValueAtTime(.9 * v, t); e.gain.setTargetAtTime(0, t + .05, .55); o.connect(e); e.connect(G.fxIn);
  ne.gain.setValueAtTime(.35 * v, t); ne.gain.setTargetAtTime(0, t, .28); lp.frequency.setValueAtTime(5200, t); lp.frequency.setTargetAtTime(400, t, .4); n.connect(lp); lp.connect(ne); ne.connect(G.fxIn); ne.connect(G.atmVerb);
  o.start(t); o.stop(t + 2.4);
};
V.boom = (G, t, v = 1) => {                       // sam podkład: długi, opadający sub
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0);
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.1); e.gain.setValueAtTime(.001, t); e.gain.linearRampToValueAtTime(.95 * v, t + .015); e.gain.setTargetAtTime(0, t + .1, .5); o.connect(e); e.connect(G.fxIn); o.start(t); o.stop(t + 3);
};
V.down = (G, t, dur = 1.2, v = 1) => {            // downlifter: opadający szum i ton
  const c = G.ctx, o = c.createOscillator(), lp = filt(c, 'lowpass', 4000), g = gain(c, 0), n = noiseSrc(G, t, dur), nlp = filt(c, 'lowpass', 9000, 1), ng = gain(c, 0);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(90, t + dur); lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(200, t + dur);
  g.gain.setValueAtTime(.3 * v, t); g.gain.setTargetAtTime(0, t + dur * .6, dur * .18); nlp.frequency.setValueAtTime(9000, t); nlp.frequency.exponentialRampToValueAtTime(300, t + dur);
  ng.gain.setValueAtTime(.3 * v, t); ng.gain.setTargetAtTime(0, t + dur * .6, dur * .18);
  o.connect(lp); lp.connect(g); g.connect(G.fxIn); n.connect(nlp); nlp.connect(ng); ng.connect(G.fxIn); ng.connect(G.atmVerb); o.start(t); o.stop(t + dur + .1);
};
V.roll = (G, t, dur, beat, v = 1) => {            // werbel narastający: uderzenia coraz gęściej i głośniej
  const nHits = Math.max(4, Math.round(dur / (beat / 8))); let tt = 0;
  for (let i = 0; i < nHits; i++) {
    const u = i / nHits, gap = beat * lerp(.5, .0625, u * u); if (tt > dur) break;
    V.snare(G, t + tt, (.25 + .75 * u) * v, (rnd(G.P.seed, i, 41) - .5) * .3, G.fxIn); tt += gap;
  }
};

/* ------------------------------------------------------------------- efekty auta */
V.burble = (G, t, v = 1) => {                     // seria strzałów z wydechu przy hamowaniu silnikiem
  let tt = 0; const n = 7 + Math.floor(rnd(G.P.seed, Math.round(t * 100), 51) * 4);
  for (let i = 0; i < n; i++) { V.pop(G, t + tt, (.35 + .65 * rnd(G.P.seed, i, 52)) * v * (1 - i / (n * 1.4)), (rnd(G.P.seed, i, 53) - .5) * .9); tt += .035 + rnd(G.P.seed, i, 54) * .075 * (1 + i / n); }
};
V.chirp = (G, t, v = 1, pan = 0) => {             // krótki pisk opony przy złapaniu przyczepności
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t, .3), bp = filt(c, 'bandpass', 2900, 1.4), ng = gain(c, .35), pn = panned(c, pan);
  o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(3100, t + .16); o2.frequency.setValueAtTime(3830, t); o2.frequency.exponentialRampToValueAtTime(6200, t + .16);
  const g2 = gain(c, .35); o.connect(e); o2.connect(g2); g2.connect(e); n.connect(bp); bp.connect(ng); ng.connect(e);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.38 * v, t + .02); e.gain.setTargetAtTime(0, t + .06, .06); e.connect(pn); pn.connect(G.car); o.start(t); o2.start(t); o.stop(t + .3); o2.stop(t + .3);
};
V.shift = (G, t, v = 1) => {                      // zmiana biegu: stuknięcie skrzyni, syk i kopnięcie w obrotach
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t, .2), hp = filt(c, 'highpass', 1400), ne = gain(c, 0);
  o.frequency.setValueAtTime(85, t); o.frequency.setTargetAtTime(48, t, .02); e.gain.setValueAtTime(.7 * v, t); e.gain.setTargetAtTime(0, t, .05); o.connect(e); e.connect(G.car);
  ne.gain.setValueAtTime(.3 * v, t); ne.gain.setTargetAtTime(0, t, .018); n.connect(hp); hp.connect(ne); ne.connect(G.car); o.start(t); o.stop(t + .4);
  V.blow(G, t + .04, .35 * v);
};
V.flutter = (G, t, v = 1) => {                    // „trrrr" turbiny przy odpuszczeniu gazu
  const c = G.ctx, n = noiseSrc(G, t, 1), bp = filt(c, 'bandpass', 3200, 1.6), e = gain(c, 0), am = gain(c, .5), lfo = c.createOscillator(), lg = gain(c, .5), pn = panned(c, .1);
  lfo.type = 'square'; lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(11, t + .8); lfo.connect(lg); lg.connect(am.gain);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.34 * v, t + .02); e.gain.setTargetAtTime(0, t + .15, .22);
  n.connect(bp); bp.connect(am); am.connect(e); e.connect(pn); pn.connect(G.car); lfo.start(t); lfo.stop(t + 1);
};
V.burnout = (G, t, dur = 2.4, pan = 0) => {       // dymienie opon: niski, gumowy pisk i szum
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t, dur), bp = filt(c, 'bandpass', 1300, .8), ng = gain(c, .5), lf = c.createOscillator(), lg = gain(c, 120), pn = panned(c, pan);
  o.type = 'sawtooth'; o.frequency.value = 880; o2.type = 'sawtooth'; o2.frequency.value = 1330; lf.frequency.value = 13; lf.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  const mix = gain(c, .16), lp = filt(c, 'lowpass', 2600); o.connect(mix); o2.connect(mix); mix.connect(lp); lp.connect(e); n.connect(bp); bp.connect(ng); ng.connect(e);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5, t + .3); e.gain.setValueAtTime(.5, t + dur - .6); e.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(pn); pn.connect(G.car); [o, o2, lf].forEach(x => { x.start(t); x.stop(t + dur + .05); });
};
V.handbrake = (G, t, v = 1) => {                  // zapadki ręcznego i poślizg tyłu
  const c = G.ctx; let tt = 0;
  for (let i = 0; i < 9; i++) {
    const o = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t + tt, .03), hp = filt(c, 'highpass', 2500), ne = gain(c, 0);
    o.frequency.value = 1100 + i * 40; e.gain.setValueAtTime(.18 * v, t + tt); e.gain.setTargetAtTime(0, t + tt, .003); o.connect(e); e.connect(G.car);
    ne.gain.setValueAtTime(.3 * v, t + tt); ne.gain.setTargetAtTime(0, t + tt, .003); n.connect(hp); hp.connect(ne); ne.connect(G.car); o.start(t + tt); o.stop(t + tt + .03); tt += .085 - i * .006;
  }
  V.screech(G, t + tt, 1.3, .2);
};

/* ---- dalsze dźwięki auta (v6) ---- */
V.heeltoe = (G, t, v = 1) => {                    // redukcja z międzygazem: podbicie obrotów, stuknięcie skrzyni i strzały
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), lp = filt(c, 'lowpass', 1400), e = gain(c, 0), g2 = gain(c, .6), pn = panned(c, -.1);
  o.type = 'sawtooth'; o2.type = 'square';
  for (const [x, k] of [[o, 1], [o2, .5]]) { x.frequency.setValueAtTime(95 * k, t); x.frequency.exponentialRampToValueAtTime(230 * k, t + .11); x.frequency.exponentialRampToValueAtTime(150 * k, t + .3); }
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.3 * v, t + .015); e.gain.setTargetAtTime(0, t + .12, .09);
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(e); e.connect(pn); pn.connect(G.car); o.start(t); o2.start(t); o.stop(t + .6); o2.stop(t + .6);
  V.shift(G, t + .16, .7 * v); V.pop(G, t + .2, .7 * v, .3); V.pop(G, t + .27, .5 * v, -.3);
};
V.horn = (G, t, dur = .7, pan = 0, v = 1) => {    // klakson: dwa tony w tercji z lekkim rozstrojeniem
  const c = G.ctx, e = gain(c, 0), lp = filt(c, 'lowpass', 2600), mix = gain(c, .14), pn = panned(c, pan), xs = [];
  for (const [f, ty, k] of [[420, 'sawtooth', 1], [525, 'sawtooth', 1], [423, 'square', .5], [529, 'square', .5]]) { const o = c.createOscillator(), g = gain(c, k); o.type = ty; o.frequency.value = f; o.connect(g); g.connect(mix); xs.push(o); }
  mix.connect(lp); lp.connect(e); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.4 * v, t + .015); e.gain.setValueAtTime(.4 * v, t + Math.max(.02, dur - .08)); e.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(pn); pn.connect(G.car); xs.forEach(o => { o.start(t); o.stop(t + dur + .05); });
};
V.siren = (G, t, dur = 2.6, pan = 0) => {         // syrena policyjna (wail): ton wznosi się i opada
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = gain(c, 380), lg2 = gain(c, 382), mix = gain(c, .16), lp = filt(c, 'lowpass', 2800), e = gain(c, 0), pn = panned(c, pan);
  o.type = 'square'; o2.type = 'sawtooth'; o.frequency.value = 1000; o2.frequency.value = 1005; lfo.type = 'triangle'; lfo.frequency.value = .55;
  lfo.connect(lg); lg.connect(o.frequency); lfo.connect(lg2); lg2.connect(o2.frequency); o.connect(mix); o2.connect(mix); mix.connect(lp); lp.connect(e);
  const a = Math.min(.15, dur * .2), r = Math.min(.4, dur * .4);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.4, t + a); e.gain.setValueAtTime(.4, t + dur - r); e.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(pn); pn.connect(G.car); [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + .05); });
};
V.nitro = (G, t, v = 1) => {                      // nitro: syk zaworu, wznoszący się gwizd i kopnięcie
  const c = G.ctx, n = noiseSrc(G, t, 1.2), hp = filt(c, 'highpass', 2200), ne = gain(c, 0), o = c.createOscillator(), og = gain(c, 0), lp = filt(c, 'lowpass', 4500), pn = panned(c, .1);
  ne.gain.setValueAtTime(0, t); ne.gain.linearRampToValueAtTime(.36 * v, t + .02); ne.gain.setValueAtTime(.36 * v, t + .22); ne.gain.setTargetAtTime(0, t + .24, .16);
  n.connect(hp); hp.connect(ne); ne.connect(pn);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(500, t + .25); o.frequency.exponentialRampToValueAtTime(3000, t + 1);
  og.gain.setValueAtTime(0, t + .25); og.gain.linearRampToValueAtTime(.12 * v, t + .45); og.gain.setValueAtTime(.12 * v, t + .9); og.gain.linearRampToValueAtTime(0, t + 1.05);
  o.connect(lp); lp.connect(og); og.connect(pn); pn.connect(G.car); o.start(t + .25); o.stop(t + 1.1);
  V.thumpCar(G, t + .27, .5 * v);
};
V.thumpCar = (G, t, v = 1) => {                   // niskie „bum" do strzałów i uderzeń (idzie na szynę auta)
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0);
  o.frequency.setValueAtTime(130, t); o.frequency.setTargetAtTime(55, t, .02); e.gain.setValueAtTime(.4 * v, t); e.gain.setTargetAtTime(0, t, .035); o.connect(e); e.connect(G.car); o.start(t); o.stop(t + .25);
};
V.antilag = (G, t, dur = 1.2, v = 1) => {         // antylag: gęsta seria głośnych strzałów z wydechu
  let tt = 0;
  for (let i = 0; tt < dur && i < 160; i++) {
    V.pop(G, t + tt, (.55 + .45 * rnd(G.P.seed, i, 81)) * v, (rnd(G.P.seed, i, 82) - .5) * 1.2);
    if (rnd(G.P.seed, i, 83) < .4) V.thumpCar(G, t + tt, .5 * v);
    tt += .028 + rnd(G.P.seed, i, 84) * .05;
  }
};
V.door = (G, t, v = 1) => {                       // trzaśnięcie drzwi: głuche uderzenie, klik zamka i metaliczny dźwięk
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0), n = noiseSrc(G, t, .25), lp = filt(c, 'lowpass', 1100), ne = gain(c, 0), n2 = noiseSrc(G, t, .15), bp = filt(c, 'bandpass', 2300, 7), ke = gain(c, 0), pn = panned(c, .25);
  o.frequency.setValueAtTime(110, t); o.frequency.setTargetAtTime(52, t, .04); e.gain.setValueAtTime(.75 * v, t); e.gain.setTargetAtTime(0, t, .07);
  ne.gain.setValueAtTime(.55 * v, t); ne.gain.setTargetAtTime(0, t, .04);
  ke.gain.setValueAtTime(0, t); ke.gain.setValueAtTime(.45 * v, t + .05); ke.gain.setTargetAtTime(0, t + .05, .012);
  o.connect(e); e.connect(pn); n.connect(lp); lp.connect(ne); ne.connect(pn); n2.connect(bp); bp.connect(ke); ke.connect(pn); pn.connect(G.car); o.start(t); o.stop(t + .4);
};
V.gearwhine = (G, t, dur = 2.4, pan = 0) => {     // wycie prostozębnej skrzyni: ton rośnie wraz z prędkością
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), vib = c.createOscillator(), vg = gain(c, 18), vg2 = gain(c, 36), g2 = gain(c, .35), bp = filt(c, 'bandpass', 1500, .7), e = gain(c, 0), pn = panned(c, pan);
  o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(2300, t + dur * .85); o.frequency.setValueAtTime(2300, t + dur);
  o2.frequency.setValueAtTime(760, t); o2.frequency.exponentialRampToValueAtTime(4600, t + dur * .85); o2.frequency.setValueAtTime(4600, t + dur);
  vib.frequency.value = 31; vib.connect(vg); vg.connect(o.frequency); vib.connect(vg2); vg2.connect(o2.frequency);
  o.connect(bp); o2.connect(g2); g2.connect(bp); bp.connect(e);
  const a = Math.min(.25, dur * .2), r = Math.min(.5, dur * .35);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.34, t + a); e.gain.setValueAtTime(.34, t + dur - r); e.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(pn); pn.connect(G.car); [o, o2, vib].forEach(x => { x.start(t); x.stop(t + dur + .05); });
};
