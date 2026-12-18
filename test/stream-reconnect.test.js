// The game page's stream reconnects by itself after a network drop
// (18 December 2026). The server tells the page when a close is on
// purpose (quit, or logged in elsewhere) with a "bye" event, so the page
// knows not to try again.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };

async function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  await new Promise((r) => made.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${made.server.address().port}`;
  const post = async (p, body) => (await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  const { token } = await post('/api/register', { name: 'Webby', password: 'secret1' });
  await post('/api/characters', { token, name: 'Vera' });
  await post('/api/characters/setup', { token, name: 'Vera', build: { ancestry: 'dwarf', spend: { ...EVEN } } });
  // Open the stream; text() is everything received so far.
  const open = async () => {
    const abort = new AbortController();
    const res = await fetch(`${base}/api/stream?token=${token}&character=Vera`, { signal: abort.signal });
    let got = '';
    let ended = false;
    const reading = (async () => {
      const dec = new TextDecoder();
      try { for await (const chunk of res.body) got += dec.decode(chunk); } catch { /* aborted */ }
      ended = true;
    })();
    return { res, abort, reading, text: () => got, ended: () => ended };
  };
  const waitFor = async (check) => {
    for (let i = 0; i < 100 && !check(); i += 1) await new Promise((r) => setTimeout(r, 10));
    assert.ok(check(), 'waited too long');
  };
  return { ...made, post, token, open, waitFor };
}

test('the stream asks the browser to retry after 3 seconds, and quitting says bye', async () => {
  const w = await world();
  try {
    const s = await w.open();
    assert.equal(s.res.status, 200);
    await w.waitFor(() => s.text().includes('Welcome to Iron Torvah, Vera.'));
    assert.ok(s.text().startsWith('retry: 3000\n\n'));
    assert.ok(!s.text().includes('event: bye'));
    await w.post('/api/command', { token: w.token, text: 'quit' });
    await s.reading;
    assert.match(s.text(), /Farewell\. Your place is saved\./);
    assert.ok(s.text().endsWith('event: bye\ndata: {}\n\n'), 'bye comes last');
  } finally {
    w.server.close();
  }
});

test('logging in from somewhere else says bye to the old stream', async () => {
  const w = await world();
  try {
    const first = await w.open();
    await w.waitFor(() => first.text().includes('Welcome'));
    const second = await w.open();
    await first.reading;
    assert.match(first.text(), /logged in from somewhere else/);
    assert.ok(first.text().endsWith('event: bye\ndata: {}\n\n'));
    await w.waitFor(() => second.text().includes('Welcome'));
    assert.ok(!second.ended());
    second.abort.abort();
  } finally {
    w.server.close();
  }
});

test('after a dropped connection the same login gets back into the world', async () => {
  const w = await world();
  try {
    const first = await w.open();
    await w.waitFor(() => first.text().includes('Welcome'));
    first.abort.abort(); // the network drops: no bye
    await first.reading;
    assert.ok(!first.text().includes('event: bye'));
    await w.waitFor(() => !w.game.players.size);
    const again = await w.open();
    assert.equal(again.res.status, 200);
    await w.waitFor(() => again.text().includes('Welcome to Iron Torvah, Vera.'));
    assert.equal(w.game.players.size, 1);
    again.abort.abort();
  } finally {
    w.server.close();
  }
});
