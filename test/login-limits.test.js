// Slowing down password guessing (notes 7.33).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { LoginLimits, waitWords, FREE_NAME, FREE_ADDRESS, FORGET_AFTER } = require('../server/login-limits');

function limits() {
  const t = { ms: 1e12 };
  const l = new LoginLimits(() => t.ms);
  const wrong = (n, address = 'a', name = 'Ana') => { for (let i = 0; i < n; i++) l.wrong(address, name); };
  return { l, wrong, pass: (seconds) => { t.ms += seconds * 1000; } };
}

test('five wrong in a row, then waits of 30 seconds doubling up to 5 minutes', () => {
  const { l, wrong, pass } = limits();
  wrong(FREE_NAME - 1);
  assert.equal(l.wait('a', 'Ana'), 0);
  const waits = [];
  for (let i = 0; i < 6; i++) {
    wrong(1);
    waits.push(l.wait('a', 'Ana'));
    pass(waits[i] - 1);
    assert.equal(l.wait('a', 'Ana'), 1);
    pass(1);
    assert.equal(l.wait('a', 'Ana'), 0);
  }
  assert.deepEqual(waits, [30, 60, 120, 240, 300, 300]);
});

test('capital letters don\'t get round it; another address or name isn\'t held up', () => {
  const { l, wrong } = limits();
  wrong(FREE_NAME);
  assert.equal(l.wait('a', 'ANA'), 30);
  assert.equal(l.wait('::ffff:a', 'ana'), 30);
  assert.equal(l.wait('b', 'Ana'), 0);
  assert.equal(l.wait('a', 'Bram'), 0);
});

test('the right password clears your name', () => {
  const { l, wrong } = limits();
  wrong(FREE_NAME - 1);
  l.right('a', 'Ana');
  wrong(FREE_NAME - 1);
  assert.equal(l.wait('a', 'Ana'), 0);
});

test('trying many names from one address is slowed, and a right password doesn\'t clear that', () => {
  const { l } = limits();
  for (let i = 0; i < FREE_ADDRESS; i++) { l.wrong('a', `Name${i}`); l.right('a', 'Mine'); }
  assert.equal(l.wait('a', 'Somebody'), 30);
  assert.equal(l.wait('b', 'Somebody'), 0);
});

test('old ones are forgotten, so the list can\'t grow for ever', () => {
  const { l, wrong, pass } = limits();
  wrong(FREE_NAME + 3);
  pass(FORGET_AFTER + 1);
  wrong(1, 'b', 'Bram');
  assert.deepEqual([...l.counts.keys()], ['b bram', 'b']);
  assert.equal(l.wait('a', 'Ana'), 0);
});

test('the wait in words', () => {
  assert.deepEqual([1, 30, 60, 61, 300].map(waitWords), ['1 second', '30 seconds', '1 minute', '2 minutes', '5 minutes']);
});

test('over the web: told to wait, even with the right password; somebody already in carries on', async () => {
  let ms = 1e12;
  const { server, accounts } = createServer({
    dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, clock: () => new Date(ms),
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  const post = async (url, body) => {
    const r = await fetch(`http://127.0.0.1:${server.address().port}${url}`, { method: 'POST', body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  try {
    accounts.register('Webby', 'right-one');
    const { token } = (await post('/api/login', { name: 'Webby', password: 'right-one' })).body;
    for (let i = 0; i < FREE_NAME; i++) assert.equal((await post('/api/login', { name: 'Webby', password: 'nope-nope' })).status, 401);
    let checked = 0;
    const { login } = accounts;
    accounts.login = (...a) => { checked += 1; return login.apply(accounts, a); };
    const held = await post('/api/login', { name: 'Webby', password: 'right-one' });
    assert.equal(held.status, 429);
    assert.equal(held.body.error, 'Too many wrong passwords. Try again in 30 seconds.');
    assert.equal(checked, 0, 'the password isn\'t even checked');
    assert.equal((await post('/api/login-state', { token })).status, 200);
    // A name nobody has gets the same answers, so they don't tell you which exist.
    for (let i = 0; i < FREE_NAME; i++) assert.equal((await post('/api/login', { name: 'Nobody', password: 'nope-nope' })).status, 401);
    assert.equal((await post('/api/login', { name: 'Nobody', password: 'nope-nope' })).status, 429);
    ms += 30000;
    assert.equal((await post('/api/login', { name: 'Webby', password: 'right-one' })).status, 200);
    assert.equal((await post('/api/login', { password: 'x' })).status, 401);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
