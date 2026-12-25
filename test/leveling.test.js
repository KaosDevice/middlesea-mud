// Faster leveling past 40 (design/archive/leveling-draft.md): rest speeds up with each
// level past 40, and the daily patrols there pay 5% of a level.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { quests } = require('../server/quest-script');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
function world(level) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const made = createServer({ dataDir, log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const acc = made.accounts.register('tana', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: 'west-square/west-square', zone: { started: true, done: true }, level });
  const out = [];
  const player = made.game.enter(acc, 'Ana', (t) => out.push(t), () => {});
  return { ...made, player, ch: player.character, say: (c) => { out.length = 0; made.game.command(player, c); return out.filter((x) => typeof x === 'string').join('\n'); } };
}

test('rest is the same up to level 40, then faster: x2 at 60, x3 at 80, x4 at 100', () => {
  assert.deepEqual([undefined, 1, 39, 40, 60, 80, 100].map(R.restSpeed), [1, 1, 1, 1, 2, 3, 4]);
  for (let L = 41; L <= 100; L++) assert.ok(R.restSpeed(L) > R.restSpeed(L - 1));
});

test('Hits and Stamina come back at that speed, and three times as fast again at an inn', () => {
  for (const [level, hits, stamina] of [[40, 5, 10], [60, 10, 20], [80, 15, 30], [100, 20, 40]]) {
    const w = world(level);
    Object.assign(w.ch, { hits: 10, stamina: 10 });
    w.game.tick(40);
    assert.deepEqual([w.ch.hits, w.ch.stamina], [10 + hits, 10 + stamina], `level ${level}`);
    w.ch.room = 'west-square/pig-and-shield';
    Object.assign(w.ch, { hits: 10, stamina: 10 });
    w.game.tick(8);
    assert.equal(w.ch.hits, 10 + (3 * hits) / 5, `level ${level} at the inn`);
  }
});

test('Hits still don\'t come back in a fight', () => {
  const w = world(100);
  w.ch.room = 'proving-ground/yard';
  const m = w.game.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  m.min = 0; m.max = 0; m.hits = m.maxHits = 100000;
  w.say(`kill ${m.keywords[0]}`);
  assert.ok(w.player.fight);
  w.ch.hits = 50;
  for (let i = 0; i < 10; i++) w.game.tick(4);
  assert.ok(w.player.fight);
  assert.ok(w.ch.hits <= 50);
});

test('"rest" tells you how fast it is for you', () => {
  for (const [level, seconds] of [[1, 8], [40, 8], [60, 4], [100, 2]]) assert.match(world(level).say('rest'), new RegExp(`a Hit about every ${seconds} seconds`));
});

test('the patrols past 40 pay 5% of a level, and the same share of yours if you are below their level', () => {
  const w = world(1);
  const patrols = Object.values(quests).filter((q) => q.daily && q.level > 40);
  assert.equal(patrols.length, 12);
  for (const q of patrols) {
    const share = (L) => w.game.quests.worth(q, L) / R.experienceToNext(L);
    for (const L of [20, 40, q.level - 1, q.level]) assert.ok(Math.abs(share(L) - 0.05) < 0.0015, `${q.title} at ${L}: ${share(L)}`);
    assert.equal(w.game.quests.worth(q, 100), q.reward.xp, 'never more than its own pay');
  }
  for (const q of Object.values(quests)) if (q.reward && q.reward.xp && (!q.daily || q.level <= 40)) assert.equal(w.game.quests.worth(q, 1), q.reward.xp, `${q.title} is as before`);
});
