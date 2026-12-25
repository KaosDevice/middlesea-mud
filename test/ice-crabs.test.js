// Ice crabs under the docks (the user, 30 November 2026;
// design/archive/ice-crabs-draft.md, "Yes, build it"): Dockside north of
// Net-Menders' Street, the Ice Devil's Horn west of it, then down to Under
// the Docks (1 ice crab), east to Under the Wharf (2), east to By the
// Sewer Outlet (the big hungry ice crab, ordinary level 10, attacks on
// sight). Brakka Ironfin's story (kill 3 crabs, then the big one; 250
// bits, 450 experience, the crab-shell charm) and Petr Solny's daily (kill
// 3; 50 bits, 100 experience), offered only once the story is done.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const CRAB = 'west-square/ice-crab';
const BIG = 'west-square/big-ice-crab';
const W = (id) => `west-square/${id}`;

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(level, room = W('ice-devils-horn')) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const killOne = (template) => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === template && x.hits > 0);
    assert.ok(m, `a ${template} in ${ch.room}`);
    made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false); dice.ranges.push(3);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, player, ch, say, killOne };
}

test('the rooms: Dockside north of Net-Menders\' Street, the Horn west, the crab walk below', () => {
  const w = world(8);
  const rooms = w.game.rooms;
  const both = (a, dir, b, back) => {
    assert.equal(rooms[W(a)].exits[dir], W(b), `${a} ${dir} -> ${b}`);
    assert.equal(rooms[W(b)].exits[back], W(a), `${b} ${back} -> ${a}`);
  };
  both('net-menders-street', 'north', 'dockside', 'south');
  both('dockside', 'west', 'ice-devils-horn', 'east');
  both('dockside', 'down', 'under-docks', 'up');
  both('under-docks', 'east', 'under-wharf', 'west');
  both('under-wharf', 'east', 'sewer-outlet', 'west');
  assert.deepEqual(Object.keys(rooms[W('sewer-outlet')].exits).sort(), ['in', 'west'], 'and in through the grate, to the smugglers\' den');
  for (const id of ['under-docks', 'under-wharf', 'sewer-outlet']) assert.equal(rooms[W(id)].light, 'dim', `${id} is dim`);
  assert.ok(!rooms[W('ice-devils-horn')].rest, 'the Horn is not a resting place');
  const count = (room, t) => w.game.combat.monstersIn(W(room)).filter((m) => m.template === t).length;
  assert.equal(count('under-docks', CRAB), 1);
  assert.equal(count('under-wharf', CRAB), 2);
  assert.equal(count('sewer-outlet', BIG), 1);
  assert.equal(w.game.combat.monstersIn(W('sewer-outlet')).length, 1, 'the big crab is alone');
  const crab = w.game.combat.templates[CRAB];
  const big = w.game.combat.templates[BIG];
  assert.equal(crab.level, 7);
  assert.equal(crab.kind || 'ordinary', 'ordinary');
  assert.ok(!crab.flags.includes('aggressive'), 'ice crabs wait to be attacked');
  assert.equal(big.level, 10);
  assert.equal(big.kind || 'ordinary', 'ordinary');
  assert.ok(big.flags.includes('aggressive'), 'the big crab attacks on sight');
  for (const t of [crab, big]) {
    assert.ok(t.flags.includes('animal'));
    assert.ok(String(t.resists).includes('frost'));
  }
});

test('Brakka\'s story: 3 crabs, then the big one; 250 bits, 450 experience and the charm', () => {
  const w = world(9);
  assert.match(w.say('look'), /Brakka Ironfin is behind the bar/);
  assert.match(w.say('look brakka'), /gold ring through one tusk/);
  const talk = w.say('talk brakka');
  assert.match(talk, /Ice crabs\. Every autumn/);
  assert.match(talk, /Crabs Under the Docks/);
  assert.match(w.say('accept'), /Down the ladders on Dockside/);
  w.say('east');
  // Petr has no crab work before the story is done (only the seals, test/docks.test.js).
  const early = w.say('talk petr');
  assert.match(early, /Off the Path/);
  assert.doesNotMatch(early, /Clear the Nets/);
  w.say('down');
  w.killOne(CRAB);
  w.say('east');
  w.killOne(CRAB);
  // The big one before the third crab doesn't count.
  w.say('east');
  w.killOne(BIG);
  assert.match(w.say('journal'), /Kill 3 ice crabs[\s\S]*\(2 of 3\)/);
  w.say('west');
  w.killOne(CRAB);
  assert.match(w.say('journal'), /Kill the big hungry ice crab/);
  // The big crab comes back 10 minutes after it dies; bring it back now.
  for (const s of w.game.combat.slots) if (s.template === BIG && !s.instance) w.game.combat.fillSlot(s);
  w.say('east');
  w.killOne(BIG);
  w.say('west'); w.say('west'); w.say('up'); w.say('west');
  const coins = w.ch.coins || 0;
  const xp = w.ch.xp;
  const hand = w.say('talk brakka');
  assert.match(hand, /Yarek will want a claw for his mantel/);
  assert.equal(w.ch.coins, coins + 250);
  assert.equal(w.ch.xp, xp + 450);
  assert.ok(w.ch.inventory.some((i) => i.t === 'west-square/crab-shell-charm'), 'the crab-shell charm');
  // Done once: what Brakka has next is the ice devil (test/docks.test.js).
  const next = w.say('talk brakka');
  assert.match(next, /What Brakka Won't Say/);
  assert.doesNotMatch(next, /Crabs Under the Docks/);
});

test('Petr\'s daily after the story: 3 crabs, 50 bits and 100 experience, then a day\'s wait', () => {
  const w = world(12, W('dockside'));
  assert.match(w.say('look'), /Petr Solny, the dockmaster, is here/);
  assert.doesNotMatch(w.say('talk petr'), /Clear the Nets/);
  w.game.quests.state(w.ch).done['docks-crabs'] = new Date().toISOString();
  const talk = w.say('talk petr');
  assert.match(talk, /1\. Clear the Nets \(a daily patrol, suggested level 7\)/);
  assert.doesNotMatch(talk, /up to level/, 'no level limit');
  w.say('accept 1');
  w.say('down'); w.killOne(CRAB);
  w.say('east'); w.killOne(CRAB); w.killOne(CRAB);
  w.say('west'); w.say('up');
  const coins = w.ch.coins || 0;
  const xp = w.ch.xp;
  const hand = w.say('talk petr');
  assert.match(hand, /Petr Solny writes it in the ledger/);
  assert.equal(w.ch.coins, coins + 50);
  assert.equal(w.ch.xp, xp + 100);
  assert.match(hand, /take this patrol again in a day/);
  assert.doesNotMatch(w.say('talk petr'), /Clear the Nets/);
});

test('the help travel topic names the docks', () => {
  const w = world(9);
  assert.match(w.say('help travel'), /The docks\*?\*? \(levels 5 to 12\): from West Square go east along Harbour Road to Net-Menders' Street, then north to Dockside/);
});
