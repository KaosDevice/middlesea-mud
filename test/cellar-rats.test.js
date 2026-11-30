// Karl's daily, "Rats in the Cellar" (the user, 29 November 2026): two
// cellar rooms under the Pig and Shield (one giant rat, then two), kill 3,
// 25 bits and 50 experience; not offered over level 10, and the rats give
// no kill experience over level 10. Rats are level 7 ("yes 7").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const RAT = 'west-square/cellar-rat';

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(level) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = 'west-square/pig-and-shield';
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const killOne = () => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === RAT);
    assert.ok(m, `a giant rat in ${ch.room}`);
    made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false); dice.ranges.push(3);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, player, ch, say, killOne };
}

test('the cellars: down from the Pig and Shield, then north; one rat, then two', () => {
  const w = world(8);
  const rooms = w.game.rooms;
  assert.equal(rooms['west-square/pig-and-shield'].exits.down, 'west-square/inn-cellar');
  assert.equal(rooms['west-square/inn-cellar'].exits.up, 'west-square/pig-and-shield');
  assert.equal(rooms['west-square/inn-cellar'].exits.north, 'west-square/root-cellar');
  assert.equal(rooms['west-square/root-cellar'].exits.south, 'west-square/inn-cellar');
  for (const id of ['inn-cellar', 'root-cellar']) assert.equal(rooms[`west-square/${id}`].light, 'dim', `${id} is dim`);
  const count = (room) => w.game.combat.monstersIn(`west-square/${room}`).filter((m) => m.template === RAT).length;
  assert.equal(count('inn-cellar'), 1);
  assert.equal(count('root-cellar'), 2);
  const t = w.game.combat.templates[RAT];
  assert.equal(t.level, 7);
  assert.equal(t.xpUpTo, 10);
  assert.match(w.say('down'), /The Inn Cellar[\s\S]*A giant rat is here\./);
  assert.match(w.say('north'), /The Root Cellar/);
});

test('Karl offers it up to level 10; three rats, then 25 bits and 50 experience', () => {
  const w = world(10);
  const talk = w.say('talk karl');
  assert.match(talk, /Rats\. In my cellar, in my beets\./);
  assert.match(talk, /Rats in the Cellar: a daily patrol, suggested level 8, up to level 10/);
  assert.match(w.say('accept'), /Mind the hams/);
  w.say('down');
  const first = w.killOne();
  assert.match(first, /giant rat dies/);
  assert.match(first, /You gain 35 experience/, 'at level 10 a level 7 rat is green: half of 70');
  w.say('north');
  w.killOne();
  w.killOne();
  w.say('south'); w.say('up');
  const coins = w.ch.coins || 0;
  const xp = w.ch.xp;
  const hand = w.say('talk karl');
  assert.match(hand, /That's the beets safe for a day or two\./);
  assert.equal(w.ch.coins, coins + 25);
  assert.equal(w.ch.xp, xp + 50);
  assert.match(hand, /take this patrol again in a day/);
  // Done for today: Karl has nothing more.
  assert.match(w.say('talk karl'), /Sit by the fire/);
});

test('over level 10: not offered, and the rats give no kill experience', () => {
  const w = world(11);
  const talk = w.say('talk karl');
  assert.doesNotMatch(talk, /Rats in the Cellar/);
  assert.match(talk, /Sit by the fire/);
  w.say('down');
  const xp = w.ch.xp || 0;
  const out = w.killOne();
  assert.match(out, /giant rat dies/);
  assert.doesNotMatch(out, /You gain/);
  assert.equal(w.ch.xp || 0, xp);
});

test('taken at level 10, it can still be finished at 11', () => {
  const w = world(10);
  w.say('talk karl');
  w.say('accept');
  w.ch.level = 11;
  w.say('down'); w.killOne();
  w.say('north'); w.killOne(); w.killOne();
  w.say('south'); w.say('up');
  assert.match(w.say('talk karl'), /That's the beets safe/);
});
