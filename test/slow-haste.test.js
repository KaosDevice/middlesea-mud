// Slow, Haste and the swiftness draught (design/archive/player-conditions-draft.md,
// the second piece; the user's picks, 29 November 2026). The fight dice
// and the fumble dice (misfires and the monster's save) are scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { CLASSES, PRICES, SKILLS } = require('../server/class-data');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const LURKER = 'proving-ground/mud-lurker';

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(room = YARD) {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const statuses = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {}, (s) => statuses.push(s));
  made.game.command(player, 'prompt off');
  seen.length = 0;
  return {
    ...made, acc, dice, fumbles, player, ch: player.character, combat: made.game.combat, statuses,
    text: () => plain(seen.join('\n')), clear: () => { seen.length = 0; },
  };
}

function addPlayer(w, login, name) {
  const acc = w.accounts.register(login, 'secret1');
  w.accounts.createCharacter(acc, name);
  w.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = w.ch.room;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const p = w.game.enter(acc, name, (t) => seen.push(t), () => {});
  seen.length = 0;
  return { p, ch: p.character, text: () => plain(seen.join('\n')) };
}

// Ana as a level-30 mage with Slow, Haste and Firebolt, and Power to spare.
function mage(w) {
  Object.assign(w.ch, { className: 'mage', caster: 'arcane', level: 30, skills: ['firebolt', 'frost-dart', 'mage-armour', 'slow', 'haste'], power: 60 });
  return w;
}
function lurker(w, band = 0) {
  const m = w.combat.spawn(LURKER, YARD);
  m.hits = m.maxHits = 999;
  w.combat.engage(w.player, m, band);
  m.target = w.player;
  w.ch.hits = 999;
  return m;
}
const count = (text, re) => (text.match(re) || []).length;

test('the numbers and lists are as approved', () => {
  const w = world();
  assert.deepEqual(R.HASTE, { rounds: 3 });
  assert.deepEqual(CLASSES.mage.skills.find(([, id]) => id === 'slow'), [15, 'slow']);
  assert.deepEqual(CLASSES.mage.skills.find(([, id]) => id === 'haste'), [30, 'haste']);
  assert.equal(PRICES[30], 900);
  assert.equal(SKILLS.slow.cost, '3 Power');
  assert.equal(SKILLS.haste.cost, '8 Power');
  const d = w.game.inventory.templates['common/swiftness-draught'];
  assert.equal(d.hastes, true);
  assert.equal(d.value, 100, '10 moons');
  assert.ok(w.game.rooms['west-square/kos-apothecary'].shop.sells.some((s) => s.item === 'common/swiftness-draught'));
});

test('Slow: unless it saves, the monster acts every other round for the rest of the fight', () => {
  const w = mage(world());
  const m = lurker(w);
  w.fumbles.pcts.push(false, true); // no misfire; it saves
  w.game.command(w.player, 'cast slow');
  w.combat.round(w.player);
  assert.match(w.text(), /The mud-lurker shrugs off your Slow\./);
  assert.equal(w.ch.power, 57);
  assert.equal((m.effects || {}).slowed, undefined);

  w.clear();
  w.game.command(w.player, 'cast slow');
  w.combat.round(w.player); // no misfire, no save
  assert.match(w.text(), /The mud-lurker slows to a crawl!/);
  assert.match(w.text(), /The mud-lurker moves sluggishly\./, 'its first round lost');
  assert.equal(count(w.text(), /The mud-lurker (hits|misses|mauls|bites|claws|scratches)/g), 0);
  w.clear();
  for (let i = 0; i < 4; i++) w.combat.round(w.player);
  assert.equal(count(w.text(), /moves sluggishly/g), 2, 'every other round');

  w.game.command(w.player, 'cast slow');
  w.combat.round(w.player);
  assert.match(w.text(), /is already slowed/);

  w.combat.disengage(w.player);
  assert.equal(m.effects.slowed, null, 'it ends with the fight');
});

test('Haste out of a fight: on yourself or a player here, 8 Power, 3 rounds that pass every 6 seconds', () => {
  const w = mage(world());
  const bob = addPlayer(w, 'Bobby', 'Bob');
  w.game.command(w.player, 'cast haste');
  assert.equal(w.player.effects.haste, 3);
  assert.equal(w.ch.power, 52);
  assert.match(w.text(), /You cast Haste\. The world seems to slow around you\./);
  w.game.command(w.player, 'cast haste bob');
  assert.equal(bob.p.effects.haste, 3);
  assert.match(bob.text(), /Ana casts Haste on you\./);
  w.game.tick(6);
  assert.equal(w.statuses[w.statuses.length - 1].hasted, 2, 'the status bar counts down');
  for (let i = 0; i < 2; i++) w.game.tick(6);
  assert.equal(w.player.effects.haste, 0);
  assert.equal(w.statuses[w.statuses.length - 1].hasted, undefined);
  assert.match(w.text(), /You come back up to speed\./);
});

test('hasted in a fight you take two turns a round', () => {
  const w = mage(world());
  lurker(w);
  w.player.effects = { haste: 3 };
  w.combat.round(w.player);
  assert.equal(count(w.text(), /mud-lurker with your/g), 2, 'two blows');
  assert.equal(w.player.effects.haste, 2);
});

test('a hasted mage casts a queued Firebolt twice; both land at the round\'s end', () => {
  const w = mage(world());
  lurker(w, 2);
  w.player.effects = { haste: 3 };
  w.game.command(w.player, 'cast firebolt');
  w.combat.round(w.player);
  assert.equal(w.ch.power, 52, 'two Firebolts, 4 Power each');
  assert.equal(count(w.text(), /Your Firebolt flies!/g), 2);
});

test('haste and slow cancel out: one turn every round', () => {
  const w = mage(world());
  lurker(w);
  w.player.effects = { haste: 3 };
  w.ch.slow = { rounds: 5, from: 'the mud-lurker', acts: false };
  w.combat.round(w.player);
  w.combat.round(w.player);
  assert.equal(count(w.text(), /mud-lurker with your/g), 2, 'one blow a round');
  assert.doesNotMatch(w.text(), /too slow to act/);
});

test('the swiftness draught: haste for 3 rounds; in a fight it costs that round', () => {
  const w = world();
  w.game.inventory.setUp(w.ch);
  w.ch.inventory.push({ t: 'common/swiftness-draught' }, { t: 'common/swiftness-draught' });
  w.game.command(w.player, 'drink swiftness');
  assert.equal(w.player.effects.haste, 3);
  assert.match(w.text(), /You drink the swiftness draught\. The world seems to slow around you\./);
  w.player.effects.haste = 0;
  lurker(w);
  w.clear();
  w.game.command(w.player, 'drink swiftness');
  assert.equal(w.player.effects.haste, 4, 'this round doesn\'t count');
  assert.equal(w.player.fight.skipNext, true);
  assert.match(w.text(), /Drinking costs you your attack this round\./);
});

test('the status bar, score and help show haste', () => {
  const w = world();
  w.player.effects = { haste: 2 };
  w.game.command(w.player, 'score');
  assert.match(w.text(), /Hasted: two turns a round, 2 rounds left\./);
  assert.equal(w.statuses[w.statuses.length - 1].hasted, 2);
  w.player.effects.haste = 0;
  assert.equal(w.game.statusData(w.player).hasted, undefined);
  w.game.command(w.player, 'help haste');
  assert.match(w.text(), /swiftness draught/);
});
