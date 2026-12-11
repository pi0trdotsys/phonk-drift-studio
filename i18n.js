'use strict';
/* ============================================================ tłumaczenia (PL / EN)
   Słowniki są w lang-pl.js i lang-en.js. t('klucz', {param}) podstawia {param}.
   tn('klucz', n) wybiera formę liczby: klucz.one / .few / .many / .other (PL: one, few, many; EN: one, other). */
const LANGS = ['pl', 'en'];
const DICT = { pl: {}, en: {} };
let LANG = 'pl';
const LANG_KEY = 'phonkStudio.lang';
function detectLang() {
  try { const s = localStorage.getItem(LANG_KEY); if (LANGS.includes(s)) return s; } catch (e) { /* brak storage */ }
  const nav = typeof navigator !== 'undefined' && navigator.language ? navigator.language.toLowerCase() : 'pl';
  return nav.startsWith('pl') ? 'pl' : 'en';
}
function setLang(l, persist = true) {
  if (!LANGS.includes(l)) return;
  LANG = l;
  if (persist) { try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ok */ } }
  if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = l;
}
function t(key, params) {
  let s = DICT[LANG][key];
  if (s === undefined) s = DICT.pl[key];
  if (s === undefined) s = key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m));
  return s;
}
function plural(n) {
  if (LANG === 'pl') { if (n === 1) return 'one'; const m10 = n % 10, m100 = n % 100; return (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) ? 'few' : 'many'; }
  return n === 1 ? 'one' : 'other';
}
function tn(key, n, params) { return t(`${key}.${plural(n)}`, { n, ...params }); }
LANG = detectLang();
