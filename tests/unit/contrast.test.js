'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { read } = require('./load');

/* kontrast WCAG 2.x liczony na tokenach kolorów z style.css, osobno dla motywu ciemnego i jasnego */
const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
const lum = hex => { const n = parseInt(hex.slice(1), 16); return .2126 * lin(n >> 16) + .7152 * lin((n >> 8) & 255) + .0722 * lin(n & 255); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const css = read('style.css');
function tokens(selector) {
  const m = css.match(new RegExp(selector.replace(/[[\]=.]/g, '\\$&') + '\\s*\\{([^}]*)\\}'));
  assert.ok(m, 'brak bloku ' + selector);
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map(x => [x[1], x[2]]));
}
const themes = { dark: { ...tokens(':root,:root[data-theme=dark]') }, light: null };
themes.light = { ...themes.dark, ...tokens(':root[data-theme=light]') };

/* [kolor tekstu, tło, minimum] zgodnie z miejscami użycia w style.css */
const PAIRS = [
  ...['bg0', 'bg1', 'bg2', 'bg3', 'bg4'].map(b => ['tx', b, 4.5]), ...['bg0', 'bg1', 'bg2', 'bg3', 'bg4'].map(b => ['tx2', b, 4.5]), ...['bg0', 'bg1', 'bg2', 'bg3'].map(b => ['tx3', b, 4.5]),
  ['ac-tx', 'bg0', 4.5], ['ac-tx', 'bg1', 4.5], ['ok', 'bg1', 4.5], ['ok', 'bg3', 4.5], ['warn', 'bg1', 4.5], ['warn', 'bg3', 4.5], ['bl', 'bg1', 3], ['bl', 'bg3', 3], ['acl', 'bg1', 3],
];
for (const theme of ['dark', 'light']) {
  test(`kontrast (${theme}): tekst i ważne elementy spełniają WCAG AA`, () => {
    const T = themes[theme], bad = [];
    for (const [fg, bg, min] of PAIRS) { const r = ratio(T[fg], T[bg]); if (r < min) bad.push(`${fg} ${T[fg]} na ${bg} ${T[bg]}: ${r.toFixed(2)} < ${min}`); }
    assert.deepEqual(bad, []);
  });
}
test('kontrast: biały tekst na przyciskach głównych i zaznaczeniach w obu motywach', () => {
  for (const theme of ['dark', 'light']) for (const bg of ['pri', 'pri-h']) assert.ok(ratio('#ffffff', themes[theme][bg]) >= 4.5, `${theme} ${bg}`);
});
test('motyw jasny definiuje komplet tokenów motywu ciemnego', () => {
  const dark = Object.keys(tokens(':root,:root[data-theme=dark]')), light = Object.keys(tokens(':root[data-theme=light]'));
  const shared = ['bg0', 'bg1', 'bg2', 'bg3', 'bg4', 'ln', 'ln2', 'tx', 'tx2', 'tx3', 'ac', 'acl', 'ac-tx', 'bl', 'pri', 'pri-h', 'ok', 'warn', 'hov', 'hov2', 'sqg', 'now', 'lane-alt', 'kb', 'kt', 'rl-blk', 'rl-wht', 'rl-bar', 'rl-beat', 'rl-step'];
  assert.deepEqual(shared.filter(k => !light.includes(k)), []); assert.deepEqual(shared.filter(k => !dark.includes(k)), []);
});
test('style.css: brak „gołych" kolorów tła w regułach, które mają zależeć od motywu', () => {
  const body = css.slice(css.indexOf('*{box-sizing'));
  for (const hex of ['#40464d', '#454b52', '#353a40', '#4a4130', '#212326']) assert.ok(!body.includes(hex), hex + ' powinien być tokenem');
});
