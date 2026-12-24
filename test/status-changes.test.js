// The status data's big parts (map, gear, skills) go to the page only when
// they change, and the page keeps only its newest messages (24 December 2026,
// the user: "Build those three").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer, onlyChanged } = require('../server/index');

const client = fs.readFileSync(path.join(__dirname, '..', 'public', 'client.js'), 'utf8');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));

test('a big part is left out while it stays the same, and named in "same"', () => {
  const f = onlyChanged();
  const one = { hits: 5, map: { a: 1 }, gear: [], skills: [{ name: 'Mend' }] };
  assert.deepEqual(f(one), one, 'the first has everything');
  assert.deepEqual(f({ ...one, hits: 6 }), { hits: 6, same: ['map', 'gear', 'skills'] });
  assert.deepEqual(f({ ...one, gear: ['hat'] }), { hits: 5, gear: ['hat'], same: ['map', 'skills'] });
  // Gone is not the same as unchanged, and coming back is a change.
  const { skills, ...none } = one;
  assert.deepEqual(f(none), { hits: 5, gear: [], same: ['map'] });
  assert.deepEqual(f(one), { hits: 5, skills, same: ['map', 'gear'] });
  assert.equal(one.map.a, 1, 'the data given is not changed');
});

test('over the web: whole at first, small after, whole again on a new connection', async () => {
  const w = createServer({ dataDir: tempDir(), log: () => {} });
  await new Promise((r) => w.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${w.server.address().port}`;
  const post = async (p, body) => (await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  const open = async (token) => {
    const abort = new AbortController();
    const res = await fetch(`${base}/api/stream?token=${token}&character=Vera`, { signal: abort.signal });
    let got = '';
    (async () => { const dec = new TextDecoder(); try { for await (const c of res.body) got += dec.decode(c, { stream: true }); } catch { /* aborted */ } })();
    const statuses = () => [...got.matchAll(/event: status\ndata: (.*)\n\n/g)].map((m) => JSON.parse(m[1]));
    const wait = async (n) => {
      for (let i = 0; i < 200 && statuses().length < n; i += 1) await new Promise((r) => setTimeout(r, 10));
      assert.ok(statuses().length >= n, 'waited too long');
      return statuses();
    };
    return { abort, wait };
  };
  try {
    const { token } = await post('/api/register', { name: 'Webby', password: 'secret1' });
    await post('/api/characters', { token, name: 'Vera' });
    await post('/api/characters/setup', { token, name: 'Vera', build: { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } } });
    const first = await open(token);
    const [whole] = await first.wait(1);
    assert.ok(whole.map && whole.gear && !whole.same);
    await post('/api/command', { token, text: 'who' });
    const small = (await first.wait(2))[1];
    assert.ok(!('map' in small) && !('gear' in small));
    assert.deepEqual(small.same, ['map', 'gear']);
    assert.equal(small.hits, whole.hits);
    const second = await open(token);
    const [again] = await second.wait(1);
    assert.deepEqual(again.map, whole.map);
    assert.ok(!again.same);
    second.abort.abort();
  } finally {
    w.server.close();
    w.server.closeAllConnections();
  }
});

test('the page puts unchanged parts back, and drops old messages', () => {
  assert.match(client, /for \(const part of s\.same \|\| \[\]\) s\[part\] = big\[part\]/);
  assert.match(client, /const KEEP = 1000;/);
  assert.match(client, /while \(out\.childElementCount > most\) out\.firstElementChild\.remove\(\)/);
});
