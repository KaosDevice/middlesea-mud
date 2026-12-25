// Burning (design/archive/burning-draft.md, half B; the user's picks, 29 November
// 2026). The fight dice (the burn roll: top of the range) and the fumble
// dice (which roll the catch) are both scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const IMP = 'proving-ground/fire-imp';

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(room = YARD, { gm = false } = {}) {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) acc.gm = true;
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
    raw: () => seen.join('\n'), text: () => plain(seen.join('\n')), clear: () => { seen.length = 0; },
  };
}

const alight = (w, rounds = 3, level = 10) => { w.ch.burning = { rounds, from: 'the fire imp', level }; };

test('the numbers are as approved, and the fire imp is ready in the proving ground', () => {
  const w = world();
  assert.deepEqual(R.BURNING, { chance: 10, rounds: 3 });
  assert.equal(R.burnMax(10), 3);
  assert.equal(R.burnMax(30), 5);
  const imp = w.combat.templates[IMP];
  assert.equal(imp.burns, true);
  assert.deepEqual(imp.resists, ['fire']);
  assert.deepEqual(imp.weak, ['frost']);
  assert.ok(!w.combat.slots.some((s) => s.template === IMP), 'GM spawn only');
  const burners = Object.values(w.combat.templates).filter((t) => t.burns).map((t) => t.id);
  assert.deepEqual(burners.sort(), ['park/hesh', IMP], 'only these burn: Sergeant Hesh has a fire lance');
});

test('a flame attack that lands sets you alight on the fumble dice; a new flame restarts it', () => {
  const w = world();
  const imp = w.combat.spawn(IMP, YARD);
  w.combat.engage(w.player, imp, 0);
  w.ch.hits = 999;
  w.fumbles.pcts.push(false, true); // no critical hit; the flames catch
  w.combat.monsterAttacks(imp, w.player);
  assert.deepEqual(w.ch.burning, { rounds: 3, from: 'the fire imp', level: 10 });
  assert.match(w.raw(), /\{orange\}The fire imp's flames catch your clothes\. You are burning! \(Type "roll" to put them out\.\)\{\/\}/);
  w.ch.burning.rounds = 1;
  w.clear();
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(imp, w.player);
  assert.equal(w.ch.burning.rounds, 3);
  assert.match(w.text(), /catch you again! \(3 rounds again\.\)/);

  w.ch.burning = null;
  w.fumbles.pcts.push(false, false); // the flames don't catch
  w.combat.monsterAttacks(imp, w.player);
  assert.equal(w.ch.burning, null);
});

test('in a fight it burns 1 to (2 + level/10) at the end of each round', () => {
  const w = world();
  const dummy = Object.keys(w.combat.templates).find((id) => w.combat.templates[id].flags.includes('harmless'));
  const m = w.combat.spawn(dummy, YARD);
  w.combat.engage(w.player, m, 2);
  w.dice.pcts.push(false); // your blow misses
  alight(w, 3, 30);
  const hits = w.ch.hits = 50;
  w.combat.round(w.player);
  assert.equal(w.ch.hits, hits - 5, 'the top of 1-5 at level 30');
  assert.equal(w.ch.burning.rounds, 2);
  assert.match(w.text(), /You burn\./);
});

test('out of a fight it burns every 6 seconds and dies out after 3; poison and burning run together', () => {
  const w = world();
  alight(w);
  w.ch.poison = { kind: 'venom', rounds: 5, from: 'the tundra spider' };
  w.ch.hits = 50;
  w.game.tick(5);
  assert.equal(w.ch.burning.rounds, 3);
  for (let i = 0; i < 3; i++) w.game.tick(6);
  assert.equal(w.ch.burning, null);
  assert.equal(w.ch.poison.rounds, 2, 'poison ran alongside');
  assert.equal((w.text().match(/You burn\./g) || []).length, 3);
  assert.match(w.text(), /The flames die out\./);
});

test('burning can kill: you wake at a menhir, the fire out', () => {
  const w = world();
  alight(w);
  w.ch.hits = 1;
  w.game.tick(6);
  assert.equal(w.ch.burning, null);
  assert.match(w.text(), /The fire imp's fire strikes you down\./);
  assert.notEqual(w.ch.room, YARD);
});

test('"roll" puts it out; in a fight it costs your attack; not burning says so', () => {
  const w = world();
  w.game.command(w.player, 'roll');
  assert.match(w.text(), /You aren't on fire\./);
  alight(w);
  w.clear();
  w.game.command(w.player, 'roll');
  assert.equal(w.ch.burning, null);
  assert.match(w.text(), /You drop and roll, and beat out the flames\.$/m);

  const m = w.combat.spawn(IMP, YARD);
  w.combat.engage(w.player, m, 2);
  alight(w);
  w.clear();
  w.game.command(w.player, 'rol');
  assert.equal(w.ch.burning, null);
  assert.equal(w.player.fight.skipNext, true);
  assert.match(w.text(), /costs you your attack this round/);
});

test('the temple puts it out for nothing; "gm heal" and dying put it out too', () => {
  const w = world('west-square/temple', { gm: true });
  alight(w);
  w.ch.coins = 0;
  w.game.command(w.player, 'heal');
  assert.equal(w.ch.burning, null);
  assert.equal(w.ch.coins, 0);
  assert.match(w.text(), /The flames hiss out\./);
  alight(w);
  w.game.command(w.player, 'gm heal me');
  assert.equal(w.ch.burning, null);
  alight(w);
  w.game.death.dies(w.player, { name: 'a wolf' });
  assert.equal(w.ch.burning, null);
});

test('the status bar, score and save show it; help explains it', () => {
  const w = world();
  alight(w, 2);
  w.game.command(w.player, 'score');
  assert.match(w.text(), /Burning: fire from the fire imp, 2 rounds left/);
  assert.equal(w.statuses[w.statuses.length - 1].burning, 2);
  w.game.leave(w.player);
  const again = w.game.enter(w.acc, 'Ana', () => {}, () => {});
  assert.deepEqual(again.character.burning, { rounds: 2, from: 'the fire imp', level: 10 });
  again.character.burning = null;
  assert.equal(w.game.statusData(again).burning, undefined);
  const w2 = world();
  w2.game.command(w2.player, 'help burning');
  assert.match(w2.text(), /type "roll"/);
});

test('a GM can spawn the fire imp; Frost Dart does double to it and Firebolt nothing', () => {
  const w = world(YARD, { gm: true });
  w.game.command(w.player, 'gm spawn fire-imp');
  assert.match(w.text(), /a fire imp appears/);
  const imp = w.combat.monstersIn(YARD).find((m) => m.template === IMP);
  assert.equal(w.combat.elementMult(imp, 'frost'), 2);
  assert.equal(w.combat.elementMult(imp, 'fire'), 0);
  assert.ok(pools(w.ch).hits > 0);
});
