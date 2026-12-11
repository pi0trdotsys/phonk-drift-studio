'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load');

const fakeBuffer = (n, f) => {
  const l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) { l[i] = f(i); r[i] = -f(i); }
  return { length: n, sampleRate: 44100, numberOfChannels: 2, getChannelData: c => (c ? r : l) };
};

test('encodeWav: poprawny nagłówek RIFF/PCM 16-bit stereo', async () => {
  const { encodeWav } = load();
  const buf = fakeBuffer(1000, i => Math.sin(i / 10) * 0.5);
  const bytes = Buffer.from(await encodeWav(buf, 1).arrayBuffer());
  assert.equal(bytes.length, 44 + 1000 * 4);
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF'); assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
  assert.equal(bytes.toString('ascii', 12, 16), 'fmt ');
  assert.equal(bytes.readUInt16LE(20), 1, 'PCM'); assert.equal(bytes.readUInt16LE(22), 2, 'stereo');
  assert.equal(bytes.readUInt32LE(24), 44100); assert.equal(bytes.readUInt16LE(34), 16);
  assert.equal(bytes.toString('ascii', 36, 40), 'data'); assert.equal(bytes.readUInt32LE(40), 4000);
  assert.equal(bytes.readUInt32LE(4), 36 + 4000);
});

test('encodeWav: normalizacja skaluje, a przesterowanie jest obcinane do ±1', async () => {
  const { encodeWav } = load();
  const buf = fakeBuffer(4, () => 0.5);
  const half = Buffer.from(await encodeWav(buf, 1).arrayBuffer());
  assert.equal(half.readInt16LE(44), Math.round(0.5 * 32767));
  assert.equal(half.readInt16LE(46), Math.round(-0.5 * 32767), 'prawy kanał jest odwrócony w fazie w atrapie');
  const loud = Buffer.from(await encodeWav(buf, 10).arrayBuffer());
  assert.equal(loud.readInt16LE(44), 32767);
  assert.equal(loud.readInt16LE(46), -32767);
});

test('peakOf zwraca największą próbkę ze wszystkich kanałów', () => {
  const { peakOf } = load();
  const buf = fakeBuffer(100, i => (i === 40 ? 0.8 : 0.1));
  assert.ok(Math.abs(peakOf(buf) - 0.8) < 1e-6);
  assert.equal(peakOf(fakeBuffer(10, () => 0)), 0);
});
