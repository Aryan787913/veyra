'use strict';
const test = require('node:test');
const assert = require('node:assert');
process.env.SIGN_SPEAK_API_KEY = '';
delete process.env.SIGN_SPEAK_API_KEY;
const server = require('../server.js');

test('server: health, homepage, validation, no-key honesty', async (t) => {
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;

  const health = await (await fetch(base + '/api/health')).json();
  assert.strictEqual(health.ok, true);
  assert.strictEqual(health.serverKey, false);
  assert.strictEqual(health.model, 'iris.5.glance');

  const home = await (await fetch(base + '/')).text();
  assert.match(home, /Veyra/);
  assert.match(home, /30-second sample/);

  const bad = await fetch(base + '/api/sign-translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.strictEqual(bad.status, 400);

  const noKey = await fetch(base + '/api/sign-generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'hello' }) });
  assert.strictEqual(noKey.status, 503);
  assert.match((await noKey.json()).message, /Sample mode/);

  const traversal = await fetch(base + '/../server.js');
  assert.notStrictEqual(traversal.status, 200);

  const badJob = await fetch(base + '/api/job?url=' + encodeURIComponent('https://evil.example/v1/x'));
  assert.strictEqual(badJob.status, 400);
});
