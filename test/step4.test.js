// Build step 4 (half A) tests: monsters, fights, range bands, Will rolls,
// fleeing, experience and levels, respawning. Most tests use "scripted
// dice": each roll is chosen by the test, so every formula can be checked.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const R = require('../server/combat-rules');
const { AREA_RESET_SECONDS, CORPSE_ROT_SECONDS } = require('../server/combat');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, ''); // drop colour markers

// Scripted dice: pct() and range() answer from lists; when a list runs
// out, pct succeeds and range gives the highest number.
function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

// A game with the real area files and a GM dwarf (Strength 10, Dexterity 9,
// Health 11, Will 11: 22 Hits) standing in the given room.
function arena(room = 'proving-ground/yard', { ancestry = 'dwarf', extra = {}, dice = scripted() } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  const join = (name, where = room) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry, spend: { ...EVEN }, ...extra });
    acc.characters.find((c) => c.name === name).room = where;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    return { player, seen, text: () => seen.join('\n'), clear: () => { seen.length = 0; } };
  };
  return { ...made, dice, join, combat: made.game.combat };
}

const only = (a, room) => {
  for (const m of [...a.combat.monsters]) if (m.room === room) a.combat.monsters.delete(m);
};

test('monsters load from area files and appear in their rooms', () => {
  const a = arena('proving-ground/rat-pit');
  const rats = a.combat.monstersIn('proving-ground/rat-pit');
  assert.equal(rats.length, 2);
  assert.equal(rats[0].hits, R.monsterStats(1, 'weak').hits, 'a weak level 1 monster has half Hits');
  const you = a.join('Ana');
  a.game.command(you.player, 'look');
  assert.match(you.text(), /A mine rat is here\.\nA mine rat is here\./);
  assert.equal(a.combat.monstersIn('proving-ground/wolf-run')[0].speed, 2, 'the wolf is fast');
});

test('monster mistakes in area files are caught with their line', () => {
  const file = (body) => buildWorld({ 'm.txt': `area: m\nroom: r\nname: R\ndescription:\n  A room.\n${body}` }, null).errors;
  assert.match(file('monster: x\nname: X\nlevel: zero\ndescription:\n  X.')[0].msg, /Level must be/);
  assert.equal(file('monster: x\nname: X\nlevel: 2\nflags: sneaky\ndescription:\n  X.')[0].line, 9);
  assert.match(file('monster: x\nname: X\nlevel: 2\nspawn: nowhere\ndescription:\n  X.')[0].msg, /spawns in "nowhere"/);
  assert.match(file('monster: x\nname: X\nlevel: 2')[0].msg, /no description/);
});

test('consider: colour and words follow the level difference', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.spawn('proving-ground/beastman', 'proving-ground/yard'); // level 6: red to a level 1
  you.clear();
  a.game.command(you.player, 'consider rat');
  // Consider shows the description too, like look and examine.
  assert.match(you.seen[0], /^A mine rat: A rat the size of a small cat/);
  assert.equal(you.seen[0].split('\n')[1], 'The mine rat would be a fair fight.');
  a.game.command(you.player, 'con beastman');
  assert.equal(you.seen[1].split('\n')[1], 'The beastman raider would be madness to fight.');
  assert.equal(R.colourFor(1, 6), 'red');
  assert.equal(R.colourFor(10, 1), 'grey');
  assert.equal(R.colourFor(5, 2), 'green');
  assert.equal(R.colourFor(1, 4), 'yellow');
});

test('range bands: fights you start begin at far; both sides close in', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.game.command(you.player, 'kill rat');
  // Round 1: you move far -> close, the rat moves close -> melee.
  assert.equal(you.player.fight.foes.get(rat), 0);
  assert.match(you.text(), /You close in on the mine rat\.\nThe mine rat closes to melee with you\./);

  const b = arena('proving-ground/yard');
  const me = b.join('Bor');
  const wolf = b.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  b.dice.pcts.push(false); // your first swing... there is none; the wolf's bite misses
  b.game.command(me.player, 'kill wolf');
  assert.equal(me.player.fight.foes.get(wolf), 0, 'a fast monster closes two bands in one round');
});

test('ambush: aggressive monsters attack on sight, at close; tunnels have no far', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  a.game.command(you.player, 'south'); // into the bandit camp
  const bandit = a.combat.monstersIn('proving-ground/bandit-camp')[0];
  assert.equal(you.player.fight.foes.get(bandit), 1, 'starts at close');
  assert.match(you.text(), /A bandit attacks you!/);
  assert.equal(you.player.fight.roundIn, 2, 'a moment to react before the first round');

  const b = arena('proving-ground/beast-tunnel');
  const me = b.join('Bor');
  const beast = b.combat.monstersIn('proving-ground/beast-tunnel')[0];
  b.combat.disengage(me.player);
  b.combat.engage(me.player, beast, 2);
  assert.equal(me.player.fight.foes.get(beast), 1, 'no far in a tunnel');
});

test('hitting: chance, damage, Strength bonus and criticals', () => {
  // Your Attack is Dexterity 9 + half level 0 = 9 against the rat's Defence 8:
  // 70 + 2 = 72%. Club 2-6, Strength 10 gives +0.
  assert.equal(R.hitChance(9, 8), 72);
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.engage(you.player, rat, 0);
  you.player.fight.target = rat;
  const start = rat.hits;
  // pct: your hit lands, no critical; range: club rolls 4.
  a.dice.pcts.push(true, false); a.dice.ranges.push(4);
  a.combat.playerAttacks(you.player, rat);
  assert.equal(rat.hits, start - 4);
  // A critical: 6 x 1.5 = 9.
  a.dice.pcts.push(true, true); a.dice.ranges.push(6);
  const before = rat.hits;
  a.combat.playerAttacks(you.player, rat);
  assert.ok(rat.hits === before - 9 || rat.hits <= 0);
  assert.match(you.text(), /A critical blow!/);
  // A miss.
  you.clear();
  const b = arena('proving-ground/yard');
  const me = b.join('Bor');
  const wolf = b.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  b.dice.pcts.push(false);
  b.combat.playerAttacks(me.player, wolf);
  assert.equal(me.seen[0], 'You miss the tundra wolf with your knotted club.');
});

test('numbers on adds damage figures', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.game.command(you.player, 'numbers on');
  you.clear();
  a.dice.pcts.push(true, false); a.dice.ranges.push(3);
  a.combat.playerAttacks(you.player, wolf);
  assert.match(you.seen[0], /\(3\)$/);
});

test('at most three monsters attack you in a round', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  you.player.character.hits = 999; // so nobody falls during the count
  const rats = [];
  for (let i = 0; i < 5; i++) {
    const r = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
    a.combat.engage(you.player, r, 0);
    rats.push(r);
  }
  a.dice.pcts.push(false); // your swing misses; every rat bite then hits
  you.clear();
  a.combat.round(you.player);
  const bites = you.seen.filter((t) => /^The mine rat (grazes|hits|mauls) you/.test(t));
  assert.equal(bites.length, 3);
});

test('Will: a big blow can knock you down for a round (dwarves are Steady)', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana'); // 22 Hits, so 8 or more is a big blow
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  a.combat.engage(you.player, beast, 0);
  a.dice.pcts.push(true, false); a.dice.ranges.push(8); // hit, then the Will roll fails
  a.combat.monsterAttacks(beast, you.player);
  assert.equal(you.player.character.hits, 14);
  assert.equal(you.player.fight.stunned, true);
  assert.match(you.text(), /knocks you off your feet/);
  // The Steady bonus: Will 11 gives 53%, +10% for dwarves.
  assert.equal(R.willChance(11, 10), 63);
});

test('Will at 0 Hits keeps you up until the next hit; halflings get Lucky first', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  a.combat.engage(you.player, beast, 0);
  you.player.character.hits = 3;
  a.dice.pcts.push(true, true); a.dice.ranges.push(9); // hit for 9; the Will roll passes
  a.combat.monsterAttacks(beast, you.player);
  assert.equal(you.player.character.hits, 0);
  assert.equal(you.player.fight.atZero, true);
  a.dice.pcts.push(true); a.dice.ranges.push(2); // the next hit that lands drops you
  a.combat.monsterAttacks(beast, you.player);
  assert.equal(you.player.character.room, 'west-square/menhir', 'you die and wake at the first menhir');

  const b = arena('proving-ground/yard', { ancestry: 'halfling' });
  const me = b.join('Bor');
  const beast2 = b.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  b.combat.engage(me.player, beast2, 0);
  me.player.character.hits = 3;
  b.dice.pcts.push(true); b.dice.ranges.push(9);
  b.combat.monsterAttacks(beast2, me.player);
  assert.equal(me.player.character.hits, 3, 'Lucky: the blow that would drop you misses');
  assert.equal(me.player.fight.luckyUsed, true);
});

// Step 6 replaced the stand-in (wake in West Square with half your Hits):
// the proving ground has no route to a menhir, so you wake at the first
// menhir, outside the West Gate, with a quarter. More in step6.test.js.
test('falling in a fight: the fight ends and you wake at a menhir', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  a.combat.engage(you.player, beast, 0);
  beast.hits -= 5;
  you.player.character.hits = 1;
  a.dice.pcts.push(true, false); a.dice.ranges.push(5); // hit; the Will roll at 0 fails
  a.combat.monsterAttacks(beast, you.player);
  assert.equal(you.player.character.room, 'west-square/menhir');
  assert.equal(you.player.character.hits, 6, 'a quarter of 22, rounded up');
  assert.equal(you.player.fight, null);
  assert.equal(beast.target, null);
  assert.equal(beast.hits, beast.maxHits, 'the monster catches its breath');
  assert.match(you.text(), /You have died\.\nYou wake on the cold ground beside a standing stone/);
});

test('fleeing: a failed try costs your next action; success runs out an exit', () => {
  // Base 60% since 29 November 2026 (was 50%).
  assert.equal(R.fleeChance(9, 0), 77, 'nothing in melee: +20%');
  assert.equal(R.fleeChance(9, 2), 27, 'two in melee: -30%');
  assert.equal(R.fleeChance(12, 1), 51, 'Dexterity 12 against one');
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.engage(you.player, rat, 0);
  a.game.command(you.player, 'north');
  assert.match(you.text(), /You're fighting!/);
  a.dice.pcts.push(false);
  a.game.command(you.player, 'flee');
  assert.equal(you.player.fight.skipNext, true);
  a.dice.pcts.push(false); // the next round: your action is skipped; the rat's bite misses
  a.combat.round(you.player);
  assert.equal(you.player.fight.skipNext, false, 'the lost action has been used up');
  a.dice.pcts.push(true); a.dice.ranges.push(0); // flee succeeds, first exit (north)
  a.game.command(you.player, 'flee');
  assert.equal(you.player.character.room, 'proving-ground/rat-pit');
  assert.equal(you.player.fight, null);
  assert.equal(rat.target, null);
});

test('experience by level difference, levelling up, and Quick learners', () => {
  assert.equal(R.experienceFor(1, { level: 1, kind: 'weak' }), 10);
  assert.equal(R.experienceFor(1, { level: 4, kind: 'ordinary' }), 52, 'yellow: x1.3');
  assert.equal(R.experienceFor(10, { level: 1, kind: 'ordinary' }), 1, 'grey: x0.05');
  assert.equal(R.experienceFor(3, { level: 3, kind: 'tough' }), 60, 'tough: x2');
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  a.game.gainExperience(you.player, R.experienceToNext(1) + 5);
  assert.equal(you.player.character.level, 2);
  assert.equal(you.player.character.xp, 5);
  assert.equal(you.player.character.hits, 23, 'a level adds a Hit');
  assert.match(you.text(), /You have reached level 2!/);

  const h = arena('proving-ground/yard', { ancestry: 'human', extra: { choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'dwarvish' } });
  const hu = h.join('Hana');
  h.game.gainExperience(hu.player, 50);
  assert.match(hu.text(), /You gain 55 experience\./, 'humans get +10%');
});

test('a whole fight with real dice ends, gives experience and leaves a corpse', () => {
  const { makeRng } = require('../server/rng');
  const a = arena('proving-ground/yard', { dice: makeRng(7) });
  const you = a.join('Ana');
  a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.game.command(you.player, 'kill rat');
  for (let i = 0; i < 40 && you.player.fight; i++) a.game.tick(6);
  assert.equal(you.player.fight, null);
  // With seed 7 the rat dies in 5 rounds (checked by hand: the full text reads
  // close in, melee, hit, maul, hit, hit hard, dies).
  assert.match(you.text(), /The mine rat dies\.\nYou gain 10 experience\.\nThe fight is over\./);
  a.game.command(you.player, 'look');
  assert.match(you.text(), /The corpse of a mine rat lies here\./);
});

test('rounds: 6 seconds alone, 4 with another player fighting in the room', () => {
  const a = arena('proving-ground/yard');
  const ana = a.join('Ana');
  assert.equal(a.combat.roundLength(ana.player), R.ROUND_SOLO);
  const bor = a.join('Bor');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.engage(bor.player, rat, 2);
  assert.equal(a.combat.roundLength(ana.player), R.ROUND_GROUP);
});

test('mid-fight only Stamina comes back, 1 point every 2 rounds', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  const ch = you.player.character;
  ch.hits = 10; ch.stamina = 10;
  you.player.character.hits = 10;
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  beast.attack = -100; // it can't hit, so Hits stay put
  a.combat.engage(you.player, beast, 2);
  a.dice.pcts.push(false, false, false, false); // nobody hits anything
  a.game.tick(6); a.game.tick(6);
  assert.equal(ch.hits, 10, 'no Hits back mid-fight');
  assert.equal(ch.stamina, 11, 'one Stamina after two rounds');
});

test('areas refill every 10 minutes; corpses rot after 5', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana', 'proving-ground/rat-pit');
  const [rat] = a.combat.monstersIn('proving-ground/rat-pit');
  a.combat.engage(you.player, rat, 0);
  rat.hits = 1;
  a.dice.pcts.push(true, false); a.dice.ranges.push(3);
  a.combat.playerAttacks(you.player, rat);
  assert.equal(a.combat.monstersIn('proving-ground/rat-pit').length, 1);
  assert.equal(a.combat.corpses.get('proving-ground/rat-pit').length, 1);
  a.game.tick(CORPSE_ROT_SECONDS);
  assert.equal(a.combat.corpses.has('proving-ground/rat-pit'), false, 'the corpse rotted');
  a.game.tick(AREA_RESET_SECONDS - CORPSE_ROT_SECONDS);
  assert.equal(a.combat.monstersIn('proving-ground/rat-pit').length, 2, 'the area refilled');
});

test('GM spawn and level', () => {
  const a = arena('proving-ground/yard');
  const you = a.join('Ana');
  a.game.command(you.player, 'gm spawn wolf');
  assert.equal(a.combat.monstersIn('proving-ground/yard').length, 1);
  a.game.command(you.player, 'gm level 6');
  assert.equal(you.player.character.level, 6);
  assert.equal(you.player.character.hits, 27, '22 + 5 levels');
});
