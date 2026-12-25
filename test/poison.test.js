// Poison, half A: venom (design/archive/poison-draft.md; approved 29 November
// 2026). The fight dice and the fumble dice (which roll the bite) are
// both scripted here.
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
const TEMPLE = 'west-square/temple';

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

const poisonNow = (w, rounds = R.VENOM.rounds) => { w.ch.poison = { kind: 'venom', rounds, from: 'the tundra spider' }; };

test('the numbers and the world are as approved', () => {
  const w = world();
  assert.deepEqual(R.VENOM, { chance: 10, perRound: 1, rounds: 5 });
  assert.equal(R.CURE_FEE_BITS, 10);
  assert.equal(w.combat.templates['west-road/tundra-spider'].poison, 'venom');
  assert.equal(w.combat.templates['west-road/web-mother'].poison, 'venom');
  const poisonous = Object.values(w.combat.templates).filter((t) => t.poison).map((t) => `${t.id} ${t.poison}`).sort();
  assert.deepEqual(poisonous, ['keelrest/fir-spider numbing', 'near-tundra/frost-web-spider numbing', 'park/mingo numbing', 'tribe-lands/frost-spider numbing', 'west-road/tundra-spider venom', 'west-road/web-mother venom']);
  assert.deepEqual(R.NUMBING, { chance: 10, toHit: 20, rounds: 3 });
  const antidote = w.game.inventory.templates['common/antidote'];
  assert.equal(antidote.cures, 'poison');
  assert.equal(antidote.value, 10);
  const apothecary = Object.values(w.game.rooms).find((r) => r.shop && /apothecary/.test(r.shop.name));
  assert.ok(apothecary.shop.sells.some((s) => s.item === 'common/antidote'));
});

test('a venomous bite that lands poisons you on the fumble dice; others never do', () => {
  const w = world();
  const spider = w.combat.spawn('west-road/tundra-spider', YARD);
  w.combat.engage(w.player, spider, 0);
  w.fumbles.pcts.push(false, true); // no critical hit; the venom takes
  w.combat.monsterAttacks(spider, w.player);
  assert.deepEqual(w.ch.poison, { kind: 'venom', rounds: 5, from: 'the tundra spider' });
  assert.match(w.raw(), /\{green\}The tundra spider's bite burns\. You are poisoned!\{\/\}/);

  w.ch.poison = null;
  w.fumbles.pcts.push(false, false); // the venom doesn't take
  w.combat.monsterAttacks(spider, w.player);
  assert.equal(w.ch.poison, null);

  const other = Object.keys(w.combat.templates).find((id) => !w.combat.templates[id].poison && !w.combat.templates[id].flags.includes('harmless'));
  const m = w.combat.spawn(other, YARD);
  w.combat.engage(w.player, m, 0);
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(m, w.player);
  assert.equal(w.ch.poison, null);
});

test('another bite restarts the 5 rounds instead of stacking', () => {
  const w = world();
  const spider = w.combat.spawn('west-road/web-mother', YARD);
  w.combat.engage(w.player, spider, 0);
  poisonNow(w, 2);
  w.clear();
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(spider, w.player);
  assert.equal(w.ch.poison.rounds, 5);
  assert.match(w.text(), /Fresh venom! \(5 rounds again\.\)/);
});

test('in a fight, venom burns 1 Hit at the end of each round', () => {
  const w = world();
  const dummy = Object.keys(w.combat.templates).find((id) => w.combat.templates[id].flags.includes('harmless'));
  const m = w.combat.spawn(dummy, YARD);
  w.combat.engage(w.player, m, 2);
  w.dice.pcts.push(false); // your blow misses, so the fight goes on
  poisonNow(w);
  const hits = w.ch.hits;
  w.combat.round(w.player);
  assert.equal(w.ch.poison.rounds, 4);
  assert.equal(w.ch.hits, hits - 1);
  assert.match(w.text(), /The venom burns\./);
});

test('out of a fight it ticks every 6 seconds and runs its course after 5', () => {
  const w = world();
  poisonNow(w);
  w.game.tick(5);
  assert.equal(w.ch.poison.rounds, 5);
  w.game.tick(1);
  assert.equal(w.ch.poison.rounds, 4);
  for (let i = 0; i < 4; i++) w.game.tick(6);
  assert.equal(w.ch.poison, null);
  assert.equal((w.text().match(/The venom burns\./g) || []).length, 5);
  assert.match(w.text(), /The venom has run its course\./);
});

test('venom can kill: you wake at a menhir, cured', () => {
  const w = world();
  poisonNow(w);
  w.ch.hits = 1;
  w.game.tick(6);
  assert.equal(w.ch.poison, null);
  assert.match(w.text(), /The tundra spider's venom strikes you down\./);
  assert.match(w.text(), /You have died\./);
  assert.notEqual(w.ch.room, YARD);
  assert.ok(w.ch.hits > 0);
});

test('an antidote cures poison; without poison it stays in your pack', () => {
  const w = world();
  w.game.inventory.setUp(w.ch);
  w.ch.inventory.push({ t: 'common/antidote' });
  w.game.command(w.player, 'drink antidote');
  assert.match(w.text(), /You aren't poisoned\./);
  assert.equal(w.ch.inventory.filter((i) => i.t === 'common/antidote').length, 1);
  poisonNow(w);
  w.clear();
  w.game.command(w.player, 'drink antidote');
  assert.equal(w.ch.poison, null);
  assert.match(w.text(), /You are no longer poisoned\./);
  assert.equal(w.ch.inventory.filter((i) => i.t === 'common/antidote').length, 0);
});

test('the temple\'s "heal" cures poison for a silver moon, on top of the Hits', () => {
  const w = world(TEMPLE);
  w.ch.coins = 100;
  poisonNow(w);
  w.game.command(w.player, 'heal');
  assert.equal(w.ch.poison, null);
  assert.equal(w.ch.coins, 90);
  assert.match(w.text(), /cured of poison, for 1 silver moon/);

  w.clear();
  poisonNow(w);
  w.ch.hits = pools(w.ch).hits - 5;
  w.ch.coins = 20;
  w.game.command(w.player, 'heal');
  assert.equal(w.ch.poison, null);
  assert.equal(w.ch.coins, 5); // 10 for the poison, 5 for the Hits
  assert.equal(w.ch.hits, pools(w.ch).hits);

  w.clear();
  poisonNow(w);
  w.ch.coins = 3;
  w.game.command(w.player, 'heal');
  assert.ok(w.ch.poison, 'still poisoned');
  assert.match(w.text(), /asks 1 silver moon to cure poison, and you can't pay it/);
});

test('"gm heal" clears poison; dying of anything clears it', () => {
  const w = world(YARD, { gm: true });
  poisonNow(w);
  w.game.command(w.player, 'gm heal me');
  assert.equal(w.ch.poison, null);
  poisonNow(w);
  w.game.death.dies(w.player, { name: 'a wolf' });
  assert.equal(w.ch.poison, null);
});

test('the status bar, score and save all show it; logging out doesn\'t cure it', () => {
  const w = world();
  poisonNow(w, 3);
  w.game.command(w.player, 'score');
  assert.match(w.text(), /Poisoned: venom from the tundra spider, 3 rounds left/);
  assert.equal(w.statuses[w.statuses.length - 1].poisoned, 3);
  w.game.leave(w.player);
  const again = w.game.enter(w.acc, 'Ana', () => {}, () => {});
  assert.deepEqual(again.character.poison, { kind: 'venom', rounds: 3, from: 'the tundra spider' });
  again.character.poison = null;
  assert.equal(w.game.statusData(again).poisoned, undefined);
});

test('"help poison" explains it', () => {
  const w = world();
  w.game.command(w.player, 'help poison');
  assert.match(w.text(), /burns away 1 Hit a round for 5 rounds/);
  assert.match(w.text(), /Numbing poison/);
  assert.match(w.text(), /cast cleanse/);
  assert.match(w.text(), /antidote/);
});

// ---------- Half B: numbing poison and Cleanse ----------

const { CLASSES } = require('../server/class-data');

// Another player in the same world and room.
function addPlayer(w, login, name, room = w.ch.room) {
  const acc = w.accounts.register(login, 'secret1');
  w.accounts.createCharacter(acc, name);
  w.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const p = w.game.enter(acc, name, (t) => seen.push(t), () => {});
  seen.length = 0;
  return { p, ch: p.character, text: () => plain(seen.join('\n')) };
}

// Make Ana a level-15 priest who knows Cleanse, with Power to spare.
function priest(w) {
  Object.assign(w.ch, { className: 'priest', caster: 'divine', god: 'ilomadar', level: 15, skills: ['mend', 'cleanse'], power: 20 });
  return w;
}

test('a frost spider\'s bite numbs; one poison at a time, and a new dose restarts it', () => {
  const w = world();
  const spider = w.combat.spawn('tribe-lands/frost-spider', YARD);
  w.combat.engage(w.player, spider, 0);
  w.ch.hits = 999; // a level-23 bite mustn't drop the test character
  poisonNow(w); // venom first
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(spider, w.player);
  assert.deepEqual(w.ch.poison, { kind: 'numbing', rounds: 3, from: 'the frost spider' });
  assert.match(w.raw(), /\{green\}The frost spider's bite stings with cold\. Your arm goes numb and clumsy!\{\/\}/);
  w.ch.poison.rounds = 1;
  w.clear();
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(spider, w.player);
  assert.equal(w.ch.poison.rounds, 3);
  assert.match(w.text(), /Fresh numbing poison! \(3 rounds again\.\)/);
});

test('numbed, your weapon blows are 20% less likely to hit', () => {
  const w = world();
  const dummy = Object.keys(w.combat.templates).find((id) => w.combat.templates[id].flags.includes('harmless'));
  const m = w.combat.spawn(dummy, YARD);
  const chances = [];
  w.dice.pct = (c) => { chances.push(c); return false; };
  w.combat.playerAttacks(w.player, m);
  w.ch.poison = { kind: 'numbing', rounds: 3, from: 'the frost spider' };
  w.combat.playerAttacks(w.player, m);
  const plainChance = R.hitChance(w.combat.attackValue(w.ch), m.defence, 0);
  const numbed = R.hitChance(w.combat.attackValue(w.ch), m.defence, -20);
  assert.equal(chances[0], plainChance);
  assert.equal(chances[1], numbed);
  assert.ok(numbed < plainChance);
  assert.equal(w.game.poison.toHitMod(w.ch), -20);
});

test('numbing does no damage, shows "Numbed", and fades after 3 rounds', () => {
  const w = world();
  w.ch.poison = { kind: 'numbing', rounds: 3, from: 'the frost spider' };
  w.game.prompt(w.player);
  assert.equal(w.statuses[w.statuses.length - 1].poisonWord, 'Numbed');
  w.ch.hits = 5;
  for (let i = 0; i < 3; i++) w.game.tick(6);
  assert.equal(w.ch.poison, null);
  assert.ok(w.ch.hits >= 5, 'no damage');
  assert.doesNotMatch(w.text(), /venom burns/i);
  assert.match(w.text(), /The numbness fades\./);
});

test('Cleanse is on the priest list at 15 and the holy warrior list at 25, for 3 Power', () => {
  assert.deepEqual(CLASSES.priest.skills.find(([, id]) => id === 'cleanse'), [15, 'cleanse']);
  assert.deepEqual(CLASSES['holy warrior'].skills.find(([, id]) => id === 'cleanse'), [25, 'cleanse']);
  const w = world();
  w.game.command(w.player, 'help poison');
  assert.match(w.text(), /level 15/);
});

test('cast cleanse on yourself, out of a fight: cured, 3 Power spent; not poisoned costs nothing', () => {
  const w = priest(world());
  w.game.command(w.player, 'cast cleanse');
  assert.match(w.text(), /You aren't poisoned, paralyzed or slowed\./); // Cleanse ends those too (conditions half A)
  assert.equal(w.ch.power, 20);
  w.ch.poison = { kind: 'numbing', rounds: 3, from: 'the frost spider' };
  w.clear();
  w.game.command(w.player, 'cast cleanse me');
  assert.equal(w.ch.poison, null);
  assert.equal(w.ch.power, 17);
  assert.match(w.text(), /You cast Cleanse\. Feeling floods back into your arm\. You are no longer poisoned\./);
});

test('cast cleanse <name> cures another player here; not someone elsewhere', () => {
  const w = priest(world());
  const bob = addPlayer(w, 'Other', 'Bob');
  bob.ch.poison = { kind: 'venom', rounds: 4, from: 'the web-mother' };
  w.game.command(w.player, 'cast cleanse bob');
  assert.equal(bob.ch.poison, null);
  assert.match(w.text(), /You cast Cleanse on Bob\. The poison leaves them\./);
  assert.match(bob.text(), /Ana casts Cleanse on you\. The venom's burn fades\. You are no longer poisoned\./);
  const cara = addPlayer(w, 'Third', 'Cara', 'west-square/west-square');
  cara.ch.poison = { kind: 'venom', rounds: 4, from: 'the web-mother' };
  w.clear();
  w.game.command(w.player, 'cast cleanse cara');
  assert.match(w.text(), /You don't see "cara" here\./);
  assert.ok(cara.ch.poison);
});

test('in a fight, Cleanse waits for your turn and uses your action', () => {
  const w = priest(world());
  const dummy = Object.keys(w.combat.templates).find((id) => w.combat.templates[id].flags.includes('harmless'));
  const m = w.combat.spawn(dummy, YARD);
  w.combat.engage(w.player, m, 2);
  poisonNow(w);
  w.game.command(w.player, 'cast cleanse');
  assert.match(w.text(), /You prepare to cast Cleanse\./);
  assert.ok(w.ch.poison, 'not yet');
  w.combat.round(w.player);
  assert.equal(w.ch.poison, null);
  assert.equal(w.ch.power, 17);
  assert.match(w.text(), /You cast Cleanse\./);
  assert.doesNotMatch(w.text(), /You (attack|close in)/); // the turn went on the spell
});
