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

// One part failing leaves the rest running (24 December 2026).
function twoPlayers() {
  const logged = [];
  const made = createServer({ dataDir: tempDir(), log: (t) => logged.push(t) });
  const gm = made.accounts.register('Warden', 'secret1');
  gm.gm = true;
  const join = (name) => {
    made.game.testCharacters.make(gm, { name, className: 'warrior', level: 50 });
    const player = made.game.enter(gm, name, () => {}, () => {});
    player.character.hits = 1;
    return player;
  };
  return { ...made, logged, a: join('Ana'), b: join('Bela') };
}
const seconds = (w, n) => { for (let i = 0; i < n; i += 1) w.tickOnce(); };

test('when one part of the tick fails, players still rest, and two faults are each logged once', () => {
  const w = twoPlayers();
  w.game.patrol.tick = () => { throw new Error('lost patrol'); };
  w.game.wander.tick = () => { throw new Error('lost wanderer'); };
  seconds(w, 30);
  assert.ok(w.a.character.hits > 1, 'Hits still come back');
  assert.equal(w.logged.length, 2);
  assert.match(w.logged[0], /ERROR in wandering monsters: Error: lost wanderer/);
  assert.match(w.logged[1], /ERROR in patrols: Error: lost patrol/);
});

test('a fault with one player leaves the others resting', () => {
  const w = twoPlayers();
  const real = w.game.burnTorches.bind(w.game);
  w.game.burnTorches = (p, n) => { if (p === w.a) throw new Error('odd torch'); return real(p, n); };
  seconds(w, 30);
  assert.ok(w.b.character.hits > 1);
  assert.match(w.logged[0], /ERROR in resting and conditions: Error: odd torch/);
});

test('a fault in one fight leaves the others going, and its missed rounds don\'t pile up', () => {
  const w = twoPlayers();
  const rounds = { Ana: 0, Bela: 0 };
  let broken = true;
  for (const p of [w.a, w.b]) p.fight = { foes: new Map([[{}, 0]]), roundIn: 1 };
  w.game.combat.inFight = (p) => Boolean(p.fight);
  w.game.combat.roundLength = () => 6;
  w.game.panel.tick = () => {};
  w.game.combat.round = (p) => { if (p === w.a && broken) throw new Error('bad round'); rounds[p.character.name] += 1; };
  seconds(w, 60);
  assert.deepEqual(rounds, { Ana: 0, Bela: 10 });
  broken = false;
  seconds(w, 6);
  assert.deepEqual(rounds, { Ana: 1, Bela: 11 });
});

test('called without a guard, the tick still throws, so tests see faults', () => {
  const w = twoPlayers();
  w.game.patrol.tick = () => { throw new Error('lost patrol'); };
  assert.throws(() => w.game.tick(1), /lost patrol/);
});
