// Use Poison: players' venom (design/archive/player-conditions-draft.md, the first
// piece; the user's picks, 29 November 2026). The fight dice (hits, the
// venom's damage: top of the range) and the fumble dice (the catch and the
// monster's save) are both scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { CLASSES } = require('../server/class-data');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const CELLAR = 'west-square/back-cellar';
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

// Ana as a level-15 rogue who knows Use Poison, with a pot of venom.
function rogue(w, { pot = true } = {}) {
  Object.assign(w.ch, { className: 'rogue', level: 15, skills: ['two-weapons', 'hide', 'dirty-trick', 'use-poison'] });
  w.game.inventory.setUp(w.ch);
  if (pot) w.ch.inventory.push({ t: 'common/blade-venom' });
  return w;
}
const pots = (w) => w.ch.inventory.filter((i) => i.t === 'common/blade-venom').length;
function lurkerFight(w) {
  const m = w.combat.spawn(LURKER, YARD);
  w.combat.engage(w.player, m, 0);
  return m;
}

test('the numbers, the skill lists, the venom and Vesna are as approved', () => {
  const w = world();
  assert.deepEqual(R.PLAYER_VENOM, { chance: 50, rounds: 5 });
  assert.equal(R.monsterSave(15, 15), 25);
  assert.equal(R.monsterSave(17, 15), 35, '5% more per level above you');
  assert.equal(R.monsterSave(10, 15), 5, 'never under 5%');
  assert.equal(R.monsterSave(15, 15, true), 50, 'named monsters 25% more');
  assert.equal(R.monsterSave(40, 15), 95, 'never over 95%');
  assert.deepEqual(CLASSES.rogue.skills.find(([, id]) => id === 'use-poison'), [15, 'use-poison']);
  assert.deepEqual(CLASSES.scout.skills.find(([, id]) => id === 'use-poison'), [25, 'use-poison']);
  const pot = w.game.inventory.templates['common/blade-venom'];
  assert.equal(pot.coats, 'venom');
  assert.equal(pot.value, 20, '2 moons');
  assert.deepEqual(w.game.rooms[CELLAR].shop.sells.map((s) => s.item), ['common/blade-venom']);
});

test('Vesna sells only to those who know Use Poison', () => {
  const w = world(CELLAR);
  w.ch.coins = 100;
  w.game.command(w.player, 'buy venom');
  assert.match(w.text(), /won't sell poison to someone who doesn't know how to use it/);
  assert.equal(w.ch.coins, 100);
  rogue(w, { pot: false });
  w.game.command(w.player, 'buy venom');
  assert.equal(pots(w), 1);
  assert.equal(w.ch.coins, 80);
});

test('"apply" needs the skill and a pot; out of a fight it lasts through the next fight', () => {
  const w = world();
  w.game.command(w.player, 'apply venom');
  assert.match(w.text(), /You don't know how to use poison safely/);
  rogue(w, { pot: false });
  w.clear();
  w.game.command(w.player, 'apply venom');
  assert.match(w.text(), /You have no poison to apply\./);
  w.ch.inventory.push({ t: 'common/blade-venom' }, { t: 'common/blade-venom' });
  w.clear();
  w.game.command(w.player, 'apply venom');
  assert.deepEqual(w.ch.weaponPoison, { kind: 'venom' });
  assert.equal(pots(w), 1, 'one pot used');
  assert.match(w.text(), /It will last through your next fight\./);
  w.game.command(w.player, 'apply venom');
  assert.match(w.text(), /Your weapon is already coated\./);
  assert.equal(pots(w), 1);

  lurkerFight(w);
  assert.equal(w.ch.weaponPoison, null, 'it moves to the fight');
  assert.deepEqual(w.player.fight.venomCoat, { kind: 'venom' });
});

test('a landed blow poisons on the fumble dice unless the monster saves; spirits never', () => {
  const w = rogue(world());
  w.game.command(w.player, 'apply venom');
  const m = lurkerFight(w);
  m.hits = 999;
  w.fumbles.pcts.push(true, true); // it catches; the lurker saves
  w.combat.playerAttacks(w.player, m);
  assert.equal((m.effects || {}).venom, undefined);
  assert.match(w.text(), /The mud-lurker shrugs off your venom\./);
  w.fumbles.pcts.push(true, false); // it catches; no save
  w.combat.playerAttacks(w.player, m);
  assert.equal(m.effects.venom.rounds, 5);
  assert.equal(m.effects.venom.level, 15);
  assert.match(w.text(), /Your venom gets into the mud-lurker!/);
  w.fumbles.pcts.push(false); // doesn't catch
  m.effects.venom.rounds = 2;
  w.combat.playerAttacks(w.player, m);
  assert.equal(m.effects.venom.rounds, 2);

  const wisp = w.combat.spawn('proving-ground/frost-wisp', YARD);
  w.combat.engage(w.player, wisp, 0);
  wisp.hits = 999;
  w.fumbles.pcts.push(true, false);
  w.combat.playerAttacks(w.player, wisp);
  assert.equal((wisp.effects || {}).venom, undefined);
  assert.deepEqual(w.fumbles.pcts, [true, false], 'not even a roll');
});

test('venom burns 1 to (2 + your level / 10) at each round\'s end for 5 rounds, and its kill is yours', () => {
  const w = rogue(world());
  const m = lurkerFight(w);
  m.target = w.player;
  m.effects = { venom: { rounds: 5, by: w.player, level: 15 } };
  m.hits = 50;
  w.combat.elementsTick(w.player);
  assert.equal(m.hits, 47, 'the top of 1-3 at level 15');
  assert.equal(m.effects.venom.rounds, 4);
  assert.match(w.text(), /The mud-lurker shudders as your venom burns\./);
  w.clear();
  m.hits = 5; // nearly dead: its name turns red, and still starts with a capital
  w.combat.elementsTick(w.player);
  assert.match(w.text(), /^The mud-lurker shudders as your venom burns\./m);
  m.hits = 2;
  w.combat.elementsTick(w.player);
  assert.ok(!w.combat.monsters.has(m), 'the venom killed it');
  assert.match(w.text(), /The mud-lurker dies\./, 'your kill: its corpse and experience come to you');
  assert.equal(w.player.fight.foes.size, 0);
});

test('in a fight "apply" costs your attack and lasts that fight only', () => {
  const w = rogue(world());
  lurkerFight(w);
  w.game.command(w.player, 'apply venom');
  assert.equal(w.player.fight.skipNext, true);
  assert.deepEqual(w.player.fight.venomCoat, { kind: 'venom' });
  assert.match(w.text(), /It costs you your attack this round, and lasts the rest of this fight\./);
  w.game.command(w.player, 'score');
  assert.match(w.text(), /coated with venom for the rest of this fight/);
  assert.equal(w.statuses[w.statuses.length - 1].venomCoat, true);
  w.combat.disengage(w.player);
  assert.equal(w.game.usePoison.coated(w.player), false, 'gone with the fight');
  assert.equal(w.game.statusData(w.player).venomCoat, undefined);
});

test('a coat put on before is saved with the character; frozen you can\'t apply; help explains it', () => {
  const w = rogue(world());
  w.game.command(w.player, 'apply venom');
  w.game.leave(w.player);
  const again = w.game.enter(w.acc, 'Ana', () => {}, () => {});
  assert.deepEqual(again.character.weaponPoison, { kind: 'venom' });

  const w2 = rogue(world());
  w2.ch.paralysis = { rounds: 2, from: 'the grave ghoul' };
  w2.game.command(w2.player, 'apply venom');
  assert.match(w2.text(), /You can't move!/);
  assert.equal(pots(w2), 1);
  w2.ch.paralysis = null;
  w2.game.command(w2.player, 'help poison');
  assert.match(w2.text(), /Using poison yourself/);
  w2.game.command(w2.player, 'skills');
  assert.match(w2.text(), /Use Poison \(none\): .* Type "apply"\./);
});

test('"app" is still appeal; "appl" is apply', () => {
  const { shortCommand } = require('../server/game');
  assert.deepEqual(shortCommand('app'), ['appeal']);
  assert.deepEqual(shortCommand('appl'), ['apply']);
  assert.deepEqual(shortCommand('appe'), ['appeal']);
});

// Venom used to wait, neither burning nor wearing off, while the monster
// attacked somebody else (found at level 85; the user: "Yes, fix venom",
// 15 December 2026).
test('your venom burns and wears off while the monster attacks a friend, and its kill is yours', () => {
  const w = rogue(world());
  const acc = w.accounts.register('Second', 'secret1');
  w.accounts.createCharacter(acc, 'Bram');
  w.accounts.finishCharacter(acc, 'Bram', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: YARD, zone: { done: true } });
  const bram = w.game.enter(acc, 'Bram', () => {}, () => {});
  const m = lurkerFight(w);
  w.combat.engage(bram, m, 0);
  m.target = bram;
  m.effects = { venom: { rounds: 2, by: w.player, level: 15 } };
  m.hits = 50;
  w.combat.elementsTick(bram);
  assert.equal(m.hits, 50, "it isn't Bram's venom, so it doesn't burn twice a round");
  w.combat.elementsTick(w.player);
  assert.equal(m.hits, 47);
  assert.equal(m.effects.venom.rounds, 1);
  assert.match(w.text(), /The mud-lurker shudders as your venom burns\./);
  w.combat.elementsTick(w.player);
  assert.equal(m.hits, 44);
  assert.equal(m.effects.venom, null, 'it wears off');
  m.effects.venom = { rounds: 2, by: w.player, level: 15 };
  m.hits = 2;
  w.combat.elementsTick(w.player);
  assert.ok(!w.combat.monsters.has(m), 'the venom killed it');
  assert.match(w.text(), /The mud-lurker dies\./);
  assert.equal(w.player.fight.foes.size, 0);
  assert.equal(bram.fight ? bram.fight.foes.size : 0, 0, "it's gone from Bram's fight too");
});
