// An error in the once-a-second game tick is written to the log and the
// game carries on, instead of stopping the whole server (Qwen's code
// review, 18 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));

test('an error in the game tick is logged, and the next tick still runs', () => {
  const logged = [];
  const made = createServer({ dataDir: tempDir(), log: (t) => logged.push(t) });
  const realTick = made.game.tick.bind(made.game);
  let calls = 0;
  made.game.tick = (n) => {
    calls += 1;
    if (calls === 1) throw new Error('a broken area script');
    return realTick(n);
  };
  assert.doesNotThrow(() => made.tickOnce());
  assert.equal(logged.length, 1);
  assert.match(logged[0], /ERROR in the game tick: Error: a broken area script/);
  assert.match(logged[0], /The game carries on\./);
  assert.doesNotThrow(() => made.tickOnce());
  assert.equal(calls, 2);
  assert.equal(logged.length, 1);
});

test('the same error every second is logged once, then once a minute', () => {
  const logged = [];
  const made = createServer({ dataDir: tempDir(), log: (t) => logged.push(t) });
  made.game.tick = () => { throw new Error('stuck'); };
  for (let i = 0; i < 121; i += 1) made.tickOnce();
  assert.equal(logged.length, 3);
  assert.match(logged[0], /ERROR in the game tick: Error: stuck/);
  assert.equal(logged[1], 'The same error again (60 times now) in the game tick.');
  assert.equal(logged[2], 'The same error again (120 times now) in the game tick.');
});
