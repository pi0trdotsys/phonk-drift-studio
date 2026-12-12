/* Generuje ikony PNG z icon.svg (Playwright renderuje SVG w Chrome). Uruchom: node scripts/make-icons.mjs */
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), svg = readFileSync(join(root, 'icon.svg'), 'utf8');
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}), page = await browser.newPage();
const shot = async (name, size, html, omit = true) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${html}`);
  writeFileSync(join(root, name), await page.screenshot({ omitBackground: omit, clip: { x: 0, y: 0, width: size, height: size } }));
  console.log('✓', name, size);
};
/* zwykłe ikony: zaokrąglony kwadrat z przezroczystymi rogami */
await shot('icon-512.png', 512, svg); await shot('icon-192.png', 192, svg);
/* iOS sam zaokrągla rogi: pełny kwadrat bez przezroczystości */
const flat = svg.replace('<clipPath id="sq"><rect width="512" height="512" rx="115"/></clipPath>', '<clipPath id="sq"><rect width="512" height="512"/></clipPath>').replace(/<rect x="1\.5"[^>]*\/>\n/, '');
await shot('apple-touch-icon.png', 180, flat, false);
/* maskable: pełne tło do krawędzi, znak zmniejszony do strefy bezpiecznej (~70%) */
const inner = flat.replace(/<svg[^>]*>/, '').replace('</svg>', ''), bgOnly = flat.match(/<defs>[\s\S]*?<\/defs>/)[0];
const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bgOnly}<rect width="512" height="512" fill="url(#bg)"/><g transform="translate(256 262) scale(.68) translate(-256 -256)"><g clip-path="none">${inner.replace(/<defs>[\s\S]*?<\/defs>/, '').replace(/<rect width="512" height="512" fill="url\(#bg\)"\/>/, '').replace(/<ellipse cx="256" cy="-40"[^>]*\/>/, '')}</g></g></svg>`;
await shot('icon-maskable-512.png', 512, mask, false);
writeFileSync(join(root, 'icon.svg'), svg);
await browser.close();
