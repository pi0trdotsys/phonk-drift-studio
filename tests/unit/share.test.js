'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, plain } = require('./load');
const S = () => load(['i18n.js', 'lang-pl.js', 'lang-en.js', 'audio.js', 'voices.js', 'state.js', 'share.js']);

test('link: projekt przechodzi tam i z powrotem bez zmian', async () => {
  const s = S(); s.P.name = 'Zażółć gęślą jaźń'; s.P.patterns.push(s.randomPattern(9, 'harmonic', 4, 'B')); s.P.auto = [{ param: 'mlp', points: [[0, 0], [8, 1]] }]; s.P.loopRange = [4, 8];
  const code = await s.encodeShare(s.P);
  assert.match(code, /^[zj][\w-]+$/, 'tylko znaki bezpieczne w adresie');
  const back = await s.decodeShare(code);
  assert.deepEqual(plain(s.normalize(back)), plain(s.normalize(s.P)));
});

test('link: kompresja robi kod wyraźnie krótszy niż sam JSON', async () => {
  const s = S(), code = await s.encodeShare(s.P);
  assert.equal(code[0], 'z');
  assert.ok(code.length < JSON.stringify(s.P).length * .6, `${code.length} vs ${JSON.stringify(s.P).length}`);
  assert.ok(code.length < 6000, 'domyślny projekt mieści się w rozsądnym adresie');
});

test('link: odrzuca śmieci, zły prefiks, nie-projekt i bomby kompresji', async () => {
  const s = S();
  await assert.rejects(() => s.decodeShare(''), /bad-code/);
  await assert.rejects(() => s.decodeShare('x123'), /bad-code/);
  await assert.rejects(() => s.decodeShare(null), /bad-code/);
  await assert.rejects(() => s.decodeShare('zAAAA'));                                  // niepoprawny strumień deflate
  const notProj = 'j' + Buffer.from(JSON.stringify({ a: 1 })).toString('base64url');
  await assert.rejects(() => s.decodeShare(notProj), /not-project/);
  await assert.rejects(() => s.decodeShare('j' + Buffer.from('{nie json').toString('base64url')));
  await assert.rejects(() => s.decodeShare('j' + 'A'.repeat(s.SHARE_MAX + 10)), /bad-code/, 'za długi kod');
  const zlib = require('node:zlib'), bomb = 'z' + zlib.deflateRawSync(Buffer.alloc(5e6, 32)).toString('base64url');
  assert.ok(bomb.length < 20000, 'bomba jest mała po skompresowaniu');
  await assert.rejects(() => s.decodeShare(bomb), /too-big/);
});

test('link: kod bez kompresji (j) też działa, a stary projekt v2 jest migrowany', async () => {
  const s = S(), v2 = { bpm: 141, pat: plain(s.defaultPattern('A')), sections: plain(s.defaultSections()) };
  delete v2.pat.id; delete v2.pat.name; delete v2.pat.bars;
  const code = 'j' + Buffer.from(JSON.stringify(v2)).toString('base64url');
  const n = s.normalize(await s.decodeShare(code));
  assert.equal(n.bpm, 141); assert.equal(n.patterns[0].id, 'A'); assert.equal(n.ver, 4);
});

test('shareCodeFromHash: wyciąga kod z fragmentu adresu', () => {
  const s = S();
  assert.equal(s.shareCodeFromHash('#p=zAbc_-12'), 'zAbc_-12');
  assert.equal(s.shareCodeFromHash('#foo=1&p=jXYZ'), 'jXYZ');
  assert.equal(s.shareCodeFromHash(''), null); assert.equal(s.shareCodeFromHash('#x=1'), null); assert.equal(s.shareCodeFromHash(undefined), null);
  assert.equal(s.shareCodeFromHash('#p=<script>'), null);
});
