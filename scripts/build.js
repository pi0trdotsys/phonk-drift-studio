'use strict';
/* Buduje paczkę do publikacji: kopiuje pliki aplikacji do _site i wpisuje unikalną wersję cache
   do sw.js, dzięki czemu każde wdrożenie automatycznie odświeża aplikację na urządzeniach.
   Użycie: node scripts/build.js [wersja]   (domyślnie: skrót SHA z GITHUB_SHA albo "dev") */
const fs = require('node:fs');
const path = require('node:path');
const FILES = require('./files');

const root = path.resolve(__dirname, '..');
const out = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(root, '_site');
const version = (process.argv[2] || (process.env.GITHUB_SHA || 'dev').slice(0, 7)).replace(/[^\w.-]/g, '');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.writeFileSync(path.join(out, '.nojekyll'), '');

const swPath = path.join(out, 'sw.js'), sw = fs.readFileSync(swPath, 'utf8');
const stamped = sw.replace(/const CACHE = 'phonk-studio-[^']*'/, `const CACHE = 'phonk-studio-${version}'`);
if (stamped === sw && !sw.includes(`'phonk-studio-${version}'`)) { console.error('Nie znaleziono stałej CACHE w sw.js'); process.exit(1); }
fs.writeFileSync(swPath, stamped);
console.log(`Zbudowano ${FILES.length} plików w ${out} (cache: phonk-studio-${version})`);
