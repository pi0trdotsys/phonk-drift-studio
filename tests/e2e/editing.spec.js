'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, shortProject, proj, menu } = require('./helpers');

const secBox = (page, i) => page.locator(`.sec[data-i="${i}"]`).boundingBox();
const pat0 = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__studio.P.patterns[0])));

test.describe('wzory i sekwencer', () => {
  test('+ tworzy nowy wzór dla zaznaczonej sekcji, a edycja nie rusza wzoru A', async ({ page }) => {
    await openApp(page);
    await page.locator('.sec[data-i="2"]').click();                      // Drop 1
    await page.locator('.chip.add').click();
    let P = await proj(page);
    expect(P.patterns.map(p => p.id)).toEqual(['A', 'B']); expect(P.sections[2].pattern).toBe('B'); expect(P.sections[5].pattern).toBe('A');
    await page.locator('.sq-c[data-k="kick"][data-i="1"]').click();
    P = await proj(page);
    expect(P.patterns[1].kick[1]).toBe(1); expect(P.patterns[0].kick[1]).toBe(0);
    await expect(page.locator('.pused')).toContainText('Drop 1');
    await page.locator('.chip', { hasText: 'A' }).first().click();       // przypisz A z powrotem
    expect((await proj(page)).sections[2].pattern).toBe('A');
    await page.keyboard.press('Control+z'); expect((await proj(page)).sections[2].pattern).toBe('B');
  });

  test('długość wzoru 1/2/4/8 taktów, strony po 2 takty i usuwanie wzoru', async ({ page }) => {
    await openApp(page);
    await page.locator('.patbar select').first().selectOption('8');
    let p = await pat0(page); expect(p.bars).toBe(8); expect(p.kick).toHaveLength(128);
    await expect(page.locator('.pager')).toContainText('Strona 1 z 4');
    await page.locator('.pager button').last().click();
    await expect(page.locator('.pager')).toContainText('Strona 2 z 4');
    await page.locator('.sq-c[data-k="clap"][data-i="0"]').click();         // takt 3, krok 1
    p = await pat0(page); expect(p.clap[32]).toBe(1);
    await page.locator('.patbar select').first().selectOption('1');
    p = await pat0(page); expect(p.bars).toBe(1); expect(p.kick).toHaveLength(16);
    await expect(page.locator('.pager')).toHaveCount(0);
    await expect(page.locator('.sq-c[data-k="kick"]')).toHaveCount(16);
    await page.locator('.chip.add').click();
    await page.getByRole('button', { name: 'Usuń wzór' }).click();
    expect((await proj(page)).patterns).toHaveLength(1);
  });

  test('wzór 4-taktowy gra w sekcji: indeks kroku liczony modulo długość (render)', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, p = structuredClone(S.P);
      p.patterns = [(() => { const e = randomPattern(1, 'phrygian', 4, 'A'); for (const k of ['kick', 'clap', 'hat', 'ohat', 'bass', 'cow']) e[k] = e[k].map(v => (k === 'bass' || k === 'cow' ? null : 0)); e.bass[0] = 0; e.bass[48] = 0; return e; })()];
      p.sections = [{ name: null, kind: 'drop', bars: 4, pattern: 'A', layers: { drums: 0, bass: 1, cow: 0, car: 0, atm: 0 } }];
      p.fill = false; const buf = await S.renderBuffer(normalize(p)), d = buf.getChannelData(0), bar = 4 * 60 / p.bpm;
      const rms = (a, b) => { let s = 0, n = 0; for (let i = Math.floor(a * buf.sampleRate); i < Math.floor(b * buf.sampleRate); i++) { s += d[i] * d[i]; n++; } return Math.sqrt(s / n); };
      return [rms(0, .3), rms(bar, bar + .3), rms(2 * bar, 2 * bar + .3), rms(3 * bar, 3 * bar + .3)];
    });
    expect(r[0]).toBeGreaterThan(.02); expect(r[3]).toBeGreaterThan(.02);     // nuta w takcie 1 i w takcie 4
    expect(r[1]).toBeLessThan(r[0] / 4); expect(r[2]).toBeLessThan(r[0] / 4);    // takty 2 i 3 puste
  });

  test('głośność kroków: tryb głośności (przycisk i klawisz V) przełącza 100% → 65% → 35% → wyłączony', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: 'Głośność kroków' }).click();
    const cell = page.locator('.sq-c[data-k="hat"][data-i="1"]');           // hat jest już na 100%
    const v = () => page.evaluate(() => window.__studio.P.patterns[0].hat[1]);
    expect(await v()).toBe(1);
    await cell.click(); expect(await v()).toBe(.65);
    await cell.click(); expect(await v()).toBe(.35);
    await cell.click(); expect(await v()).toBe(0);
    await cell.click(); expect(await v()).toBe(1);
    await expect(cell).toHaveAttribute('aria-label', /włączony/);
    await cell.click(); await expect(cell).toHaveAttribute('aria-label', /głośność 65%/);
    await page.evaluate(() => document.activeElement.blur());
    await page.keyboard.press('v'); await expect(page.locator('.sq-side .btn').first()).toHaveAttribute('aria-pressed', 'false');   // V poza siatką wyłącza tryb
  });

  test('malowanie przeciągnięciem po krokach (mysz) i cofanie jednym Ctrl+Z', async ({ page }) => {
    await openApp(page);
    const a = await page.locator('.sq-c[data-k="ohat"][data-i="1"]').boundingBox(), b = await page.locator('.sq-c[data-k="ohat"][data-i="6"]').boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
    const p = await pat0(page); expect(p.ohat.slice(1, 7)).toEqual([1, 1, 1, 1, 1, 1]);
    await page.keyboard.press('Control+z');
    expect((await pat0(page)).ohat.slice(1, 7)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  test('swing i humanizacja: knoby zapisują wartości w projekcie', async ({ page }) => {
    await openApp(page);
    const sw = page.locator('#kn-swing'); await sw.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
    expect((await proj(page)).swing).toBeGreaterThan(5);
    await page.locator('#kn-human').focus(); await page.keyboard.press('End'); expect((await proj(page)).humanize).toBe(100);
    await sw.dblclick(); expect((await proj(page)).swing).toBe(0);
  });
});

test.describe('klawiatura', () => {
  test('sekwencer: strzałki poruszają fokusem, Spacja przełącza krok, V zmienia głośność, spacja nie startuje odtwarzania', async ({ page }) => {
    await openApp(page);
    await page.locator('.sq-c[data-k="kick"][data-i="0"]').focus();
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');   // kick → snare → clap
    await expect(page.locator('.sq-c[data-k="clap"][data-i="2"]')).toBeFocused();
    await page.keyboard.press('Space');
    expect((await pat0(page)).clap[2]).toBe(1);
    await page.keyboard.press('v');
    expect((await pat0(page)).clap[2]).toBe(.65);
    await page.keyboard.press('Space'); expect((await pat0(page)).clap[2]).toBe(0);
    await expect(page.locator('#btnPlay')).not.toHaveClass(/on/);
    await page.keyboard.press('End'); await expect(page.locator('.sq-c[data-k="clap"][data-i="31"]')).toBeFocused();
    await page.keyboard.press('Home'); await expect(page.locator('.sq-c[data-k="clap"][data-i="0"]')).toBeFocused();
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
    await expect(page.locator('.sq-c[data-k="kick"][data-i="0"]')).toBeFocused();
    const tabbable = await page.locator('.sq-c[tabindex="0"]').count(); expect(tabbable).toBe(1);   // roving tabindex
  });

  test('piano roll: kursor strzałkami, Spacja dodaje i usuwa nutę, komunikat dla czytnika ekranu', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="bass"]');
    const cv = page.locator('.pr-grid canvas'); await cv.focus();
    await expect(page.locator('#live')).toContainText('Piano roll');
    for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');   // krok 3, wiersz prymy (F)
    await page.keyboard.press('Space');
    expect((await pat0(page)).bass[2]).toBe(0);
    await expect(page.locator('#live')).toContainText('Dodano F, takt 1, krok 3');
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('Space');
    expect((await pat0(page)).bass[2]).toBe(1);                             // wiersz nad prymą = F#
    await page.keyboard.press('Space'); expect((await pat0(page)).bass[2]).toBeNull();
    await page.keyboard.press('End'); await page.keyboard.press('Space'); expect((await pat0(page)).bass[31]).toBe(1);
    await expect(cv).toHaveAttribute('role', 'application');
  });

  test('skala: zmiana przyciąga istniejące nuty, piano roll pokazuje inne wiersze', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="bass"]');
    await expect(page.locator('.pr-key')).toHaveCount(7);
    await page.locator('.patbar select').nth(1).selectOption('pentatonic');
    await expect(page.locator('.pr-key')).toHaveCount(await page.evaluate(() => scaleRows('pentatonic', 'bass').length));
    const P = await proj(page); const rows = await page.evaluate(() => scaleRows('pentatonic', 'bass'));
    expect(P.scale).toBe('pentatonic');
    for (const n of P.patterns[0].bass) if (n !== null) expect(rows).toContain(n);
    await page.keyboard.press('Control+z'); expect((await proj(page)).scale).toBe('phrygian');
  });

  test('zakładki: strzałki przełączają zakładki, a menu obsługuje klawiaturę', async ({ page }) => {
    await openApp(page);
    await page.locator('.tab[data-tab="seq"]').focus(); await page.keyboard.press('ArrowRight');
    await expect(page.locator('.tab[data-tab="carfx"]')).toHaveClass(/on/); await expect(page.locator('.tab[data-tab="carfx"]')).toBeFocused();
    await page.locator('.mn > button').first().focus(); await page.keyboard.press('ArrowDown');
    await expect(page.locator('.mn.open')).toHaveCount(1); await expect(page.locator('.mn.open .dd button').first()).toBeFocused();
    await page.keyboard.press('Escape'); await expect(page.locator('.mn.open')).toHaveCount(0);
  });
});

test.describe('sekcje: kopiuj/wklej, kolejność, pętla, zoom', () => {
  test('Ctrl+C / Ctrl+V / Ctrl+D / Delete na zaznaczonej sekcji', async ({ page }) => {
    await openApp(page);
    await page.locator('.sec[data-i="2"]').click();
    await page.keyboard.press('Control+c'); await expect(page.locator('#msg')).toContainText('Skopiowano sekcję „Drop 1"');
    await page.keyboard.press('Control+v');
    let P = await proj(page); expect(P.sections).toHaveLength(8); expect(P.sections[3].kind).toBe('drop'); expect(P.sections[3].bars).toBe(8);
    await expect(page.locator('.sec.sel')).toHaveAttribute('data-i', '3');
    P.sections[3].layers.cow = 0;                                           // wklejona kopia jest niezależna od oryginału
    await page.keyboard.press('Control+d'); expect((await proj(page)).sections).toHaveLength(9);
    await page.keyboard.press('Delete'); expect((await proj(page)).sections).toHaveLength(8);
    await page.keyboard.press('Control+z'); expect((await proj(page)).sections).toHaveLength(9);
    await menu(page, 'Edycja', 'Usuń sekcję'); expect((await proj(page)).sections).toHaveLength(8);
  });

  test('wklejanie przy pustym schowku i usuwanie ostatniej sekcji są bezpieczne', async ({ page }) => {
    await openApp(page);
    await page.locator('.sec[data-i="0"]').click(); await page.keyboard.press('Control+v');
    await expect(page.locator('#msg')).toContainText('Schowek sekcji jest pusty'); expect((await proj(page)).sections).toHaveLength(7);
    await page.evaluate(() => { const P = window.__studio.P; P.sections.splice(1); window.__studio.refreshAll(); });
    await page.locator('.sec[data-i="0"]').click(); await page.keyboard.press('Delete');
    await expect(page.locator('#msg')).toContainText('co najmniej jedną sekcję'); expect((await proj(page)).sections).toHaveLength(1);
  });

  test('Alt+strzałki zmieniają kolejność sekcji (alternatywa dla przeciągania)', async ({ page }) => {
    await openApp(page);
    await page.locator('.sec[data-i="1"]').click();                         // Build-up
    await page.keyboard.press('Alt+ArrowRight');
    let P = await proj(page); expect(P.sections.map(s => s.kind).slice(0, 3)).toEqual(['intro', 'drop', 'build']);
    await expect(page.locator('.sec.sel')).toHaveAttribute('data-i', '2'); await expect(page.locator('.sec.sel')).toBeFocused();
    await page.keyboard.press('Alt+ArrowLeft'); await page.keyboard.press('Alt+ArrowLeft'); await page.keyboard.press('Alt+ArrowLeft');
    P = await proj(page); expect(P.sections[0].kind).toBe('build'); expect(P.sections.map(s => s.kind)).toHaveLength(7);
    await expect(page.locator('#live')).toContainText('pozycji 1 z 7');
  });

  test('przeciąganie myszą zmienia kolejność sekcji, krótkie kliknięcie tylko zaznacza', async ({ page }) => {
    await openApp(page);
    const a = await secBox(page, 1), c = await secBox(page, 3);             // Build-up (4) przeciągamy za Przerwę (index 3)
    await page.mouse.move(a.x + 20, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(c.x + c.width - 10, a.y + a.height / 2, { steps: 12 });
    await expect(page.locator('.dropmark')).toBeVisible();
    await page.mouse.up();
    const P = await proj(page);
    expect(P.sections.map(s => s.kind)).toEqual(['intro', 'drop', 'break', 'build', 'build', 'drop', 'outro']);
    await expect(page.locator('.dropmark')).toBeHidden();
    const before = P.sections.map(s => s.kind).join();
    await page.locator('.sec[data-i="4"]').click();
    expect((await proj(page)).sections.map(s => s.kind).join()).toBe(before); await expect(page.locator('.sec.sel')).toHaveAttribute('data-i', '4');
  });

  test('przeciągnięcie dotykiem wymaga przytrzymania, krótki ruch nic nie przestawia', async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 1280, height: 900 } }), page = await ctx.newPage();
    await openApp(page);
    const drag = async (hold) => page.evaluate(async hold => {
      const el = document.querySelector('.sec[data-i="1"]'), r = el.getBoundingClientRect(), tgt = document.querySelector('.sec[data-i="3"]').getBoundingClientRect(), y = r.top + r.height / 2;
      const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1 }));
      ev('pointerdown', r.left + 20); await new Promise(res => setTimeout(res, hold));
      for (let i = 1; i <= 10; i++) { ev('pointermove', r.left + 20 + (tgt.right - 10 - r.left - 20) * i / 10); await new Promise(res => setTimeout(res, 16)); }
      ev('pointerup', tgt.right - 10);
    }, hold);
    await drag(20);                                                          // za krótko: przewijanie, nie przeciąganie
    expect((await proj(page)).sections.map(s => s.kind).join()).toBe('intro,build,drop,break,build,drop,outro');
    await drag(420);
    expect((await proj(page)).sections.map(s => s.kind).join()).toBe('intro,drop,break,build,build,drop,outro');
    await ctx.close();
  });

  test('zmiana długości sekcji prawym brzegiem, przyciągana do pełnych taktów', async ({ page }) => {
    await openApp(page);
    const g = await page.locator('.sec[data-i="0"] .grip').boundingBox(), z = await page.evaluate(() => window.__studio.zoom);
    await page.mouse.move(g.x + 4, g.y + 10); await page.mouse.down(); await page.mouse.move(g.x + 4 + z * 2.4, g.y + 10, { steps: 6 }); await page.mouse.up();
    expect((await proj(page)).sections[0].bars).toBe(6);
  });

  test('pętla: przeciągnięcie po linijce ustawia zakres, uchwyty go zmieniają, odtwarzanie krąży w zakresie', async ({ page }) => {
    await openApp(page);
    const ru = await page.locator('.ruler').boundingBox(), z = await page.evaluate(() => window.__studio.zoom);
    await page.mouse.move(ru.x + 8 * z + 4, ru.y + 10); await page.mouse.down();
    await page.mouse.move(ru.x + 10 * z + 4, ru.y + 10, { steps: 6 }); await page.mouse.up();
    let P = await proj(page); expect(P.loopRange).toEqual([8, 11]); expect(P.loop).toBe('range');
    await expect(page.locator('#loop')).toHaveValue('range'); await expect(page.locator('.lr-band.on')).toBeVisible();
    const h = await page.locator('.lr-h.r').boundingBox();
    await page.mouse.move(h.x + h.width / 2, h.y + 5); await page.mouse.down(); await page.mouse.move(h.x + h.width / 2 - z, h.y + 5, { steps: 5 }); await page.mouse.up();
    expect((await proj(page)).loopRange).toEqual([8, 10]);
    await page.locator('.lr-h.l').focus(); await page.keyboard.press('ArrowLeft');
    expect((await proj(page)).loopRange).toEqual([7, 10]);
    await page.fill('#bpm', '190'); await page.locator('#bpm').blur();
    await page.click('#btnPlay');
    await expect.poll(async () => +(await page.locator('#tBars').textContent()).slice(0, 3)).toBeGreaterThanOrEqual(8);
    const seen = new Set(); const t0 = Date.now();
    while (Date.now() - t0 < 6500) { seen.add(+(await page.locator('#tBars').textContent()).slice(0, 3)); await page.waitForTimeout(60); }
    await page.click('#btnStop');
    expect([...seen].filter(b => b < 8 || b > 10)).toEqual([]);              // nigdy poza taktami 8–10 (numeracja od 1)
    expect(seen.size).toBeGreaterThanOrEqual(3);
    await menu(page, 'Edycja', 'Usuń zakres pętli');
    P = await proj(page); expect(P.loopRange).toBeNull(); expect(P.loop).toBe('song'); await expect(page.locator('.lr-band')).toHaveCount(0);
  });

  test('klik na linijce zaczyna odtwarzanie od tego taktu', async ({ page }) => {
    await openApp(page);
    const ru = await page.locator('.ruler').boundingBox(), z = await page.evaluate(() => window.__studio.zoom);
    await page.mouse.click(ru.x + 16 * z + 3, ru.y + 10);
    await expect(page.locator('#btnPlay')).toHaveClass(/on/);
    await expect.poll(async () => +(await page.locator('#tBars').textContent()).slice(0, 3)).toBeGreaterThanOrEqual(17);
    await expect(page.locator('#tSec')).toHaveText('Przerwa'); await page.click('#btnStop');
  });

  test('Pętla na tej sekcji (menu) i tryb „Pętla: zakres" wymaga zakresu', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#loop option[value="range"]')).toBeDisabled();
    await page.locator('.sec[data-i="2"]').click(); await menu(page, 'Edycja', 'Pętla na tej sekcji');
    expect((await proj(page)).loopRange).toEqual([8, 16]); await expect(page.locator('#loop option[value="range"]')).toBeEnabled();
  });

  test('zoom: Ctrl + kółko przybliża wokół kursora, przyciski i „dopasuj" działają', async ({ page }) => {
    await openApp(page);
    const z0 = await page.evaluate(() => window.__studio.zoom), sc = await page.locator('#arrScroll').boundingBox();
    await page.mouse.move(sc.x + 300, sc.y + 60); await page.keyboard.down('Control'); await page.mouse.wheel(0, -300); await page.keyboard.up('Control');
    await expect.poll(() => page.evaluate(() => window.__studio.zoom)).toBeGreaterThan(z0 * 1.3);
    await page.keyboard.down('Control'); for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400); await page.keyboard.up('Control');
    await expect.poll(() => page.evaluate(() => window.__studio.zoom)).toBeGreaterThanOrEqual(6);
    expect(await page.evaluate(() => window.__studio.zoom)).toBeLessThan(10);
    await page.click('#zoomIn'); await expect.poll(() => page.evaluate(() => window.__studio.zoom)).toBeGreaterThan(7);
    await menu(page, 'Widok', 'Dopasuj do okna');
    await page.waitForTimeout(300);                                         // zoom stosuje się w następnej klatce: przewinięcie ma zostać 0 także po niej
    const fit = await page.evaluate(() => { const s = document.querySelector('#arrScroll'); return [s.scrollWidth, s.clientWidth]; });
    expect(await page.evaluate(() => document.querySelector('#arrScroll').scrollLeft)).toBe(0); expect(fit[0]).toBeGreaterThan(0);
    await page.keyboard.down('Control'); for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -400); await page.keyboard.up('Control');
    await expect.poll(() => page.evaluate(() => window.__studio.zoom)).toBe(96);
  });

  test('pinch-zoom dwoma palcami (zdarzenia wskaźnika dotykowego)', async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 1280, height: 900 } }), page = await ctx.newPage();
    await openApp(page);
    const z0 = await page.evaluate(() => window.__studio.zoom);
    const r = await page.evaluate(async () => {
      const el = document.querySelector('#arrScroll'), b = el.getBoundingClientRect(), y = b.top + 100, cx = b.left + 300;
      const ev = (type, id, x) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1 }));
      ev('pointerdown', 1, cx - 40); ev('pointerdown', 2, cx + 40);
      for (let i = 1; i <= 10; i++) { ev('pointermove', 1, cx - 40 - i * 12); ev('pointermove', 2, cx + 40 + i * 12); await new Promise(res => setTimeout(res, 20)); }
      const mid = window.__studio.zoom; ev('pointerup', 1, cx - 160); ev('pointerup', 2, cx + 160);
      await new Promise(res => setTimeout(res, 200)); return { mid, pinching: window.__pinch.active };
    });
    await expect.poll(() => page.evaluate(() => window.__studio.zoom)).toBeGreaterThan(z0 * 2.5);
    expect(r.pinching).toBe(false);
    await ctx.close();
  });
});

test.describe('automatyka, EQ, silniki, brzmienia', () => {
  test('ścieżka automatyki: dodanie, punkty (klik, przeciąganie, klawiatura, usuwanie), zmiana parametru', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: '+ Automatyka' }).click();
    await expect(page.locator('.alane')).toHaveCount(1);
    let P = await proj(page); expect(P.auto).toEqual([{ param: 'mlp', points: [[0, 1], [32, 1]] }]);
    const lane = page.locator('.alane').first(), box = await lane.boundingBox(), z = await page.evaluate(() => window.__studio.zoom);
    await page.mouse.click(box.x + 16 * z, box.y + 56 - 6);                  // dół ścieżki = wartość ≈ 0, takt 16
    P = await proj(page); expect(P.auto[0].points).toHaveLength(3); expect(P.auto[0].points[1][0]).toBe(16); expect(P.auto[0].points[1][1]).toBeLessThan(.05);
    const pt = page.locator('.alane .ap').nth(1), pb = await pt.boundingBox();
    await page.mouse.move(pb.x + 7, pb.y + 7); await page.mouse.down(); await page.mouse.move(pb.x + 7 + 4 * z, pb.y - 20, { steps: 6 }); await page.mouse.up();
    P = await proj(page); expect(P.auto[0].points[1][0]).toBe(20); expect(P.auto[0].points[1][1]).toBeGreaterThan(.3);
    await page.locator('.alane .ap').nth(1).focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Shift+ArrowLeft');
    expect((await proj(page)).auto[0].points[1][0]).toBe(18.75);
    await page.keyboard.press('ArrowDown'); await expect(page.locator('#live')).toContainText('punkt w takcie 19');
    await page.keyboard.press('Delete'); expect((await proj(page)).auto[0].points).toHaveLength(2);
    await page.locator('.ah-auto select').selectOption('vol:bass'); expect((await proj(page)).auto[0].param).toBe('vol:bass');
    await page.keyboard.press('Control+z'); expect((await proj(page)).auto[0].param).toBe('mlp');
    await page.getByRole('button', { name: 'Usuń ścieżkę automatyki' }).click(); await expect(page.locator('.alane')).toHaveCount(0);
  });

  test('automatyka wpływa na dźwięk w renderze: filtr zamknięty = brak wysokich tonów, otwarty = jak bez automatyki', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio;
      const run = async auto => { const p = structuredClone(S.P); p.auto = auto; const b = await S.renderBuffer(normalize(p)), d = b.getChannelData(0); let hi = 0; for (let i = 1; i < d.length; i++) { const x = d[i] - d[i - 1]; hi += x * x; } let e = 0; for (let i = 0; i < d.length; i++) e += d[i] * d[i]; return { peak: S.peakOf(b), rms: Math.sqrt(e / d.length), hi: Math.sqrt(hi / d.length) }; };
      const off = ['drums', 'bass', 'cow', 'car', 'atm'].map(t => ({ param: 'vol:' + t, points: [[0, 0], [3, 0]] }));
      return { none: await run([]), closed: await run([{ param: 'mlp', points: [[0, 0], [3, 0]] }]), open: await run([{ param: 'mlp', points: [[0, 1], [3, 1]] }]), hp: await run([{ param: 'mhp', points: [[0, 1], [3, 1]] }]),
        muted: await run([{ param: 'mvol', points: [[0, 0], [3, 0]] }]), tracksOff: await run(off), sweep: await run([{ param: 'mlp', points: [[0, 0], [3, 1]] }]) };
    });
    expect(r.none.hi).toBeGreaterThan(.005);
    expect(Math.abs(r.open.hi - r.none.hi) / r.none.hi).toBeLessThan(.08);          // otwarty filtr nic nie zmienia
    expect(r.closed.hi).toBeLessThan(r.none.hi * .05);                              // zamknięty zabiera praktycznie całą górę
    expect(r.hp.rms).toBeLessThan(r.none.rms * .25);                                // HP otwarte do końca zabiera bas i dół (RMS jest stabilny, peak zależy od szumu)
    expect(r.muted.peak).toBeLessThan(.001); expect(r.tracksOff.peak).toBeLessThan(.001);
    expect(r.sweep.hi).toBeGreaterThan(r.closed.hi * 2); expect(r.sweep.hi).toBeLessThan(r.none.hi);   // przejazd filtra leży pośrodku
  });

  test('automatyka działa też na żywo: węzeł filtra dostaje rampy podczas odtwarzania', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => { const P = window.__studio.P; P.auto = [{ param: 'mlp', points: [[0, 0], [8, 1]] }]; window.__studio.refreshAll(); });
    await page.click('#btnPlay');
    await expect.poll(() => page.evaluate(() => window.__studio.G && window.__studio.G.aLP.frequency.value), { timeout: 10_000 }).toBeLessThan(400);
    await page.click('#btnStop');
  });

  test('EQ: dziewięć ścieżek po pięć regulatorów, zmiany trafiają do węzłów audio', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="eq"]');
    await expect(page.locator('.eqdev')).toHaveCount(9); await expect(page.locator('.eqdev .knob')).toHaveCount(45);
    await page.evaluate(() => window.__studio.play(0)); await page.waitForFunction(() => window.__studio.G);
    const bassEq = page.locator('.eqdev').nth(1);
    const lo = bassEq.locator('.knob').nth(1); await lo.focus(); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
    const hp = bassEq.locator('.knob').first(); await hp.focus(); await page.keyboard.press('PageUp');
    const P = await proj(page); expect(P.eq.bass.lo).toBeGreaterThan(0); expect(P.eq.bass.hp).toBeGreaterThan(20);
    await expect.poll(() => page.evaluate(() => window.__studio.G.eq.bass.lo.gain.value)).toBeCloseTo(P.eq.bass.lo, 1);
    await expect.poll(() => page.evaluate(() => window.__studio.G.eq.bass.hp.frequency.value)).toBeCloseTo(P.eq.bass.hp, 0);
    await lo.dblclick(); expect((await proj(page)).eq.bass.lo).toBe(0);
    await page.click('#btnStop');
  });

  test('EQ w renderze: odcięcie niskich i wysokich tonów zmienia sygnał', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, run = async f => { const p = structuredClone(S.P); f(p); return S.peakOf(await S.renderBuffer(normalize(p))); };
      return { flat: await run(() => {}), cut: await run(p => { for (const k of ['drums', 'bass', 'cow', 'car', 'atm']) { p.eq[k].lp = 500; p.eq[k].hp = 2000; } }) };
    });
    expect(r.flat).toBeGreaterThan(.1); expect(r.cut).toBeLessThan(r.flat * .2);   // HP 2 kHz + LP 500 Hz to prawie cisza
  });

  test('rodzaj silnika: wybór w zakładce Silnik zmienia dzielnik obrotów (REV)', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="eng"]');
    await page.selectOption('#engSel', 'v8');
    expect((await proj(page)).engine).toBe('v8');
    const pad = page.locator('#pad-rev'), box = await pad.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await expect.poll(() => page.evaluate(() => { const e = window.__studio.G.engines[0]; return e ? Math.round(e.cs.offset.value * e.div) : 0; }), { timeout: 8000 }).toBeGreaterThan(3000);
    expect(await page.evaluate(() => window.__studio.G.engines[0].div)).toBe(15);
    await page.mouse.up();
    await page.selectOption('#engSel', 'b13'); expect((await proj(page)).engine).toBe('b13');
  });

  test('rodzaje silnika i 808 dają różne brzmienie (render)', async ({ page }) => {
    await openApp(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, base = structuredClone(S.P);
      base.sections = [{ name: null, kind: 'build', bars: 2, pattern: 'A', layers: { drums: 0, bass: 0, cow: 0, car: 1, atm: 0 } }];
      const rms = async f => { const p = structuredClone(base); f(p); const b = await S.renderBuffer(normalize(p)), d = b.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i += 3) s += d[i] * d[i]; return Math.sqrt(s / (d.length / 3)); };
      const out = {}; for (const e of ['v6', 'v8', 'i4', 'v12', 'rotary']) out[e] = await rms(p => { p.engine = e; });
      const bass = {}; base.sections = [{ name: null, kind: 'drop', bars: 2, pattern: 'A', layers: { drums: 0, bass: 1, cow: 0, car: 0, atm: 0 } }];
      for (const b of ['classic', 'sub', 'punch', 'growl']) bass[b] = await rms(p => { p.bassType = b; });
      return { out, bass };
    });
    for (const g of [r.out, r.bass]) { const v = Object.values(g); expect(v.every(x => x > 1e-4)).toBe(true); expect(new Set(v.map(x => x.toFixed(5))).size).toBe(v.length); }
  });

  test('rodzaj 808: przełącznik w zakładce Brzmienie i nowe presety (silnik, skala, swing)', async ({ page }) => {
    await openApp(page);
    await page.click('.tab[data-tab="sound"]');
    await page.getByRole('radio', { name: 'Growl' }).click(); expect((await proj(page)).bassType).toBe('growl');
    await page.locator('.bi', { hasText: 'Tokyo Highway' }).click();
    const P = await proj(page); expect([P.engine, P.bassType, P.scale, P.swing, P.bpm]).toEqual(['v8', 'growl', 'dominant', 12, 145]);
    await page.locator('.bi', { hasText: 'Rotary Ghost' }).click();
    const Q = await proj(page); expect([Q.engine, Q.scale, Q.humanize]).toEqual(['rotary', 'pentatonic', 25]);
    for (const n of Q.patterns[0].bass) if (n !== null) expect(await page.evaluate(x => scaleRows('pentatonic', 'bass').includes(x), n)).toBe(true);
  });
});

test.describe('udostępnianie linkiem, postęp eksportu, migracja', () => {
  test('link: kopiuje adres z projektem, który otwiera się w nowej karcie po potwierdzeniu', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openApp(page);
    await page.fill('#bpm', '147'); await page.locator('#bpm').blur();
    await page.fill('#projName', 'Z linku'); await page.locator('#projName').blur();
    await page.locator('.sq-c[data-k="ohat"][data-i="3"]').click();
    await menu(page, 'Plik', 'Kopiuj link do projektu');
    await expect(page.locator('#msg')).toContainText('Skopiowano link');
    const url = await page.evaluate(() => navigator.clipboard.readText());
    expect(url).toMatch(/#p=z[\w-]+$/);
    const p2 = await context.newPage(); await openApp(p2, { lang: 'pl' }).catch(() => {});
    await p2.goto(url);
    await expect(p2.locator('#dlg')).toBeVisible(); await expect(p2.locator('#dlg')).toContainText('Z linku'); await expect(p2.locator('#dlg')).toContainText('147 BPM');
    await p2.getByRole('button', { name: 'Anuluj' }).click();
    expect(await p2.evaluate(() => [window.__studio.P.bpm, location.hash])).toEqual([140, '']);       // anulowanie nic nie zmienia i czyści adres
    await p2.goto(url); await p2.getByRole('button', { name: 'Otwórz projekt' }).click();
    expect(await p2.evaluate(() => [window.__studio.P.bpm, window.__studio.P.name, window.__studio.P.patterns[0].ohat[3], location.hash])).toEqual([147, 'Z linku', 1, '']);
    await expect(p2.locator('#msg')).toContainText('Otwarto projekt z linku');
    await p2.keyboard.press('Control+z'); expect(await p2.evaluate(() => window.__studio.P.bpm)).toBe(140);
  });

  test('link: uszkodzony lub zbyt duży kod pokazuje błąd i nie psuje projektu', async ({ page }) => {
    await openApp(page);
    for (const hash of ['#p=zAAAA', '#p=jbm90LWpzb24', '#p=' + 'A'.repeat(400_000)]) {
      await page.goto('/' + hash); await page.waitForFunction(() => window.__studio);
      await expect(page.locator('#msg')).toContainText('uszkodzony albo zbyt duży');
      expect(await page.evaluate(() => [window.__studio.P.bpm, location.hash])).toEqual([140, '']);
    }
  });

  test('eksport: pasek postępu rośnie do 100%, a Anuluj przerywa bez pobierania pliku', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => { const P = window.__studio.P; P.sections = P.sections.slice(0, 3); window.__studio.refreshAll(); });
    const dl = page.waitForEvent('download', { timeout: 90_000 }); await page.click('#btnExport');
    await expect(page.locator('#busy')).toBeVisible(); await expect(page.locator('#busyBar')).toBeVisible();
    const seen = [];
    for (let i = 0; i < 400 && (await page.locator('#busy').isVisible()); i++) { seen.push(await page.locator('#busyBar').evaluate(e => e.value)); await page.waitForTimeout(100); }
    await dl;
    expect(seen.length).toBeGreaterThan(2); expect(Math.max(...seen)).toBeGreaterThan(.2);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1] - 1e-9);   // postęp nigdy nie cofa się
    await expect(page.locator('#busy')).toBeHidden();
    // anulowanie
    let got = false; page.once('download', () => { got = true; });
    await page.click('#btnExport'); await expect(page.locator('#busy')).toBeVisible(); await page.click('#busyCancel');
    await expect(page.locator('#busy')).toBeHidden(); await expect(page.locator('#msg')).toContainText('Eksport anulowany');
    await expect(page.locator('#btnExport')).toBeEnabled(); await page.waitForTimeout(2500); expect(got).toBe(false);
  });

  test('renderBuffer zgłasza postęp od 0 do 1 i honoruje anulowanie', async ({ page }) => {
    await openApp(page); await shortProject(page);
    const r = await page.evaluate(async () => {
      const S = window.__studio, ps = []; await S.renderBuffer(structuredClone(S.P), f => ps.push(f));
      const sig = { cancelled: false }; let err = null; const q = S.renderBuffer(structuredClone(S.P), () => {}, { signal: sig }).catch(e => { err = e.message; }); sig.cancelled = true; if (sig.onCancel) sig.onCancel(); await q;
      return { first: ps[0], last: ps[ps.length - 1], n: ps.length, mono: ps.every((v, i) => i === 0 || v >= ps[i - 1] - 1e-9), err };
    });
    expect(r.first).toBeGreaterThanOrEqual(0); expect(r.last).toBe(1); expect(r.n).toBeGreaterThan(3); expect(r.mono).toBe(true); expect(r.err).toBe('cancelled');
  });

  test('migracja: projekt zapisany w wersji 2 (pojedynczy wzór) otwiera się w wersji 4', async ({ page }) => {
    const mk = () => Array(32).fill(0);
    const v2 = { name: 'Stary projekt', bpm: 131, transpose: 2, seed: 5, loop: 'song', fill: true, hatRoll: true, mixdb: { drums: 0, bass: -3, cow: 0, car: 0, atm: 0, master: 0 }, pan: { drums: 0, bass: 0, cow: 0, car: 0, atm: 0 }, mute: {}, solo: {}, k: {},
      pat: { kick: Object.assign(mk(), { 0: 1, 10: 1 }), clap: Object.assign(mk(), { 4: 1, 12: 1 }), hat: Array(32).fill(1), ohat: mk(), bass: Array(32).fill(null).map((v, i) => (i === 0 ? 0 : i === 8 ? 1 : null)), cow: Array(32).fill(null) },
      sections: [{ name: 'Mój drop', kind: 'drop', bars: 8, layers: { drums: 1, bass: 1, cow: 1, car: 0, atm: 1 } }] };
    const errors = await openApp(page, { storage: { 'phonkStudio.v2': JSON.stringify(v2) } });
    const P = await proj(page);
    expect(P.ver).toBe(4); expect(P.bpm).toBe(131); expect(P.transpose).toBe(2); expect(P.mixdb.bass).toBe(-3);
    expect(P.patterns).toHaveLength(1); expect(P.patterns[0].id).toBe('A'); expect(P.patterns[0].kick[10]).toBe(1); expect(P.patterns[0].bass[8]).toBe(1);
    expect(P.sections[0].name).toBe('Mój drop'); expect(P.sections[0].pattern).toBe('A');
    await expect(page.locator('.sec b').first()).toHaveText('Mój drop');
    await expect(page.locator('.sq-c[data-k="kick"][data-i="10"]')).toHaveClass(/on/);
    expect(errors).toEqual([]);
  });
});
