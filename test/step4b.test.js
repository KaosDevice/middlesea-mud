// Build step 4 (half B) tests: hunters following you, gun-shy monsters
// running off, the opening strike, and fights with several monsters or
// several players. Uses scripted dice, like the half A tests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { AREA_RESET_SECONDS } = require('../server/combat');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function arena(room = 'proving-ground/yard') {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  const join = (name, where = room) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    acc.characters.find((c) => c.name === name).room = where;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    return { player, seen, text: () => seen.join('\n'), clear: () => { seen.length = 0; } };
  };
  return { ...made, dice, join, combat: made.game.combat };
}

test('hunters may follow you when you flee, still hurt, at close range', () => {
  const a = arena();
  const you = a.join('Ana');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.combat.engage(you.player, wolf, 0);
  wolf.hits -= 7;
  // flee succeeds; exit 1 of north/east/south/down is east; the wolf follows.
  a.dice.pcts.push(true, true); a.dice.ranges.push(1);
  a.game.command(you.player, 'flee');
  assert.equal(you.player.character.room, 'proving-ground/wolf-run');
  assert.equal(wolf.room, 'proving-ground/wolf-run');
  assert.equal(wolf.target, you.player);
  assert.equal(you.player.fight.foes.get(wolf), 1, 'at close');
  assert.equal(wolf.hits, wolf.maxHits - 7, 'still hurt');
  assert.match(you.text(), /The tundra wolf follows you!/);
});

test('a hunter that doesn\'t follow, and a monster that isn\'t a hunter, stay behind', () => {
  const a = arena();
  const you = a.join('Ana');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.engage(you.player, wolf, 0);
  a.combat.engage(you.player, rat, 0);
  a.dice.pcts.push(true, false); a.dice.ranges.push(0); // flee north; the wolf doesn't follow
  a.game.command(you.player, 'flee');
  assert.equal(you.player.character.room, 'proving-ground/rat-pit');
  assert.equal(wolf.room, 'proving-ground/yard');
  assert.equal(rat.room, 'proving-ground/yard', 'rats are not hunters');
  assert.equal(you.player.fight, null);
  assert.equal(wolf.hits, wolf.maxHits, 'left alone, it catches its breath');
});

test('gun-shy monsters may run from a firearm hit, then come back or not', () => {
  const a = arena();
  const you = a.join('Ana');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.combat.engage(you.player, wolf, 0);
  a.dice.pcts.push(false);
  assert.equal(a.combat.moraleCheck(wolf, 1), false, 'held its nerve');
  a.dice.pcts.push(true);
  assert.equal(a.combat.moraleCheck(wolf, 1), true, 'ran');
  assert.equal(wolf.room, null);
  assert.equal(you.player.fight, null, 'with nothing left, the fight is over');
  assert.match(you.text(), /The tundra wolf flees in terror!/);
  a.game.tick(3 * R.ROUND_SOLO - 1);
  assert.equal(wolf.room, null, 'away for 3 rounds');
  a.dice.pcts.push(true); // it comes back
  a.game.tick(1);
  assert.equal(wolf.room, 'proving-ground/yard');
  assert.equal(you.player.fight.foes.get(wolf), 2, 'and picks the fight up again from far');

  // The other ending: it never comes back, and the area refills it later.
  const b = arena('proving-ground/wolf-run');
  const me = b.join('Bor');
  const [wolf2] = b.combat.monstersIn('proving-ground/wolf-run');
  b.combat.engage(me.player, wolf2, 0);
  b.dice.pcts.push(true); b.combat.moraleCheck(wolf2, 1);
  b.dice.pcts.push(false); b.game.tick(3 * R.ROUND_SOLO);
  assert.equal(b.combat.monsters.has(wolf2), false, 'gone for good');
  b.game.tick(AREA_RESET_SECONDS);
  assert.equal(b.combat.monstersIn('proving-ground/wolf-run').length, 1, 'refilled');

  const c = arena();
  c.join('Cyr');
  const bandit = c.combat.spawn('proving-ground/bandit', 'proving-ground/yard');
  assert.equal(c.combat.moraleCheck(bandit, 99), false, 'bandits are not gun-shy');
});

test('fleeing: one try per round, so it can\'t be spammed', () => {
  const a = arena();
  const you = a.join('Ana');
  const rat = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  a.combat.engage(you.player, rat, 0);
  a.dice.pcts.push(false); // the first try fails
  a.game.command(you.player, 'flee');
  you.clear();
  a.game.command(you.player, 'flee');
  assert.match(you.seen[0], /still trying to get away/);
  assert.equal(you.player.character.room, 'proving-ground/yard');
  a.dice.pcts.push(false); // next round: your action is skipped (no roll); the rat's bite misses
  a.combat.round(you.player);
  a.dice.pcts.push(true); a.dice.ranges.push(0);
  a.game.command(you.player, 'flee');
  assert.equal(you.player.character.room, 'proving-ground/rat-pit', 'a new round, a new try');
});

test('opening strike from hiding: starts in melee, +20% to hit, double damage, once', () => {
  const a = arena();
  const you = a.join('Ana');
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  a.combat.disengage(you.player); // it ambushed on arrival; start clean
  beast.target = null;
  you.player.fight = null;
  a.game.command(you.player, 'gm hide');
  you.clear();
  a.dice.pcts.push(true, false); a.dice.ranges.push(4); // hit, no critical, club 4
  const before = beast.hits;
  a.game.command(you.player, 'kill beastman');
  assert.match(you.text(), /You strike at the beastman raider from hiding!/);
  assert.equal(beast.hits, before - (8 - beast.armourRed), 'double damage, less its armour');
  assert.equal(you.player.hidden, false, 'no longer hidden');
  assert.equal(you.player.fight.opening, false, 'only the first blow');
});

test('several monsters: when one dies, the fourth steps in, and you move on', () => {
  const a = arena();
  const you = a.join('Ana');
  you.player.character.hits = 999;
  const rats = [];
  for (let i = 0; i < 4; i++) {
    const r = a.combat.spawn('proving-ground/rat', 'proving-ground/yard');
    a.combat.engage(you.player, r, 0);
    rats.push(r);
  }
  // Record exactly which rats attack each round.
  const attacked = [];
  const real = a.combat.monsterAttacks.bind(a.combat);
  a.combat.monsterAttacks = (m, p) => { attacked.push(rats.indexOf(m)); return real(m, p); };

  a.dice.pcts.push(false); // round 1: your swing misses; rats 0, 1, 2 attack, rat 3 waits
  a.combat.round(you.player);
  assert.deepEqual(attacked, [0, 1, 2]);

  attacked.length = 0;
  you.player.fight.target = rats[0];
  rats[0].hits = 1;
  a.dice.pcts.push(true, false); a.dice.ranges.push(2); // round 2: you kill rat 0
  a.combat.round(you.player);
  assert.deepEqual(attacked, [1, 2, 3], 'the waiting rat took the dead one\'s place');
  a.dice.pcts.push(false);
  a.combat.round(you.player);
  assert.ok(you.player.fight.target && you.player.fight.target !== rats[0], 'you turn to the next rat');
});

test('two players: both earn experience; when one flees or falls, it turns on the other, still hurt', () => {
  const a = arena();
  const ana = a.join('Ana');
  const bor = a.join('Bor');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.combat.engage(ana.player, wolf, 0);
  a.combat.engage(bor.player, wolf, 0);
  assert.equal(wolf.target, ana.player);
  wolf.hits -= 5;
  a.dice.pcts.push(true, false); a.dice.ranges.push(0); // Ana flees north; the wolf doesn't follow
  a.game.command(ana.player, 'flee');
  assert.equal(wolf.target, bor.player, 'it turns on Bor');
  assert.equal(wolf.hits, wolf.maxHits - 5, 'and keeps its wounds');

  const b = arena();
  const cyr = b.join('Cyr');
  const dan = b.join('Dan');
  const beast = b.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  for (const p of [cyr, dan]) { b.combat.disengage(p.player); p.player.fight = null; }
  beast.target = null;
  b.combat.engage(cyr.player, beast, 0);
  b.combat.engage(dan.player, beast, 0);
  beast.hits = 1;
  b.combat.sharing.hurt(beast, cyr.player, 5); // Cyr wounded it earlier
  b.dice.pcts.push(true, false); b.dice.ranges.push(3);
  b.combat.playerAttacks(dan.player, beast);
  // Two who hurt it: 75% each (design/archive/sharing-draft.md, 15 December 2026).
  const xp = Math.round(R.experienceFor(1, beast) * 0.75);
  assert.match(cyr.text(), new RegExp(`You gain ${xp} experience`));
  assert.match(dan.text(), new RegExp(`You gain ${xp} experience`));
  assert.equal(cyr.player.fight.foes.size, 0, 'Cyr has nothing left to fight');
  b.combat.round(cyr.player);
  assert.equal(cyr.player.fight, null, 'Cyr\'s fight ends: nothing left to fight');
});

test('a monster\'s name turns red in fight messages at 25% of its Hits or less', () => {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = 'proving-ground/yard';
  const seen = [];
  const p = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {});
  const c = made.game.combat;
  const wolf = c.spawn('proving-ground/wolf', 'proving-ground/yard'); // 28 Hits
  c.engage(p, wolf, 0);
  seen.length = 0;
  wolf.hits = 9; // above 25% (7)
  dice.pcts.push(true, false); dice.ranges.push(2);
  c.playerAttacks(p, wolf); // down to 7: exactly 25%
  dice.pcts.push(false);
  c.monsterAttacks(wolf, p);
  assert.equal(seen[0], 'You graze {red}the tundra wolf{/} with your knotted club.');
  assert.equal(seen[1], '{red}The tundra wolf{/} misses you.');
  wolf.hits = 8;
  dice.pcts.push(false);
  c.monsterAttacks(wolf, p);
  assert.equal(seen[2], 'The tundra wolf misses you.', 'above 25%: plain');
});
