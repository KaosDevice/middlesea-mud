// More of the docks (23 December 2026; design/archive/docks-draft.md, "Build it"):
// Sea Square, the Gull's Rest (a place to rest), the breakwater and the
// Sure Thing, a grain ship stuck in the drift ice. Brakka's second story,
// once the crabs are done (Morak, Captain Marrow, the ice devil, and back;
// 550 bits, 1,000 experience, Morak's harpoon line), and two dailies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const W = (id) => `west-square/${id}`;
const SEAL = W('bull-seal');
const THIEF = W('sack-thief');
const DEVIL = W('ice-devil');
const STORY = 'what-brakka-wont-say';

function world({ level = 12, room = 'ice-devils-horn', done = ['docks-crabs'] } = {}) {
  const dice = { pcts: [], ranges: [] };
  dice.pct = () => (dice.pcts.length ? dice.pcts.shift() : true);
  dice.range = (lo, hi) => (dice.ranges.length ? dice.ranges.shift() : hi);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = W(room);
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  for (const id of done) made.game.quests.state(ch).done[id] = new Date().toISOString();
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const go = (...dirs) => dirs.map(say).join('\n');
  const killOne = (template) => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === template && x.hits > 0);
    assert.ok(m, `a ${template} in ${ch.room}`);
    made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false); dice.ranges.push(3);
    made.game.combat.playerAttacks(player, m);
  };
  return { ...made, player, ch, say, go, killOne };
}

test('the rooms: east of Dockside, along the breakwater, over the ice to the ship', () => {
  const w = world();
  const rooms = w.game.rooms;
  const both = (a, dir, b, back) => {
    assert.equal(rooms[W(a)].exits[dir], W(b), `${a} ${dir} -> ${b}`);
    assert.equal(rooms[W(b)].exits[back], W(a), `${b} ${back} -> ${a}`);
  };
  both('dockside', 'east', 'sea-square', 'west');
  both('sea-square', 'east', 'gulls-rest', 'west');
  both('sea-square', 'north', 'breakwater', 'south');
  both('breakwater', 'north', 'breakwater-end', 'south');
  both('breakwater-end', 'north', 'sledge-track', 'south');
  both('sledge-track', 'east', 'rough-ice', 'west');
  both('rough-ice', 'east', 'sure-thing', 'west');
  both('sure-thing', 'down', 'breathing-hole', 'up');
  assert.equal(rooms[W('gulls-rest')].rest, 'inn', 'the user: "Yes (Recommended)"');
  for (const id of ['breakwater', 'sledge-track', 'rough-ice', 'sure-thing', 'breathing-hole']) assert.equal(rooms[W(id)].light, 'sunlit', id);
});

test('the foes: seals 8 and thieves 10 wait, the ice devil 13 attacks and is alone', () => {
  const w = world();
  const count = (room, t) => w.game.combat.monstersIn(W(room)).filter((m) => m.template === t).length;
  assert.equal(count('breakwater', SEAL), 1);
  assert.equal(count('breakwater-end', SEAL), 2);
  assert.equal(count('sledge-track', THIEF), 1);
  assert.equal(count('rough-ice', THIEF), 2);
  assert.equal(count('breathing-hole', DEVIL), 1);
  assert.equal(w.game.combat.monstersIn(W('breathing-hole')).length, 1);
  assert.equal(w.game.combat.monstersIn(W('sure-thing')).length, 0, 'nothing on deck');
  for (const [id, level, aggressive, animal] of [[SEAL, 8, false, true], [THIEF, 10, false, false], [DEVIL, 13, true, true]]) {
    const t = w.game.combat.templates[id];
    assert.equal(t.level, level, id);
    assert.equal(t.kind || 'ordinary', 'ordinary', id);
    assert.equal(t.flags.includes('aggressive'), aggressive, id);
    assert.equal(t.flags.includes('animal'), animal, id);
    assert.equal(String(t.resists).includes('frost'), animal, id);
  }
});

test('Brakka\'s second story waits for the crabs', () => {
  const w = world({ done: [] });
  assert.doesNotMatch(w.say('talk brakka'), /What Brakka Won't Say/);
});

test('the story: Morak, the captain, the ice devil, and Brakka owns up', () => {
  const w = world();
  assert.match(w.say('talk brakka'), /There's an ice devil out by the breakwater/);
  assert.match(w.say('accept'), /Wipe your boots/);
  w.go('east', 'east', 'east');
  assert.match(w.say('talk morak'), /"No\. Well, it was me\. Brakka rowed\."/);
  assert.match(w.say('journal'), /Talk to Captain Marrow on the Sure Thing/);
  w.go('west', 'north', 'north', 'north', 'east', 'east');
  assert.equal(w.ch.room, W('sure-thing'), 'nothing on the way stops you');
  assert.match(w.say('talk marrow'), /I've parked on its nose/);
  w.say('down');
  w.killOne(DEVIL);
  w.go('up', 'west', 'west', 'south', 'south', 'south', 'west', 'west');
  assert.equal(w.ch.room, W('ice-devils-horn'));
  const { coins = 0, xp = 0 } = w.ch;
  const hand = w.say('talk brakka');
  assert.match(hand, /"Morak killed it," says Brakka, and points up at the horn/);
  assert.equal(w.ch.coins, coins + 550);
  assert.equal(w.ch.xp, xp + 1000);
  assert.ok(w.ch.inventory.some((i) => i.t === W('harpoon-line')));
  assert.match(w.say('wear line'), /harpoon line/);
});

test('killing it early doesn\'t count, and everybody has something else to say afterwards', () => {
  const w = world();
  w.say('talk brakka'); w.say('accept');
  w.ch.room = W('breathing-hole');
  w.killOne(DEVIL);
  assert.match(w.say('journal'), /Ask Morak how to kill an ice devil/);

  const before = world({ done: ['docks-crabs'] });
  before.ch.room = W('gulls-rest');
  assert.match(before.say('talk morak'), /Off, or wiped/);
  const after = world({ done: ['docks-crabs', STORY] });
  assert.match(after.say('talk brakka'), /I rowed very well/);
  after.ch.room = W('gulls-rest');
  assert.match(after.say('talk vesna'), /I only wanted it said/, 'her first name works too');
  after.game.quests.state(after.ch).done['short-sacks'] = after.game.clock().toISOString();
  after.ch.room = W('sure-thing');
  assert.match(after.say('talk marrow'), /bread in the city with my name on it/);
});

test('Petr\'s daily, "Off the Path": 3 seals, 60 bits, 150 experience, once a day', () => {
  const w = world({ level: 9, room: 'dockside', done: ['overdue'] });
  assert.match(w.say('talk petr'), /Off the Path: a daily patrol, suggested level 8/);
  w.say('accept');
  w.go('east', 'north');
  w.killOne(SEAL);
  w.say('north');
  w.killOne(SEAL); w.killOne(SEAL);
  w.go('south', 'south', 'west');
  const { coins = 0, xp = 0 } = w.ch;
  assert.match(w.say('talk petr'), /They'll be back tomorrow/);
  assert.equal(w.ch.coins, coins + 60);
  assert.equal(w.ch.xp, xp + 150);
  assert.doesNotMatch(w.say('talk petr'), /Type "accept"/);
});

test('Captain Marrow\'s daily, "Short Sacks": 3 stolen sacks, 100 bits, 300 experience', () => {
  const w = world({ level: 11, room: 'sure-thing', done: [] });
  assert.deepEqual(w.game.combat.templates[THIEF].loot.map((l) => [l.item, l.pct || l.chance]), [[W('stolen-wheat'), 75]]);
  assert.match(w.say('talk marrow'), /Short Sacks: a daily patrol, suggested level 10/);
  w.say('accept');
  assert.match(w.say('talk marrow'), /0 of 3|sacks/);
  w.ch.level = 60; // (room to carry them)
  for (let i = 0; i < 3; i++) w.ch.inventory.push({ t: W('stolen-wheat') });
  const { coins = 0, xp = 0 } = w.ch;
  assert.match(w.say('talk marrow'), /That's nearly the right amount/);
  assert.equal(w.ch.coins, coins + 100);
  assert.equal(w.ch.xp, xp + 300);
  assert.ok(!w.ch.inventory.some((i) => i.t === W('stolen-wheat')), 'she keeps them');
});
