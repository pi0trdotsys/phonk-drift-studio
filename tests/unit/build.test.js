'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT } = require('./load');
const FILES = require('../../scripts/files');

function build(version) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phonk-build-'));
  const r = spawnSync(process.execPath, ['scripts/build.js', version], { cwd: ROOT, env: { ...process.env, OUT_DIR: out }, encoding: 'utf8' });
  return { out, r };
}

test('build: kopiuje wszystkie pliki i wpisuje wersję cache', () => {
  const { out, r } = build('abc1234');
  assert.equal(r.status, 0, r.stderr);
  for (const f of FILES) assert.ok(fs.existsSync(path.join(out, f)), f);
  assert.ok(fs.existsSync(path.join(out, '.nojekyll')));
  assert.match(fs.readFileSync(path.join(out, 'sw.js'), 'utf8'), /const CACHE = 'phonk-studio-abc1234'/);
  assert.equal(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), /abc1234/, 'źródłowy sw.js nie jest modyfikowany');
  fs.rmSync(out, { recursive: true, force: true });
});

test('build: nie zawiera testów ani plików deweloperskich', () => {
  const { out } = build('x1');
  const names = fs.readdirSync(out);
  for (const bad of ['tests', 'node_modules', 'package.json', 'scripts', '.github', 'docs']) assert.ok(!names.includes(bad), bad);
  fs.rmSync(out, { recursive: true, force: true });
});

test('build: oczyszcza znaki specjalne w wersji', () => {
  const { out, r } = build('../../zła wersja');
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(out, 'sw.js'), 'utf8'), /const CACHE = 'phonk-studio-[\w.-]+'/);
  fs.rmSync(out, { recursive: true, force: true });
});

test('lista plików w scripts/files.js obejmuje wszystko, co ładuje index.html', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) assert.ok(FILES.includes(m[1]), m[1]);
});
