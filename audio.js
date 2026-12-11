'use strict';
/* ============================================================== util */
const $ = (s, r = document) => r.querySelector(s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
function rnd(seed, i, j = 0) {            // deterministyczny los 0..1
  let h = Math.imul(seed | 0, 374761393) ^ Math.imul(i | 0, 668265263) ^ Math.imul(j | 0, 2147483629);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const NAMES = ['F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E'];
const noteName = (P, semi) => NAMES[(((semi + P.transpose) % 12) + 12) % 12];
const hz = (P, semi) => 43.654 * Math.pow(2, (semi + P.transpose) / 12);   // semi od F1

/* ======================================== warianty brzmienia */
/* div: obroty na herc podstawowej częstotliwości zapłonów (f0 = rpm / div).
   low: waga podharmonicznej, roll: nachylenie widma, rasp: szum zależny od obrotów, turbo: głośność gwizdu, drive: nasycenie */
const ENGINES = {
  v6: { div: 20, low: .5, roll: 1.05, rasp: .00045, turbo: 1, drive: 2.2 },
  v8: { div: 15, low: .9, roll: 1.25, rasp: .0003, turbo: .35, drive: 2.6 },
  i4: { div: 30, low: .3, roll: .9, rasp: .0007, turbo: 1.3, drive: 2.0 },
  v12: { div: 10, low: .35, roll: .8, rasp: .0004, turbo: 0, drive: 1.8 },
  rotary: { div: 30, low: .15, roll: .65, rasp: .0011, turbo: 0, drive: 3.0 },
};
const BASS_TYPES = {
  classic: { grit: 1, decay: 1, punch: 0, saw: 0 },
  sub: { grit: .25, decay: 1.35, punch: 0, saw: 0 },
  punch: { grit: 1.3, decay: .8, punch: 1, saw: 0 },
  growl: { grit: 1.6, decay: 1, punch: 0, saw: 1 },
};

/* ======================================================= graf audio */
const gain = (c, v = 1) => { const n = c.createGain(); n.gain.value = v; return n; };
const filt = (c, type, f, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q !== undefined) n.Q.value = q; return n; };
function tanhCurve(k) { const n = 4097, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; a[i] = Math.tanh(k * x); } return a; }
function shaper(c, k, pre = 1) { const i = gain(c, pre), w = c.createWaveShaper(); w.curve = tanhCurve(k / pre); w.oversample = '2x'; i.connect(w); return { in: i, out: w }; }
function irBuf(c, dur, tau) {
  const n = Math.floor(dur * c.sampleRate), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = gauss() * Math.exp(-i / c.sampleRate / tau); }
  return b;
}
function reverbUnit(c, dur, tau) {
  const inp = gain(c), cv = c.createConvolver(), lp = filt(c, 'lowpass', 6000), out = gain(c);
  cv.buffer = irBuf(c, dur, tau); inp.connect(cv); cv.connect(lp); lp.connect(out);
  return { in: inp, out };
}

function makeGraph(ctx, p, live) {
  const G = { ctx, P: p, live, prevBass: null, engines: [] };
  const sr = ctx.sampleRate, nb = ctx.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = gauss();
  G.noise = nb;
  // master
  G.mix = gain(ctx); G.hp = filt(ctx, 'highpass', 22); G.aHP = filt(ctx, 'highpass', 10); G.aLP = filt(ctx, 'lowpass', 20000); G.aVol = gain(ctx); G.pre = gain(ctx, .5);
  G.sat = ctx.createWaveShaper(); G.sat.curve = tanhCurve(2 * p.k.drive); G.sat.oversample = '2x';
  G.comp = ctx.createDynamicsCompressor();
  G.comp.threshold.value = -12; G.comp.knee.value = 10; G.comp.ratio.value = 6; G.comp.attack.value = .002; G.comp.release.value = .12;
  G.out = gain(ctx, busGain(p, 'master'));
  G.mix.connect(G.hp); G.hp.connect(G.aHP); G.aHP.connect(G.aLP); G.aLP.connect(G.aVol); G.aVol.connect(G.pre); G.pre.connect(G.sat); G.sat.connect(G.comp); G.comp.connect(G.out);
  if (live) { G.out.connect(ctx.destination); G.an = ctx.createAnalyser(); G.an.fftSize = 2048; G.an.smoothingTimeConstant = .8; G.out.connect(G.an); }
  else G.out.connect(ctx.destination);
  // kanały: EQ (HP, półka niska, środek, półka wysoka, LP) -> filtr automatyki -> głośność automatyki -> pan -> miernik
  G.meters = {}; G.pans = {}; G.eq = {}; G.aLPt = {}; G.aVolt = {};
  const chan = name => {
    const e = p.eq[name], hp = filt(ctx, 'highpass', e.hp, .7), lo = filt(ctx, 'lowshelf', 120), mid = filt(ctx, 'peaking', 1000, .8), hi = filt(ctx, 'highshelf', 6000), lp = filt(ctx, 'lowpass', e.lp, .7);
    lo.gain.value = e.lo; mid.gain.value = e.mid; hi.gain.value = e.hi;
    const alp = filt(ctx, 'lowpass', 20000, .7), av = gain(ctx), pn = ctx.createStereoPanner();
    pn.pan.value = p.pan[name]; hp.connect(lo); lo.connect(mid); mid.connect(hi); hi.connect(lp); lp.connect(alp); alp.connect(av); av.connect(pn); pn.connect(G.mix);
    G.pans[name] = pn; G.eq[name] = { hp, lo, mid, hi, lp }; G.aLPt[name] = alp; G.aVolt[name] = av;
    if (live) { const an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0; pn.connect(an); G.meters[name] = an; }
    return hp;
  };
  // perkusja
  G.drums = gain(ctx, busGain(p, 'drums')); G.drums.connect(chan('drums'));
  const ks = shaper(ctx, 2.4, .7); G.kickIn = ks.in; ks.out.connect(G.drums);
  // bas 808: czysty sub + zniekształcona warstwa (słychać na małych głośnikach)
  G.bass = gain(ctx, busGain(p, 'bass')); G.bassSC = gain(ctx); G.bass.connect(G.bassSC); G.bassSC.connect(chan('bass'));
  G.bassIn = gain(ctx); const bsum = gain(ctx), blp = filt(ctx, 'lowpass', 700);
  const bsh = shaper(ctx, 5); G.gritG = gain(ctx, .45 * p.k.bassDrive * (BASS_TYPES[p.bassType] || BASS_TYPES.classic).grit);
  G.bassIn.connect(gain(ctx, .75)).connect(bsum); G.bassIn.connect(bsh.in); bsh.out.connect(G.gritG); G.gritG.connect(bsum);
  bsum.connect(blp); blp.connect(G.bass);
  // cowbell + delay + pogłos
  G.cow = gain(ctx, busGain(p, 'cow')); G.cowSC = gain(ctx); G.cow.connect(G.cowSC); G.cowSC.connect(chan('cow'));
  G.cowIn = gain(ctx); G.cowIn.connect(gain(ctx, .75)).connect(G.cow);
  G.dSend = gain(ctx, p.k.cowDelay); G.dl = ctx.createDelay(3); G.dr = ctx.createDelay(3);
  const fbL = gain(ctx, .45), fbR = gain(ctx, .45), pL = ctx.createStereoPanner(), pR = ctx.createStereoPanner(); pL.pan.value = -.8; pR.pan.value = .8;
  G.cowIn.connect(G.dSend); G.dSend.connect(G.dl); G.dl.connect(pL); pL.connect(G.cow); G.dl.connect(fbL); fbL.connect(G.dr); G.dr.connect(pR); pR.connect(G.cow); G.dr.connect(fbR); fbR.connect(G.dl);
  G.vSend = gain(ctx, p.k.cowVerb); const cv = reverbUnit(ctx, 2.2, .7); G.cowIn.connect(G.vSend); G.vSend.connect(cv.in); cv.out.connect(G.cow);
  // auto
  G.car = gain(ctx, busGain(p, 'car')); G.car.connect(chan('car'));
  // atmosfera + długi pogłos
  G.atm = gain(ctx, busGain(p, 'atm')); G.atmSC = gain(ctx); G.atm.connect(G.atmSC); G.atmSC.connect(chan('atm'));
  const av = reverbUnit(ctx, 3, .95); G.atmVerb = av.in; av.out.connect(gain(ctx, .9)).connect(G.atm);
  applyParams(G);
  return G;
}
function applyParams(G) {
  const p = G.P, t = G.ctx.currentTime, set = (a, v) => a.setTargetAtTime(v, t, .02), sl = beatOf(p) / 4;
  ['drums', 'bass', 'cow', 'car', 'atm'].forEach(n => {
    set(G[n].gain, busGain(p, n)); set(G.pans[n].pan, p.pan[n]);
    const e = p.eq[n], q = G.eq[n]; set(q.lo.gain, e.lo); set(q.mid.gain, e.mid); set(q.hi.gain, e.hi); set(q.hp.frequency, e.hp); set(q.lp.frequency, e.lp);
  });
  set(G.gritG.gain, .45 * p.k.bassDrive * (BASS_TYPES[p.bassType] || BASS_TYPES.classic).grit); set(G.dSend.gain, p.k.cowDelay); set(G.vSend.gain, p.k.cowVerb); set(G.out.gain, busGain(p, 'master'));
  G.dl.delayTime.value = G.dr.delayTime.value = clamp(sl * 3, .01, 2.9);
  G.sat.curve = tanhCurve(2 * p.k.drive);
}
function duck(G, t) {
  const s = G.P.k.sc;
  [[G.bassSC, .45], [G.atmSC, .4], [G.cowSC, .3]].forEach(([n, d]) => { n.gain.setValueAtTime(1 - d * s, t); n.gain.setTargetAtTime(1, t + .005, .11); });
}
function noiseSrc(G, t, dur) {
  const s = G.ctx.createBufferSource(); s.buffer = G.noise; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + dur); return s;
}
function curveArr(n, f) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / (n - 1)); return a; }

/* ============================================================ instrumenty */
const V = {};
V.kick = (G, t, v = 1) => {
  const c = G.ctx, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(165, t); o.frequency.setTargetAtTime(44, t, .028);
  g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .02, .12);
  o.connect(g); g.connect(G.kickIn); o.start(t); o.stop(t + .55);
  const n = noiseSrc(G, t, .03), ng = gain(c, 0); ng.gain.setValueAtTime(.25 * v, t); ng.gain.setTargetAtTime(0, t, .002);
  n.connect(ng); ng.connect(G.kickIn);
  duck(G, t);
};
V.clap = (G, t, v = .75, pan = .1) => {
  const c = G.ctx, n = noiseSrc(G, t, .4), hp = filt(c, 'highpass', 900), lp = filt(c, 'lowpass', 4200), e = gain(c, 0), pn = c.createStereoPanner();
  pn.pan.value = pan;
  e.gain.setValueAtTime(0, t);
  [0, .010, .021].forEach(o => { e.gain.setValueAtTime(1.3 * v, t + o); e.gain.setTargetAtTime(0, t + o + .001, .004); });
  e.gain.setValueAtTime(.9 * v, t + .03); e.gain.setTargetAtTime(0, t + .03, .07);
  n.connect(hp); hp.connect(lp); lp.connect(e); e.connect(pn); pn.connect(G.drums);
};
V.hat = (G, t, vel = 1, open = false, pan = 0) => {
  const c = G.ctx, n = noiseSrc(G, t, open ? .35 : .09), f = filt(c, 'highpass', 7500), e = gain(c, 0), pn = c.createStereoPanner();
  pn.pan.value = pan; e.gain.setValueAtTime(.36 * vel, t); e.gain.setTargetAtTime(0, t, open ? .11 : .016);
  n.connect(f); f.connect(e); e.connect(pn); pn.connect(G.drums);
};
V.crash = (G, t) => {
  const c = G.ctx, n = noiseSrc(G, t, 2.4), f = filt(c, 'highpass', 3500), e = gain(c, 0);
  e.gain.setValueAtTime(.3, t); e.gain.setTargetAtTime(0, t, .7); n.connect(f); f.connect(e); e.connect(G.drums);
};
V.bass = (G, t, semi, dur, vel = 1) => {
  const c = G.ctx, p = G.P, bt = BASS_TYPES[p.bassType] || BASS_TYPES.classic, f = hz(p, semi), pf = G.prevBass, gl = p.k.bassGlide;
  let f0 = f; if (pf && Math.abs(t - pf.end) < .02 && gl > .02) f0 = f + (pf.f - f) * gl;
  const e = gain(c, 0), r = gain(c, 1), oscs = [];
  const mk = (type, mult, det) => {
    const o = c.createOscillator(); o.type = type; if (det) o.detune.value = det;
    if (bt.punch && !(pf && f0 !== f)) { o.frequency.setValueAtTime(f * mult * 2.4, t); o.frequency.exponentialRampToValueAtTime(f * mult, t + .05); }
    else { o.frequency.setValueAtTime(f0 * mult, t); if (f0 !== f) o.frequency.setTargetAtTime(f * mult, t, .045); }
    oscs.push(o); return o;
  };
  if (bt.saw) {                                   // growl: dwie rozstrojone piły + czysty sub
    const lp = filt(c, 'lowpass', 520, .8), sg = gain(c, .5), sub = mk('sine', 1, 0), s1 = mk('sawtooth', 1, 9), s2 = mk('sawtooth', 1, -9);
    s1.connect(sg); s2.connect(sg); sg.connect(lp); lp.connect(e); sub.connect(e);
  } else mk('sine', 1, 0).connect(e);
  if (bt.punch) { const n = noiseSrc(G, t, .03), ng = gain(c, 0); ng.gain.setValueAtTime(.35 * vel, t); ng.gain.setTargetAtTime(0, t, .003); n.connect(ng); ng.connect(G.bassIn); }
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel, t + .004); e.gain.setTargetAtTime(0, t + .004, Math.max(.05, dur * p.k.bassDecay * bt.decay));
  r.gain.setValueAtTime(1, t + dur - .02); r.gain.linearRampToValueAtTime(0, t + dur);
  e.connect(r); r.connect(G.bassIn); oscs.forEach(o => { o.start(t); o.stop(t + dur + .01); });
  G.prevBass = { f, end: t + dur };
};
V.cow = (G, t, semi, v = .9) => {  // v: głośność uderzenia
  const c = G.ctx, f = hz(G.P, semi), o1 = c.createOscillator(), o2 = c.createOscillator(), m = gain(c, .5), hp = filt(c, 'highpass', 500), lp = filt(c, 'lowpass', 3800), e = gain(c, 0);
  o1.type = o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * 1.4815;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .002); e.gain.setTargetAtTime(0, t + .002, .085);
  o1.connect(m); o2.connect(m); m.connect(hp); hp.connect(lp); lp.connect(e); e.connect(G.cowIn);
  o1.start(t); o2.start(t); o1.stop(t + .4); o2.stop(t + .4);
};
V.thump = (G, t, v) => {
  const c = G.ctx, o = c.createOscillator(), e = gain(c, 0);
  o.frequency.setValueAtTime(95, t); o.frequency.setTargetAtTime(48, t, .03);
  e.gain.setValueAtTime(.5 * v, t); e.gain.setTargetAtTime(0, t, .06); o.connect(e); e.connect(G.atm); o.start(t); o.stop(t + .4);
};
V.blow = (G, t, v = 1) => {
  const c = G.ctx, n = noiseSrc(G, t, .8), f = filt(c, 'highpass', 2500), e = gain(c, 0), fl = gain(c, .85), lfo = c.createOscillator(), lg = gain(c, .15);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.32 * v, t + .01); e.gain.setTargetAtTime(0, t + .01, .3);
  lfo.type = 'square'; lfo.frequency.value = 15; lfo.connect(lg); lg.connect(fl.gain); lfo.start(t); lfo.stop(t + .8);
  const pn = c.createStereoPanner(); pn.pan.value = .15;
  n.connect(f); f.connect(e); e.connect(fl); fl.connect(pn); pn.connect(G.car);
};
V.pop = (G, t, v = 1, pan = 0) => {
  const c = G.ctx, n = noiseSrc(G, t, .1), lp = filt(c, 'lowpass', 1800), e = gain(c, 0), pn = c.createStereoPanner();
  pn.pan.value = pan; e.gain.setValueAtTime(.7 * v, t); e.gain.setTargetAtTime(0, t, .012);
  n.connect(lp); lp.connect(e); e.connect(pn); pn.connect(G.car);
};
V.screech = (G, t, dur, pan = 0) => {
  const c = G.ctx, o = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = gain(c, 650), mix = gain(c, .35);
  o.frequency.value = 2300; o2.frequency.value = 2300 * 2.01; lfo.frequency.value = .6;
  lfo.connect(lg); lg.connect(o.frequency); const lg2 = gain(c, 650 * 2.01); lfo.connect(lg2); lg2.connect(o2.frequency);
  const n = noiseSrc(G, t, dur), bp = filt(c, 'bandpass', 2600, .6), ng = gain(c, .7);
  const e = gain(c, 0), slip = gain(c, 1), sl = c.createOscillator(), sg = gain(c, .4), pn = c.createStereoPanner(); pn.pan.value = pan;
  sl.frequency.value = 23; sl.connect(sg); sg.connect(slip.gain);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5, t + Math.min(.4, dur * .3)); e.gain.setValueAtTime(.5, t + dur - Math.min(.6, dur * .4)); e.gain.linearRampToValueAtTime(0, t + dur);
  const og = gain(c, .5); o2.connect(og); o.connect(mix); og.connect(mix); n.connect(bp); bp.connect(ng);
  mix.connect(slip); ng.connect(slip); slip.connect(e); e.connect(pn); pn.connect(G.car);
  [o, o2, lfo, sl].forEach(x => { x.start(t); x.stop(t + dur + .05); });
};
const FORM = { a: [700, 1100, 2600], o: [500, 900, 2400], e: [450, 1900, 2700] };
V.whisper = (G, t, vowel = 'a', rev = false, pan = 0, v = 1) => {
  const c = G.ctx, dur = .6, n = noiseSrc(G, t, dur + .05), sum = gain(c), e = gain(c, 0), pn = c.createStereoPanner();
  pn.pan.value = pan;
  FORM[vowel].forEach((f, i) => { const b = filt(c, 'bandpass', f, 5), g = gain(c, [1, .7, .4][i] * 2.2); n.connect(b); b.connect(g); g.connect(sum); });
  let cv = curveArr(64, u => Math.pow(Math.sin(Math.PI * u), 2)); if (rev) cv = cv.reverse();
  for (let i = 0; i < cv.length; i++) cv[i] *= v;
  e.gain.setValueCurveAtTime(cv, t, dur);
  sum.connect(e); e.connect(pn); pn.connect(gain(c, .45)).connect(G.atm); pn.connect(G.atmVerb);
};
V.riser = (G, t, dur) => {
  const c = G.ctx, o = c.createOscillator(), lp = filt(c, 'lowpass', 5000), g = gain(c, 0), n = noiseSrc(G, t, dur), hp = filt(c, 'highpass', 3000), ng = gain(c, 0);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(4500, t + dur);
  g.gain.setValueCurveAtTime(curveArr(128, u => u * u * .56), t, dur); ng.gain.setValueCurveAtTime(curveArr(128, u => u * u * u * .4), t, dur);
  o.connect(lp); lp.connect(g); g.connect(G.atm); n.connect(hp); hp.connect(ng); ng.connect(G.atm); o.start(t); o.stop(t + dur);
};
V.swell = (G, t, dur) => {     // „odwrócony pogłos" przed dropem
  const c = G.ctx, n = noiseSrc(G, t, dur), lp = filt(c, 'lowpass', 300), g = gain(c, 0);
  lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(9000, t + dur);
  g.gain.setValueCurveAtTime(curveArr(128, u => Math.pow(u, 2.2) * .5), t, dur);
  n.connect(lp); lp.connect(g); g.connect(G.atm); g.connect(G.atmVerb);
};

/* ----------------------------------------------------------- silnik auta */
function makeEngine(G) {
  const c = G.ctx, T = ENGINES[G.P.engine] || ENGINES.v6, div = T.div, u = 20 / div, cs = c.createConstantSource(); cs.offset.value = 850 / div;   // f0 = rpm / div
  const pre = gain(c, .3), oscs = [];
  for (const k of [.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    const o = c.createOscillator(); o.frequency.value = 0;
    const kg = gain(c, k); cs.connect(kg); kg.connect(o.frequency);
    const hg = gain(c, k < 1 ? T.low : 1 / Math.pow(k, T.roll)); o.connect(hg); hg.connect(pre); oscs.push(o);
  }
  const ns = c.createBufferSource(); ns.buffer = G.noise; ns.loop = true;
  const nl = filt(c, 'lowpass', 2500), ng = gain(c, 0), nk = gain(c, T.rasp * u); cs.connect(nk); nk.connect(ng.gain); ns.connect(nl); nl.connect(ng); ng.connect(pre);
  const sh = shaper(c, T.drive, .3);
  pre.connect(sh.in);
  const low = filt(c, 'lowpass', 450), high = filt(c, 'lowpass', 4000), gL = gain(c, 1.12857), gH = gain(c, -.12857);
  sh.out.connect(low); low.connect(gL); sh.out.connect(high); high.connect(gH);
  const kL = gain(c, -u / 350), kH = gain(c, u / 350); cs.connect(kL); kL.connect(gL.gain); cs.connect(kH); kH.connect(gH.gain);
  const eo = gain(c, .55), thr = gain(c, .45), amp = gain(c, 0), pan = c.createStereoPanner();
  gL.connect(eo); gH.connect(eo); eo.connect(thr); thr.connect(amp);
  const to = c.createOscillator(); to.frequency.value = 1800; const k9 = gain(c, 9 * u); cs.connect(k9); k9.connect(to.frequency);
  const tg = gain(c, 0); to.connect(tg); tg.connect(amp);
  amp.connect(pan); pan.connect(G.car);
  const E = {
    cs, thr, amp, tg, pan, div, turbo: T.turbo, endT: Infinity,
    start(t) { cs.start(t); oscs.forEach(o => o.start(t)); ns.start(t); to.start(t); },
    stop(t) { E.endT = t; cs.stop(t); oscs.forEach(o => o.stop(t)); ns.stop(t); to.stop(t); },
  };
  G.engines.push(E);
  return E;
}
function engineSchedule(E, t0, dur, fn, dt = .04) {
  const n = Math.max(2, Math.ceil(dur / dt));
  const ramp = (p, v, t, i) => i === 0 ? p.setValueAtTime(v, t) : p.linearRampToValueAtTime(v, t);
  for (let i = 0; i <= n; i++) {
    const u = Math.min(i * dt, dur), v = fn(u), t = t0 + u;
    ramp(E.cs.offset, v.rpm / E.div, t, i); ramp(E.thr.gain, .45 + .55 * v.thr, t, i); ramp(E.amp.gain, v.amp, t, i);
    ramp(E.tg.gain, .05 * E.turbo * v.thr * Math.pow(v.rpm / 8000, 2), t, i); ramp(E.pan.pan, v.pan || 0, t, i);
  }
}
function makePull(p, total, specs, shift = .2) {
  const sum = specs.reduce((a, s) => a + s[2], 0) + shift * (specs.length - 1), k = total / sum, segs = [], blow = [], pops = [];
  let t = 0;
  specs.forEach((s, i) => {
    const d = s[2] * k; segs.push({ t0: t, t1: t + d, r0: s[0], r1: s[1], pull: true }); t += d;
    if (i < specs.length - 1) {
      const sh = shift * k; segs.push({ t0: t, t1: t + sh, r0: s[1], r1: specs[i + 1][0], pull: false });
      blow.push(t); for (let j = 0; j < 5; j++) pops.push(t + rnd(p.seed, Math.round(t * 100), j) * sh * 1.6); t += sh;
    }
  });
  blow.push(t);
  const fn = u => {
    if (u >= total) return { rpm: segs[segs.length - 1].r1, amp: 0, thr: 0 };
    const g = segs.find(s => u >= s.t0 && u < s.t1) || segs[segs.length - 1], x = (u - g.t0) / (g.t1 - g.t0);
    const fade = Math.min(1, (total - u) / .03);
    return g.pull ? { rpm: g.r0 + (g.r1 - g.r0) * Math.pow(x, .8), amp: .95 * fade, thr: 1 } : { rpm: lerp(g.r0, g.r1, x), amp: .55, thr: 0 };
  };
  return { fn, blow, pops };
}

/* ----------------------------------------------------------- sekcje */
const ATM = {
  intro: { d: [[0, 0], [.375, .9], [1, 1]], s: [[0, 0], [.375, .6], [1, .8]], c: [[0, 0], [.5, 0], [1, .35]] },
  build: { d: [[0, 1], [1, 1]], s: [[0, .8], [1, .9]], c: [[0, .35], [1, .5]] },
  drop: { d: [[0, .15], [1, .15]], s: [[0, 0], [1, 0]], c: [[0, 0], [1, 0]] },
  break: { d: [[0, 1], [1, 1]], s: [[0, .7], [1, .7]], c: [[0, 0], [.25, .5], [1, .7]] },
  outro: { d: [[0, .2], [1, 0]], s: [[0, 0], [1, 0]], c: [[0, 0], [1, 0]] },
};
function curveParam(param, t0, dur, pts, mult = 1) {
  pts.forEach(([u, v], i) => i === 0 ? param.setValueAtTime(v * mult, t0 + u * dur) : param.linearRampToValueAtTime(v * mult, t0 + u * dur));
}
function atmosVoice(G, t0, dur, kind) {
  const c = G.ctx, p = G.P, un = p.k.unsettle, A = ATM[kind], end = t0 + dur + .1;
  const drone = gain(c, 1), dlp = filt(c, 'lowpass', 650), gD = gain(c, 0), gS = gain(c, 0), gC = gain(c, 0);
  [[12, 1, 1], [13, 1, clamp(un, 0, 1.6)], [12, 1 + .004 * un, 1]].forEach(([semi, det, w]) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(p, semi) * det; const g = gain(c, w / 3 * .5);
    o.connect(g); g.connect(dlp); o.start(t0); o.stop(end);
  });
  dlp.connect(gD); gD.connect(G.atm);
  const sub = c.createOscillator(); sub.frequency.value = hz(p, 0); const sg = gain(c, .5); sub.connect(sg); sg.connect(gS); gS.connect(G.atm); sub.start(t0); sub.stop(end);
  const lfo = c.createOscillator(), lg = gain(c, 60), clp = filt(c, 'lowpass', 2600); lfo.frequency.value = 5.2; lfo.connect(lg);
  [36, 37, 42].forEach(semi => {   // F, Gb, B (tryton)
    const o = c.createOscillator(); o.frequency.value = hz(p, semi); lg.connect(o.detune); const g = gain(c, 1 / 3); o.connect(g); g.connect(clp); o.start(t0); o.stop(end);
  });
  lfo.start(t0); lfo.stop(end); clp.connect(gC); gC.connect(G.atmVerb);
  curveParam(gD.gain, t0, dur, A.d); curveParam(gS.gain, t0, dur, A.s); curveParam(gC.gain, t0, dur, A.c, un);
  if (kind === 'outro') { /* fade do zera w pliku krzywych */ }
}
function startSection(G, t, ref) {
  const p = G.P, beat = beatOf(p), bar = beat * 4, sec = ref.sec, lay = sec.layers, kind = sec.kind, dur = sec.bars * bar;
  if (kind === 'drop' && lay.drums) V.crash(G, t);
  if (lay.car) {
    const E = makeEngine(G); let fn, len = dur, blow = [], pops = [];
    if (kind === 'intro') {
      const base = (sec.bars - 1) * bar, gs = (u, c0, w) => Math.exp(-Math.pow((u - base - c0) / w, 2));
      fn = u => {
        const bump = gs(u, .25, .16) * 2900 + gs(u, .95, .20) * 3600;
        return { rpm: 850 + 25 * Math.sin(2 * Math.PI * 3.1 * u) + bump, amp: lerp(.35, .7, clamp(u / Math.max(base, 1e-3), 0, 1)) + .5 * bump / 3600, thr: clamp(bump / 2500, 0, 1) };
      };
    } else if (kind === 'build') {
      const total = Math.max(.5, dur - beat), specs = sec.bars >= 3 ? [[2000, 7200, 2.4], [4600, 7500, 2.1], [5000, 8200, 1.55]] : [[3000, 8200, 3.0]];
      const pl = makePull(p, total, specs); fn = pl.fn; len = total; blow = pl.blow; pops = pl.pops;
    } else if (kind === 'outro') {
      const D = dur + 1.5; len = D;
      fn = u => { const du = Math.min(u / D, 1), dop = 1 / (1 + Math.exp(-(du - .38) * 12)); return { rpm: 7800 * (1 - .3 * dop), amp: .95 * Math.exp(-du * 3.2), thr: .5, pan: clamp(u / dur, 0, .9) }; };
      for (let i = 0; i < 14; i++) pops.push(.2 + i * .22 + rnd(p.seed, i, 99) * .1);
    } else {
      const a = kind === 'break' ? .3 : .2; fn = u => ({ rpm: 820 + 20 * Math.sin(2 * Math.PI * 2.7 * u), amp: a, thr: 0 });
    }
    engineSchedule(E, t, len, fn); E.start(t); E.stop(t + len + .1);
    blow.forEach(b => V.blow(G, t + b)); pops.forEach((b, i) => V.pop(G, t + b, .4 + .6 * rnd(p.seed, i, 7), (rnd(p.seed, i, 8) - .5) * .8));
    if (kind === 'break') {
      const marks = sec.bars >= 3 ? [.6 * bar, 2.4 * bar] : [.5 * bar];
      marks.forEach((m, i) => V.screech(G, t + m, 2.2 + i * .3, i ? .4 : -.35));
    }
  }
  if (lay.atm) {
    atmosVoice(G, t, kind === 'outro' ? dur + 1.5 : dur, kind);
    if (kind === 'build') {
      V.riser(G, t, Math.max(.5, dur - beat));
      const sw = Math.min(2.6, dur - beat); if (sw > .6) V.swell(G, t + dur - beat * .9 - sw, sw);
    }
    const un = p.k.unsettle;
    if (un > 0 && (kind === 'intro' || kind === 'break')) {
      const times = kind === 'intro' ? [1.2, 2.3, 3.4] : [.5, 1.25, 2.1, 2.8, 3.5];
      times.filter(x => x < sec.bars - .3).forEach((x, i) => V.whisper(G, t + x * bar, ['a', 'o', 'e'][Math.floor(rnd(p.seed, i, sec.si) * 3)], rnd(p.seed, i, 5 + sec.si) < .4, (rnd(p.seed, i, 6) - .5) * 1.6, .6 * un));
    }
  }
}
function patternDrums(G, t, ref, g, pat) {
  const p = G.P, sl = beatOf(p) / 4, pi = (ref.bar % pat.bars) * 16 + ref.step, vf = G.vf || 1;
  if (pat.kick[pi] > 0) V.kick(G, t, pat.kick[pi] * vf);
  if (pat.clap[pi] > 0) V.clap(G, t, .75 * pat.clap[pi] * vf, .1);
  if (pat.hat[pi] > 0 && rnd(p.seed, g) >= .08) V.hat(G, t, (ref.step % 4 === 0 ? 1 : ref.step % 2 === 0 ? .6 : .4) * pat.hat[pi] * vf, false, ref.step % 2 ? .25 : -.25);
  if (pat.ohat[pi] > 0) V.hat(G, t, pat.ohat[pi] * vf, true, .3);
  if (p.hatRoll && ref.sec.kind === 'drop' && ref.step === 12 && ref.bar % 4 === 3) for (let i = 0; i < 8; i++) V.hat(G, t + i * .5 * sl, .5 + i * .06);
}
function buildDrums(G, t, ref) {
  const p = G.P, beat = beatOf(p), sl = beat / 4, nb = ref.sec.bars, last = ref.bar === nb - 1;
  if (ref.step < (last ? 12 : 16)) {
    const vel = .25 + .55 * (ref.bar / nb + ref.step / 16 / nb);
    V.hat(G, t, Math.min(vel, 1), false, ref.step % 2 ? .2 : -.2);
  }
  if (last && ref.step === 0) {
    const t0 = t, vs = [.3, .4, .5, .55, .65, .75, .85, 1];
    [0, 1, 2, 2.25, 2.5, 2.625, 2.75, 2.875].forEach((o, i) => V.clap(G, t0 + o * beat, vs[i], 0));
  }
}
function bassStep(G, t, ref, pat) {
  const p = G.P, sl = beatOf(p) / 4, base = (ref.bar % pat.bars) * 16, pi = base + ref.step;
  const lastBar = ref.sec.kind === 'drop' && ref.bar === ref.sec.bars - 1 && p.fill;
  if (lastBar) {
    if (ref.step === 0) V.bass(G, t, 0, 8 * sl * .98, G.vf || 1); if (ref.step === 8) V.bass(G, t, -2, 8 * sl * .98, G.vf || 1);
    return;
  }
  const n = pat.bass[pi];
  if (n === null || n === undefined) return;
  let len = 1;
  for (let j = ref.step + 1; j < 16; j++) { if (pat.bass[base + j] !== null && pat.bass[base + j] !== undefined) break; len++; }
  V.bass(G, t, n, len * sl * .98, G.vf || 1);
}
function cowStep(G, t, ref, pat) {
  const pi = (ref.bar % pat.bars) * 16 + ref.step, n = pat.cow[pi];
  if (n !== null && n !== undefined) V.cow(G, t, n, .9 * (G.vf || 1));
}
function locate(Ls, g) {
  const bar = Math.floor(g / 16);
  for (const s of Ls) if (bar < s.startBar + s.bars) return { si: s.si, sec: s, bar: bar - s.startBar, step: g % 16, gbar: bar };
  return null;
}
/* groove: swing opóźnia nieparzyste szesnastki, humanizacja dodaje deterministyczny rozrzut czasu i głośności */
function grooveTime(p, t, ref, g) {
  const sl = beatOf(p) / 4; let tt = t;
  if (p.swing && ref.step % 2 === 1) tt += p.swing / 100 * .45 * sl;
  if (p.humanize) tt += (rnd(p.seed, g, 21) - .5) * 2 * p.humanize / 100 * .012;
  return Math.max(0, tt);
}
/* automatyka: raz na uderzenie planuje rampy parametrów (działa też przy pętli i skoku w utworze) */
function autoTarget(G, par) {
  if (par === 'mlp') return G.aLP.frequency; if (par === 'mhp') return G.aHP.frequency; if (par === 'mvol') return G.aVol.gain;
  const [kind, tr] = par.split(':'); return kind === 'vol' ? G.aVolt[tr].gain : G.aLPt[tr].frequency;
}
function scheduleAutomation(G, t, ref) {
  const p = G.P; if (!p.auto || !p.auto.length) return;
  const beat = beatOf(p), b0 = ref.gbar + ref.step / 16, b1 = b0 + .25;
  for (const lane of p.auto) {
    const v0 = autoValue(lane.points, b0), v1 = autoValue(lane.points, b1); if (v0 === null) continue;
    const par = lane.param;
    const target = autoTarget(G, par);
    target.setValueAtTime(autoMap(par, v0), t); target.linearRampToValueAtTime(autoMap(par, v1), t + beat);
  }
}
function scheduleStep(G, t, g, Ls) {
  const ref = locate(Ls, g); if (!ref) return null;
  const sec = ref.sec, lay = sec.layers, p = G.P, pat = patOfSec(p, sec);
  if (ref.step === 0 && ref.bar === 0) startSection(G, t, ref);
  if (ref.step % 4 === 0) scheduleAutomation(G, t, ref);
  const tg = sec.kind === 'build' ? t : grooveTime(p, t, ref, g);
  G.vf = p.humanize ? 1 + (rnd(p.seed, g, 22) - .5) * 2 * p.humanize / 100 * .18 : 1;
  if (lay.drums) { if (sec.kind === 'build') buildDrums(G, t, ref); else patternDrums(G, tg, ref, g, pat); }
  if (lay.bass) bassStep(G, tg, ref, pat);
  if (lay.cow) cowStep(G, tg, ref, pat);
  G.vf = 1;
  if (lay.atm && ref.step === 0 && (sec.kind === 'intro' || sec.kind === 'break') && !(sec.kind === 'intro' && ref.bar === 0)) {
    const sl = beatOf(p) / 4;
    [[0, .8], [2.2, .5], [8, .8], [10.2, .5]].forEach(([s2, v]) => V.thump(G, t + s2 * sl, v));
  }
  return ref;
}

/* ============================================ render offline + WAV */
/* Render offline z postępem: planowanie kroków w porcjach (z oddaniem sterowania przeglądarce)
   i zawieszanie kontekstu co ok. 1,5 s, żeby zgłaszać postęp. opts.signal.cancelled przerywa. */
async function renderBuffer(p, onProgress, opts = {}) {
  const Ls = layout(p), bars = totalBars(p), beat = beatOf(p), sl = beat / 4, secs = bars * beat * 4 + 3, sr = 44100, sig = opts.signal || {};
  const report = (f, label) => { if (onProgress) onProgress(Math.max(0, Math.min(1, f)), label); };
  const oc = new OfflineAudioContext(2, Math.ceil(secs * sr), sr), og = makeGraph(oc, p, false), total = bars * 16;
  for (let g = 0; g < total; g++) {
    scheduleStep(og, g * sl, g, Ls);
    if (g % 24 === 23) { report(.15 * g / total, 'schedule'); await new Promise(r => setTimeout(r, 0)); if (sig.cancelled) throw new Error('cancelled'); }
  }
  report(.15, 'render');
  const N = Math.max(4, Math.min(60, Math.round(secs / 1.5))), marks = new Set();
  for (let k = 1; k < N; k++) {
    const tm = Math.floor(k * secs / N * sr / 128) * 128 / sr; if (tm <= 0 || marks.has(tm)) continue; marks.add(tm);
    oc.suspend(tm).then(() => { if (sig.cancelled) return; report(.15 + .85 * tm / secs, 'render'); oc.resume(); });
  }
  const buf = await Promise.race([oc.startRendering(), new Promise((_, rej) => { sig.onCancel = () => rej(new Error('cancelled')); })]);
  if (sig.cancelled) throw new Error('cancelled');
  report(1, 'done');
  return buf;
}
function encodeWav(buf, norm) {
  const n = buf.length, a = buf.getChannelData(0), b = buf.getChannelData(1), dv = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) {
    dv.setInt16(44 + i * 4, Math.round(clamp(a[i] * norm, -1, 1) * 32767), true);
    dv.setInt16(46 + i * 4, Math.round(clamp(b[i] * norm, -1, 1) * 32767), true);
  }
  return new Blob([dv], { type: 'audio/wav' });
}
function peakOf(buf) { let m = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > m) m = v; } } return m; }

