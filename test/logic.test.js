'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../public/logic.js');

test('venues cover clinic/pharmacy/transit/government with phrases', () => {
  assert.deepStrictEqual(Object.keys(L.VENUES).sort(), ['clinic', 'government', 'pharmacy', 'transit']);
  for (const v of Object.values(L.VENUES)) assert.ok(v.phrases.length >= 4);
});

test('plainEnglish swaps formal words and capitalises', () => {
  assert.strictEqual(L.plainEnglish('please be advised that you require identification prior to your appointment'),
    'You need ID before your visit');
  assert.strictEqual(L.plainEnglish(''), '');
});

test('formatTranscript labels sample honestly', () => {
  const out = L.formatTranscript(
    [{ role: 'customer', text: 'Hello', time: '10:00', sample: true }, { role: 'staff', text: 'Hi', time: '10:01' }],
    { venue: 'Clinic', date: 'today', sample: true });
  assert.match(out, /SAMPLE demo text/);
  assert.match(out, /Customer \(signed\): Hello {2}\(sample\)/);
  assert.match(out, /Staff: Hi/);
});

test('extractText handles direct, nested and segment shapes', () => {
  assert.strictEqual(L.extractText({ text: 'hello' }), 'hello');
  assert.strictEqual(L.extractText({ result: { transcript: 'nested' } }), 'nested');
  assert.strictEqual(L.extractText({ segments: [{ text: 'one' }, { text: 'two' }] }), 'one two');
  assert.strictEqual(L.extractText({ status: 'processing' }), null);
  assert.strictEqual(L.extractText(null), null);
});

test('extractMediaUrl only returns http(s) urls', () => {
  assert.strictEqual(L.extractMediaUrl({ video_url: 'https://x.test/a.mp4' }), 'https://x.test/a.mp4');
  assert.strictEqual(L.extractMediaUrl({ url: 'javascript:alert(1)' }), null);
  assert.strictEqual(L.extractMediaUrl({ output: { audio_url: 'https://x.test/a.mp3' } }, 'audio'), 'https://x.test/a.mp3');
});

test('extractJobRef and terminal status', () => {
  assert.deepStrictEqual(L.extractJobRef({ id: 'abc123' }), { id: 'abc123' });
  assert.deepStrictEqual(L.extractJobRef({ status_url: 'https://api.sign-speak.com/v1/x/1' }), { url: 'https://api.sign-speak.com/v1/x/1' });
  assert.strictEqual(L.isTerminalStatus({ status: 'completed' }), true);
  assert.strictEqual(L.isTerminalStatus({ status: 'processing' }), false);
});
