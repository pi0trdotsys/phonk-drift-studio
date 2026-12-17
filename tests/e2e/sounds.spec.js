'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, proj } = require('./helpers');

/* Odsłuchu "na ucho" nie da się zautomatyzować. Ten plik sprawdza to, co się da:
   każde brzmienie renderuje się offline do niepustego, skończonego, nieprzesterowanego sygnału,
   warianty różnią się od siebie, a wybór w interfejsie naprawdę dociera do dźwięku. */

const dist = (a, b) => Math.hypot(...[1, 2, 3, 4].map(i => a[i] - b[i]));
const stats = a => {
  let pk = 0, e = 0, bad = 0, de = 0; const n = a.length, sr = 44100;
  for (let i = 0; i < n; i++) { const x = a[i]; if (!Number.isFinite(x)) { bad++; continue; } pk = Math.max(pk, Math.abs(x)); e += x * x; if (i) { const d = x - a[i - 1]; de += d * d; } }
  const win = (t0, t1) => { let w = 0; for (let i = Math.floor(t0 * sr); i < Math.min(n, Math.floor(t1 * sr)); i++) w += a[i] * a[i]; return w / ((t1 - t0) * sr) + 1e-12; };
  /* odcisk: głośność, jasność (energia różnic próbek względem energii), kształt obwiedni (późne okno / wczesne) i siła początku dźwięku */
  return { pk, rms: Math.sqrt(e / n), bad, fp: [Math.log(e / n + 1e-12) / 2, Math.log(de / (e + 1e-12) + 1e-9) / 2, Math.log(win(.4, .7) / win(.1, .25)) / 2, Math.log(win(.1, .13) / win(.25, .4)) / 2] };
};

const FAMILIES = {
  kick: { table: 'KICKS', key: 'kit.kick' },
  snare: { table: 'SNARES', key: 'kit.snare' },
  clap: { table: 'CLAPS', key: 'kit.clap' },
  hat: { table: 'HATS', key: 'kit.hat' },
  perc: { table: 'PERCS', key: 'kit.perc' },
  bass: { table: 'BASS_TYPES', key: 'bassType' },
  cow: { table: 'COW_TYPES', key: 'cowType' },
  lead: { table: 'LEAD_TYPES', key: 'leadType' },
  keys: { table: 'KEYS_TYPES', key: 'keysType' },
  vox: { table: 'VOX_TYPES', key: 'voxType' },
};

test.describe('biblioteka brzmień', () => {
  for (const [fam, def] of Object.entries(FAMILIES)) {
    test(`${fam}: każdy wariant jest słyszalny, skończony i różni się od pozostałych`, async ({ page }) => {
      await openApp(page);
      const res = await page.evaluate(async ({ fam, table, key }) => {
        const S = window.__studio, out = {}, names = Object.keys(eval(table));
        for (const name of names) {
          const call = ({ kick: (G, t) => S.V.kick(G, t, 1), snare: (G, t) => S.V.snare(G, t, 1), clap: (G, t) => S.V.clap(G, t, .75), hat: (G, t) => S.V.hat(G, t, 1, true), perc: (G, t) => S.V.perc(G, t, 1),
            bass: (G, t) => S.V.bass(G, t, 0, 1.6, 1), cow: (G, t) => S.V.cow(G, t, 24, .9), lead: (G, t) => S.V.lead(G, t, 31, .4, 1), keys: (G, t) => S.V.keys(G, t, 17, .8, 1), vox: (G, t) => S.V.vox(G, t, 29, .6, 1) })[fam];
          out[name] = await S.renderVoice(call, { secs: fam === 'bass' ? 2.2 : 1.6, patch: p => { if (key.startsWith('kit.')) p.kit[key.slice(4)] = name; else p[key] = name; } });
        }
        return out;
      }, { fam, table: def.table, key: def.key });
      const prints = [];
      for (const [name, samples] of Object.entries(res)) {
        const st = stats(samples);
        expect(st.bad, `${fam}.${name} ma NaN/Infinity`).toBe(0);
        expect(st.rms, `${fam}.${name} jest cichy (rms ${st.rms.toFixed(4)})`).toBeGreaterThan(.0015);
        expect(st.pk, `${fam}.${name} przesterowany (peak ${st.pk.toFixed(2)})`).toBeLessThan(1.05);
        prints.push([name, ...st.fp]);
      }
      for (let i = 0; i < prints.length; i++) for (let j = i + 1; j < prints.length; j++) {
        const d = dist(prints[i], prints[j]);
        expect(d, `${fam}: ${prints[i][0]} i ${prints[j][0]} brzmią tak samo (głośność, jasność, obwiednia)`).toBeGreaterThan(.06);
      }
    });
  }

  test('przejścia i efekty auta renderują się poprawnie', async ({ page }) => {
    await openApp(page);
    const res = await page.evaluate(async () => {
      const S = window.__studio, V = S.V, out = {};
      const run = async (k, call, secs = 2.6) => { out[k] = await S.renderVoice(call, { secs }); };
      await run('impact', (G, t) => V.impact(G, t, 1), 3); await run('boom', (G, t) => V.boom(G, t, 1), 3.5); await run('down', (G, t) => V.down(G, t, 1.2, 1));
      await run('roll', (G, t) => V.roll(G, t, 1.7, .43, 1)); await run('riser', (G, t) => V.riser(G, t, 1.5, G.fxIn)); await run('reverse', (G, t) => V.swell(G, t, 1.5, G.fxIn));
      for (const k of ['burble', 'chirp', 'shift', 'flutter', 'handbrake', 'rim', 'shaker']) await run(k, (G, t) => V[k](G, t, 1));
      await run('burnout', (G, t) => V.burnout(G, t, 2));
      return out;
    });
    for (const [k, a] of Object.entries(res)) { const st = stats(a); expect(st.bad, k).toBe(0); expect(st.rms, `${k} cichy`).toBeGreaterThan(.0008); expect(st.pk, `${k} przester`).toBeLessThan(1.05); }
  });

  test('każdy silnik: obroty rosną, dźwięk jest skończony, a rodzaje różnią się', async ({ page }) => {
    await openApp(page);
    const res = await page.evaluate(async () => {
      const S = window.__studio, out = {};
      for (const k of Object.keys(ENGINES)) out[k] = await S.renderVoice((G, t) => { const E = makeEngine(G); engineSchedule(E, t, 1.5, u => ({ rpm: 1500 + 5500 * u / 1.5, amp: .9, thr: 1 })); E.start(t); E.stop(t + 1.6); }, { secs: 2, patch: p => { p.engine = k; } });
      return out;
    });
    const prints = [];
    for (const [k, a] of Object.entries(res)) { const st = stats(a); expect(st.bad, k).toBe(0); expect(st.rms, k).toBeGreaterThan(.02); expect(st.pk, k).toBeLessThan(1.05); prints.push([k, ...st.fp]); }
    const near = [];
    for (let i = 0; i < prints.length; i++) for (let j = i + 1; j < prints.length; j++) { const d = dist(prints[i], prints[j]); if (d < .06) near.push(`${prints[i][0]}~${prints[j][0]} (${d.toFixed(3)})`); }
    expect(near, 'silniki o niemal identycznym odcisku').toEqual([]);
  });

  test('K20 VTEC: powyżej progu obrotów góra widma jest jaśniejsza, poniżej nic się nie zmienia', async ({ page }) => {
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, saved = ENGINES.k20.vtecAmt;
      const br = a => { let e = 0, d = 0; for (let i = 1; i < a.length; i++) { e += a[i] * a[i]; const x = a[i] - a[i - 1]; d += x * x; } return d / e; };
      const at = async rpm => (await S.renderVoice((G, t) => { const E = makeEngine(G); engineSchedule(E, t, 1, () => ({ rpm, amp: .9, thr: 1 })); E.start(t); E.stop(t + 1.1); }, { secs: 1.4, patch: p => { p.engine = 'k20'; } }));
      const out = {};
      for (const amt of [saved, 0]) { ENGINES.k20.vtecAmt = amt; out[amt === 0 ? 'off' : 'on'] = { lo: br(await at(3500)), hi: br(await at(7600)) }; }
      ENGINES.k20.vtecAmt = saved; return out;
    });
    expect(r.on.hi / r.off.hi, 'jasność przy 7600 obr. z VTEC / bez VTEC').toBeGreaterThan(1.08);
    expect(Math.abs(Math.log(r.on.lo / r.off.lo)), 'poniżej progu VTEC brzmienie jest takie samo').toBeLessThan(.03);
  });
});

test.describe('wybór brzmień w interfejsie', () => {
  test('zakładka Brzmienie: wybór wariantu zapisuje się w projekcie i przeżywa odświeżenie', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="sound"]');
    const pick = (group, name) => page.getByRole('radiogroup', { name: group, exact: true }).getByRole('radio', { name, exact: true }).click();
    await pick('Kick', 'Twardy'); await pick('Snare', 'Trap'); await pick('Hi-hat', 'Metaliczny'); await pick('Rodzaj 808', 'Reese'); await pick('Rodzaj cowbella', 'Dzwonek');
    await pick('Rodzaj leadu', 'Krzyk'); await pick('Rodzaj klawiszy', 'E-piano'); await pick('Akord', 'Septakord'); await pick('Rodzaj głosu', 'Chop');
    const P = await proj(page);
    expect(P.kit.kick).toBe('hard'); expect(P.kit.snare).toBe('trap'); expect(P.kit.hat).toBe('metal'); expect(P.bassType).toBe('reese'); expect(P.cowType).toBe('bell');
    expect(P.leadType).toBe('scream'); expect(P.keysType).toBe('epiano'); expect(P.chord).toBe('seventh'); expect(P.voxType).toBe('chop');
    await page.reload(); await page.waitForFunction(() => window.__studio && document.querySelector('.clip'));
    const Q = await proj(page); expect(Q.kit.kick).toBe('hard'); expect(Q.leadType).toBe('scream'); expect(Q.voxType).toBe('chop');
  });

  test('wybrane brzmienie dociera do dźwięku: inny kick = inny renderowany sygnał', async ({ page }) => {
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, k = async name => { const a = await S.renderVoice((G, t) => S.V.kick(G, t, 1), { secs: .6, patch: p => { p.kit.kick = name; } }); let e = 0; for (const x of a) e += x * x; return Math.sqrt(e / a.length); };
      return { a: await k('classic'), b: await k('deep') };
    });
    expect(Math.abs(Math.log(r.a / r.b))).toBeGreaterThan(.05);
  });

  test('zakładka Silnik: lista grupuje silniki, zmiana gra przejazd, pady efektów nie psują strony', async ({ page }) => {
    const errors = await openApp(page);
    await page.click('.tab[data-tab="eng"]');
    await expect(page.locator('#engSel optgroup')).toHaveCount(4);
    expect(await page.locator('#engSel option').count()).toBeGreaterThanOrEqual(32);
    await page.selectOption('#engSel', 'k20'); expect((await proj(page)).engine).toBe('k20');
    await expect(page.locator('.engnote')).toContainText('krzywek');
    for (const id of ['shift', 'burble', 'chirp', 'flutter', 'burnout', 'handbrake', 'start', 'passby']) await page.locator(`#pad-${id}`).click();
    await page.keyboard.press('g'); await page.keyboard.press('i');
    await page.waitForTimeout(300);
    expect(errors, errors.join('\n')).toEqual([]);
  });

  test('sekcja: scena auta i przejścia zapisują się, a wybór włącza odpowiednią warstwę', async ({ page }) => {
    await openApp(page);
    await page.locator('.sec[data-i="2"]').click();                         // Drop 1 (auto wyłączone)
    await page.click('.tab[data-tab="sec"]');
    expect((await proj(page)).sections[2].layers.car).toBe(0);
    await page.selectOption('#iCar', 'drift');
    let P = await proj(page); expect(P.sections[2].car).toBe('drift'); expect(P.sections[2].layers.car).toBe(1);
    await page.selectOption('#iFxIn', 'impact'); await page.selectOption('#iFxOut', 'roll');
    P = await proj(page); expect(P.sections[2].fxIn).toBe('impact'); expect(P.sections[2].fxOut).toBe('roll'); expect(P.sections[2].layers.fx).toBe(1);
    await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z');
    P = await proj(page); expect(P.sections[2].car).toBe('auto');
  });

  test('nowe zakładki wzorów: Efekty auta (siatka) oraz Lead, Klawisze i Wokal (piano roll)', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="carfx"]');
    await page.locator('.sq-c[data-k="burble"][data-i="3"]').click(); await page.locator('.sq-c[data-k="shift"][data-i="0"]').click();
    let P = await proj(page); expect(P.patterns[0].burble[3]).toBe(1); expect(P.patterns[0].shift[0]).toBe(1);
    for (const key of ['lead', 'keys', 'vox']) {
      await page.click(`.tab[data-tab="${key}"]`);
      const cv = page.locator('.pr-grid canvas'); await expect(cv).toBeVisible();
      const box = await cv.boundingBox(); await page.mouse.click(box.x + 10, box.y + 10);
      P = await proj(page); expect(P.patterns[0][key].some(v => v !== null), `${key} dostał nutę`).toBe(true);
    }
  });

  test('zakładka Sekwencer ma osiem rzędów, a mikser dziewięć ścieżek i master', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('.sq-row[role="group"]')).toHaveCount(8);
    await expect(page.locator('.strip')).toHaveCount(10);
    await expect(page.locator('.lane')).toHaveCount(9);
  });
});

test.describe('pełny utwór', () => {
  test('preset „full track": wszystkie ścieżki, a dodatkowe warstwy realnie zmieniają miks', async ({ page }) => {
    test.setTimeout(240000);
    await openApp(page);
    await page.evaluate(() => { window.applyPreset('Neon AE86 – full track (142)'); });
    const P = await proj(page);
    expect(P.patterns.map(p => p.id)).toEqual(['A', 'B']);
    for (const k of ['lead', 'keys', 'vox', 'fx', 'car', 'drums', 'bass', 'cow', 'atm']) expect(P.sections.some(s => s.layers[k]), 'warstwa ' + k).toBe(true);
    expect(P.kit.snare).toBe('snap'); expect(P.engine).toBe('ae86'); expect(P.leadType).toBe('bell');
    /* skrócony utwór: 1 takt intro + 2 takty dropu, wszystkie warstwy; potem to samo bez nowych ścieżek */
    const r = await page.evaluate(async () => {
      const S = window.__studio, base = structuredClone(S.P);
      base.sections = [{ ...base.sections[0], bars: 1 }, { ...base.sections[2], bars: 2 }];
      const rms = async mut => { const p = structuredClone(base); mut(p); const buf = await S.renderBuffer(p, () => {}); const a = buf.getChannelData(0); let e = 0, bad = 0; for (let i = 0; i < a.length; i += 2) { if (!Number.isFinite(a[i])) bad++; else e += a[i] * a[i]; } return { rms: Math.sqrt(e / (a.length / 2)), bad, sec: buf.length / buf.sampleRate }; };
      const withAll = await rms(() => {});
      const noNew = await rms(p => p.sections.forEach(s => { for (const k of ['lead', 'keys', 'vox', 'fx']) s.layers[k] = 0; }));
      const onlyNew = await rms(p => p.sections.forEach(s => { for (const k of ['drums', 'bass', 'cow', 'car', 'atm']) s.layers[k] = 0; }));
      return { withAll, noNew, onlyNew };
    });
    expect(r.withAll.bad).toBe(0); expect(r.noNew.bad).toBe(0); expect(r.onlyNew.bad).toBe(0);
    expect(r.onlyNew.rms, 'same nowe ścieżki są słyszalne').toBeGreaterThan(.01);
    expect(r.withAll.rms, 'nowe ścieżki zmieniają miks').not.toBeCloseTo(r.noNew.rms, 3);
    expect(r.withAll.rms).toBeLessThan(.8);
  });

  test('stary projekt (v3, bez nowych pól) otwiera się i brzmi bez nowych warstw', async ({ page }) => {
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, v3 = structuredClone(S.P); v3.ver = 3;
      for (const p of v3.patterns) for (const k of ['snare', 'rim', 'shaker', 'perc', 'blow', 'burble', 'chirp', 'shift', 'lead', 'keys', 'vox']) delete p[k];
      for (const s of v3.sections) { delete s.car; delete s.fxIn; delete s.fxOut; for (const k of ['lead', 'keys', 'vox', 'fx']) delete s.layers[k]; }
      delete v3.kit; delete v3.cowType;
      const n = normalize(v3); S.P.sections = n.sections.slice(0, 2).map(x => ({ ...x, bars: 1 }));
      const buf = await S.renderBuffer({ ...structuredClone(n), sections: S.P.sections }, () => {}); const a = buf.getChannelData(0); let e = 0, bad = 0; for (let i = 0; i < a.length; i += 2) { if (!Number.isFinite(a[i])) bad++; else e += a[i] * a[i]; }
      return { bad, rms: Math.sqrt(e / (a.length / 2)), ver: n.ver, lead: n.patterns[0].lead.every(v => v === null) };
    });
    expect(r.ver).toBe(4); expect(r.bad).toBe(0); expect(r.lead).toBe(true); expect(r.rms).toBeGreaterThan(.005);
  });
});

test.describe('ikona', () => {
  test('manifest, favicon i ikony PNG istnieją i mają właściwe wymiary', async ({ page, request }) => {
    await openApp(page);
    const mf = await (await request.get('/manifest.webmanifest')).json();
    for (const ic of mf.icons) {
      const res = await request.get('/' + ic.src); expect(res.ok(), ic.src).toBe(true);
      const buf = await res.body(); expect(buf.readUInt32BE(16), ic.src + ' szerokość').toBe(parseInt(ic.sizes)); expect(buf.readUInt32BE(20), ic.src + ' wysokość').toBe(parseInt(ic.sizes));
    }
    expect((await request.get('/apple-touch-icon.png')).ok()).toBe(true);
    const svg = await (await request.get('/icon.svg')).text(); expect(svg).toContain('<svg');
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('#brand svg')).toBeVisible();
  });
});

test.describe('biblioteka aut (v6)', () => {
  const VOICES = {
    heeltoe: (G, t) => V.heeltoe(G, t), horn: (G, t) => V.horn(G, t, .6), siren: (G, t) => V.siren(G, t, 2), nitro: (G, t) => V.nitro(G, t),
    antilag: (G, t) => V.antilag(G, t, 1), door: (G, t) => V.door(G, t), gearwhine: (G, t) => V.gearwhine(G, t, 2),
  };
  test('nowe efekty auta: każdy renderuje się do słyszalnego, skończonego i nieprzesterowanego dźwięku', async ({ page }) => {
    await openApp(page);
    const res = await page.evaluate(async src => {
      const out = {};
      for (const [k, code] of Object.entries(src)) out[k] = await window.__studio.renderVoice(eval(code), { secs: 3 });
      return out;
    }, Object.fromEntries(Object.entries(VOICES).map(([k, f]) => [k, f.toString()])));
    for (const [k, a] of Object.entries(res)) { const st = stats(a); expect(st.bad, k).toBe(0); expect(st.rms, k + ' słyszalny').toBeGreaterThan(.004); expect(st.pk, k + ' bez przesterowania').toBeLessThan(1.05); }
  });

  test('nowe sceny: ogranicznik, launch control, redukcje i bączek renderują się poprawnie, a ogranicznik pulsuje', async ({ page }) => {
    await openApp(page);
    const res = await page.evaluate(async () => {
      const S = window.__studio, out = {};
      for (const car of ['limiter', 'launch', 'downshift', 'donut', 'cruise']) out[car] = await S.renderVoice((G, t) => { playCarScene(G, t, { kind: 'drop', bars: 2, car, layers: {}, fxIn: 'none', fxOut: 'none' }); }, { secs: 4.5, patch: p => { p.bpm = 150; p.engine = 'rb26'; } });
      return out;
    });
    const cv = a => { const w = Math.floor(44100 * .01), v = []; for (let i = Math.floor(44100 * .3); i + w < Math.min(a.length, 44100 * 3); i += w) { let e = 0; for (let j = 0; j < w; j++) e += a[i + j] * a[i + j]; v.push(Math.sqrt(e / w)); } const m = v.reduce((x, y) => x + y, 0) / v.length; return Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length) / m; };
    for (const [k, a] of Object.entries(res)) { const st = stats(a); expect(st.bad, k).toBe(0); expect(st.rms, k).toBeGreaterThan(.02); expect(st.pk, k).toBeLessThan(1.05); }
    expect(cv(res.limiter), 'ogranicznik pulsuje mocniej niż spokojna jazda').toBeGreaterThan(cv(res.cruise) * 1.5);
  });

  test('Hellcat: wycie kompresora jaśnieje wraz z gazem, a silnik bez kompresora jest ciemniejszy', async ({ page }) => {
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, saved = ENGINES.hellcat.sc;
      const br = a => { let e = 0, d = 0; for (let i = 1; i < a.length; i++) { e += a[i] * a[i]; const x = a[i] - a[i - 1]; d += x * x; } return d / e; };
      const at = async () => br(await S.renderVoice((G, t) => { const E = makeEngine(G); engineSchedule(E, t, 1, () => ({ rpm: 6500, amp: .9, thr: 1 })); E.start(t); E.stop(t + 1.1); }, { secs: 1.4, patch: p => { p.engine = 'hellcat'; } }));
      const out = { on: await at() }; ENGINES.hellcat.sc = 0; out.off = await at(); ENGINES.hellcat.sc = saved; return out;
    });
    expect(r.on / r.off, 'jasność z kompresorem / bez').toBeGreaterThan(1.05);
  });

  test('zakładka Silnik: 24 pady, klawisze L A T Y N E X Q M grają, a scena z listy sekcji zapisuje się', async ({ page }) => {
    const errors = await openApp(page);
    await page.click('.tab[data-tab="eng"]');
    await expect(page.locator('.pad')).toHaveCount(24);
    expect(await page.locator('#engSel option').count()).toBeGreaterThanOrEqual(32);
    for (const id of ['limiter', 'launch', 'downshift', 'donut', 'horn', 'siren', 'nitro', 'door', 'gearwhine']) await expect(page.locator(`#pad-${id}`)).toBeVisible();
    for (const k of ['l', 'a', 't', 'y', 'n', 'e', 'x', 'q', 'm']) { await page.keyboard.press(k); await page.waitForTimeout(40); }
    for (const id of ['hemi', 'w16', 'f12']) { await page.selectOption('#engSel', id); expect((await proj(page)).engine).toBe(id); }
    await page.locator('#pad-horn').click(); await page.locator('#pad-door').click();
    await page.locator('.sec[data-i="2"]').click(); await page.click('.tab[data-tab="sec"]');
    expect(await page.locator('#iCar option').count()).toBe(11);
    await page.selectOption('#iCar', 'limiter');
    const P = await proj(page); expect(P.sections[2].car).toBe('limiter'); expect(P.sections[2].layers.car).toBe(1);
    await page.waitForTimeout(300);
    expect(errors, errors.join('\n')).toEqual([]);
  });

  test('układ: przy 24 padach zakładka Silnik mieści się na telefonie i w angielskim bez poziomego przewijania', async ({ page }) => {
    await openApp(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('.tab[data-tab="eng"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'brak poziomego przewijania (PL)').toBe(true);
    await page.evaluate(() => window.__studio.changeLang('en'));
    await page.click('.tab[data-tab="eng"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'brak poziomego przewijania (EN)').toBe(true);
    await expect(page.locator('#pad-gearwhine')).toContainText('Gear whine');
  });
});
