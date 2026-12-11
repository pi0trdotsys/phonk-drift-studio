'use strict';
/* Sprawdza składnię skryptów aplikacji (node --check) i poprawność manifestu. */
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const root = path.resolve(__dirname, '..');
let bad = 0;
for (const f of ['audio.js', 'state.js', 'ui.js', 'tutorial.js', 'sw.js']) {
  const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' });
  if (r.status !== 0) { bad++; console.error(`✗ ${f}\n${r.stderr}`); } else console.log(`✓ ${f}`);
}
JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8')); console.log('✓ manifest.webmanifest');
process.exit(bad ? 1 : 0);
