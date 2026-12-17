'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, proj } = require('./helpers');

test.describe('biblioteki wzorów nut', () => {
  const TABS = { cow: ['Wzór cowbella', 14], lead: ['Wzór leadu', 10], keys: ['Wzór klawiszy', 8], vox: ['Wzór wokalu', 8] };
  for (const [key, [label, count]] of Object.entries(TABS)) {
    test(`zakładka ${key}: lista ${count} wzorów w trzech grupach, wybór wypełnia rząd i nie rusza reszty, Cofnij przywraca`, async ({ page }) => {
      const errors = await openApp(page);
      await page.click(`.tab[data-tab="${key}"]`);
      const sel = page.locator(`.patbar select[aria-label="${label}"]`);
      await expect(sel).toBeVisible();
      expect(await sel.locator('option[value]:not([value=""])').count()).toBe(count);
      expect(await sel.locator('optgroup').count()).toBe(3);
      const before = (await proj(page)).patterns[0];
      const id = await sel.locator('option[value]:not([value=""])').first().getAttribute('value');
      await sel.selectOption(id);
      const after = (await proj(page)).patterns[0];
      expect(after[key].filter(n => n !== null).length).toBeGreaterThanOrEqual(2);
      for (const other of ['kick', 'bass', 'cow', 'lead', 'keys', 'vox'].filter(k => k !== key)) expect(after[other], other).toEqual(before[other]);
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await page.keyboard.press('Control+z');
      expect((await proj(page)).patterns[0][key]).toEqual(before[key]);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('rolle hi-hatów', () => {
  test('tryb rolli: klik przełącza ×2, ×3, ×4, ×6 i wyłączenie, R robi to samo z klawiatury, wyłączenie kroku kasuje roll', async ({ page }) => {
    const errors = await openApp(page);
    await page.getByRole('button', { name: 'Rolle hi-hatów' }).click();
    const cell = page.locator('.sq-c[data-k="hat"][data-i="1"]');           // krok 2 hi-hata (w domyślnym wzorze zagrany)
    const roll = async () => (await proj(page)).patterns[0].hatR[1];
    for (const want of [2, 3, 4, 6, 0]) { await cell.click(); expect(await roll()).toBe(want); }
    await cell.click(); expect(await roll()).toBe(2);
    await expect(cell).toHaveAttribute('data-rt', '×2');
    await expect(cell).toHaveAttribute('aria-label', /roll ×2/);
    await page.getByRole('button', { name: 'Rolle hi-hatów' }).click();     // wyjście z trybu
    await cell.focus(); await page.keyboard.press('r'); expect(await roll()).toBe(3);
    await page.keyboard.press('Space');                                        // zwykły przełącznik kroku wyłącza hi-hat
    expect((await proj(page)).patterns[0].hat[1]).toBe(0); expect(await roll()).toBe(0);
    await expect(cell).not.toHaveAttribute('data-rt', /.+/);
    await page.keyboard.press('Control+z');                                    // zignorowane w polu, więc blur i cofnięcie
    expect(errors).toEqual([]);
  });

  test('wzór perkusji z rollami ustawia je w siatce, a roll na pustym kroku włącza hi-hat', async ({ page }) => {
    await openApp(page);
    await page.locator('.patbar select[aria-label="Wzór perkusji"]').selectOption('traproll');
    const P = (await proj(page)).patterns[0];
    expect(P.hatR.filter(v => v > 0).length).toBeGreaterThanOrEqual(4);
    expect(P.hatR.every((v, i) => v === 0 || P.hat[i] > 0)).toBe(true);
    await expect(page.locator('.sq-c.rt').first()).toHaveAttribute('data-rt', /×[2346]/);
    await page.locator('.sq-c[data-k="hat"][data-i="1"]').click();            // zwykły tryb: wyłącz krok
    await page.getByRole('button', { name: 'Rolle hi-hatów' }).click();
    await page.locator('.sq-c[data-k="hat"][data-i="1"]').click();            // tryb rolli na pustym kroku: włącza hi-hat z rollem ×2
    const q = (await proj(page)).patterns[0]; expect(q.hat[1]).toBeGreaterThan(0); expect(q.hatR[1]).toBe(2);
  });

  test('roll realnie zagęszcza hi-haty w renderze offline (więcej początków dźwięku)', async ({ page }) => {
    test.setTimeout(120000);
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, base = structuredClone(S.P), pat = base.patterns[0];
      for (const k of ['kick', 'snare', 'clap', 'ohat', 'rim', 'shaker', 'perc']) pat[k] = pat[k].map(() => 0);
      pat.hat = pat.hat.map(() => 1); pat.hatR = pat.hatR.map(() => 0);
      base.sections = [{ ...base.sections[2], bars: 2, pattern: pat.id, layers: { drums: 1, bass: 0, cow: 0, lead: 0, keys: 0, vox: 0, fx: 0, car: 0, atm: 0 } }];
      base.hatRoll = false;
      /* początki dźwięku: energia w oknach 2 ms, nowy początek gdy okno jest dużo głośniejsze od średniej z poprzednich 12 ms */
      const onsets = a => {
        const w = 96, n = Math.floor(a.length / w), e = new Float64Array(n); let bad = 0;
        for (let i = 0; i < n; i++) { let x = 0; for (let j = 0; j < w; j++) { const v = a[i * w + j]; if (!Number.isFinite(v)) { bad++; continue; } x += v * v; } e[i] = x / w; }
        let c = 0, last = -99; for (let i = 6; i < n; i++) { let m = 0; for (let k = 1; k <= 6; k++) m += e[i - k]; m /= 6; if (e[i] > 3 * m + 1e-7 && i - last > 3) { c++; last = i; } }
        return { c, bad };
      };
      const run = async rollN => { const p = structuredClone(base); p.patterns[0].hatR = p.patterns[0].hatR.map(() => rollN); const buf = await S.renderBuffer(p, () => {}); return onsets(buf.getChannelData(0)); };
      return { plain: await run(0), rolled: await run(4) };
    });
    expect(r.plain.bad).toBe(0); expect(r.rolled.bad).toBe(0);
    expect(r.plain.c, 'zwykłe hi-haty mają początki dźwięku').toBeGreaterThan(10);
    expect(r.rolled.c, 'roll ×4 daje wyraźnie więcej początków dźwięku').toBeGreaterThan(r.plain.c * 1.5);
  });
});

test.describe('przycisk Styl', () => {
  test('lista 14 stylów w trzech grupach, wybór ustawia tempo, skalę, silnik i wzory, Cofnij przywraca projekt', async ({ page }) => {
    const errors = await openApp(page);
    const sel = page.locator('#styleSel');
    await expect(sel).toBeVisible();
    expect(await sel.locator('option[value]:not([value=""])').count()).toBe(14);
    expect(await sel.locator('optgroup').count()).toBe(3);
    const before = await proj(page);
    await sel.selectOption('boombap');
    const P = await proj(page);
    expect(P.bpm).toBe(90); expect(P.engine).toBe('ls3'); expect(P.scale).toBe('minor'); expect(P.bassType).toBe('sub'); expect(P.kit.kick).toBe('soft');
    await expect(page.locator('#bpm')).toHaveValue('90');
    for (const p of P.patterns) for (const k of ['cow', 'lead', 'keys', 'vox']) expect(p[k].some(n => n !== null), k).toBe(true);
    expect(P.sections.filter(s => s.kind === 'drop').every(s => s.layers.lead && s.layers.keys && s.layers.vox)).toBe(true);
    await expect(sel).toHaveValue('');                                         // po zastosowaniu wraca do „Wybierz…"
    await expect(page.locator('#flash, .flash, [role="status"]').filter({ hasText: 'Zastosowano styl: Boom bap' }).first()).toBeVisible();
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('Control+z');
    const back = await proj(page);
    expect(back.bpm).toBe(before.bpm); expect(back.engine).toBe(before.engine); expect(back.patterns[0].kick).toEqual(before.patterns[0].kick);
    expect(errors).toEqual([]);
  });

  test('styl po angielsku i na telefonie nie psuje układu (pole Style widoczne, brak przewijania poziomego)', async ({ page }) => {
    await openApp(page, { lang: 'en' });
    await expect(page.locator('#styleSel')).toHaveAttribute('aria-label', 'Style');
    await expect(page.locator('#styleSel option', { hasText: 'Classic drift (140)' })).toHaveCount(1);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });

  test('każdy styl renderuje się do słyszalnego, skończonego sygnału bez przesteru', async ({ page }) => {
    test.setTimeout(300000);
    await openApp(page);
    const res = await page.evaluate(async () => {
      const S = window.__studio, ids = [...document.querySelectorAll('#styleSel option[value]:not([value=""])')].map(o => o.value), out = [];
      const base = structuredClone(S.P);
      for (const id of ids) {
        const sel = document.querySelector('#styleSel'); sel.value = id; sel.dispatchEvent(new Event('change', { bubbles: true }));
        const p = structuredClone(S.P);
        p.sections = [{ ...p.sections.find(s => s.kind === 'drop'), bars: 1 }];
        const buf = await S.renderBuffer(p, () => {}), a = buf.getChannelData(0); let e = 0, pk = 0, bad = 0;
        for (let i = 0; i < a.length; i += 2) { const x = a[i]; if (!Number.isFinite(x)) { bad++; continue; } e += x * x; pk = Math.max(pk, Math.abs(x)); }
        out.push({ id, rms: Math.sqrt(e / (a.length / 2)), pk, bad });
      }
      S.P.patterns = base.patterns;
      return out;
    });
    expect(res.length).toBe(14);
    for (const r of res) { expect(r.bad, r.id).toBe(0); expect(r.rms, r.id + ' słyszalny').toBeGreaterThan(.01); expect(r.rms, r.id + ' bez przesteru').toBeLessThan(.8); }
  });
});
