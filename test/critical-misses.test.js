// Critical misses, dropped weapons, misfires and monster critical hits
// (approved 27 November 2026, design/archive/critical-misses-draft.md). The fight's
// dice and the fumble dice are both scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { NEVER } = require('../server/rng');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// Scripted dice: queued answers, then a default.
function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function arena(room = 'proving-ground/yard') {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  seen.length = 0;
  const text = () => seen.join('\n');
  const clear = () => { seen.length = 0; };
  const fightWith = (template) => {
    const m = made.game.combat.spawn(template, room);
    made.game.combat.engage(player, m, 0);
    return m;
  };
  return { ...made, dice, fumbles, player, ch: player.character, text, clear, combat: made.game.combat, fightWith };
}

test('the numbers are the approved ones', () => {
  assert.equal(R.CRIT_MISS_PCT, 5);
  assert.equal(R.FUMBLE_PCT, 10);
  assert.equal(R.MISFIRE_PCT, 2);
  assert.equal(R.MONSTER_CRIT_PCT, 3);
  assert.deepEqual(R.SELF_INJURY, [1, 3]);
});

test('tests that script the fight dice get no fumbles; the game rolls its own', () => {
  assert.equal(createServer({ dataDir: tempDir(), log: () => {}, rng: scripted(true) }).game.combat.fumbles, NEVER);
  const real = createServer({ dataDir: tempDir(), log: () => {} }).game.combat.fumbles;
  assert.notEqual(real, NEVER);
  assert.equal(typeof real.pct, 'function');
});

test('a critical miss loses your next turn', () => {
  const a = arena();
  const rat = a.fightWith('proving-ground/rat');
  a.dice.pcts.push(false); // your blow misses
  a.fumbles.pcts.push(true, false); // a critical miss; the weapon stays in hand
  a.combat.playerAttacks(a.player, rat);
  assert.match(a.text(), /You miss .*\nYou swing wide and lose your footing\. \(You lose your next turn\.\)/);
  assert.equal(a.player.fight.lose, 1);
  a.clear();
  const before = rat.hits;
  a.combat.round(a.player);
  assert.match(a.text(), /You get your balance back\./);
  assert.doesNotMatch(a.text(), /You (hit|miss|graze)/);
  assert.equal(rat.hits, before);
  assert.equal(a.player.fight && a.player.fight.lose, 0);
});

test('1 in 10 critical misses knock your weapon to your feet; "get" puts it back in your hand and uses your turn', () => {
  const a = arena();
  const rat = a.fightWith('proving-ground/rat');
  rat.hits = 999;
  assert.equal(a.ch.equipment.main.t, 'common/club-shoddy');
  a.dice.pcts.push(false);
  a.fumbles.pcts.push(true, true);
  a.combat.playerAttacks(a.player, rat);
  assert.match(a.text(), /Your knotted club \(shoddy\) flies out of your hand and lands at your feet! \(You lose your next turn\. "get club" to pick it up; in a fight that uses your turn\.\)/);
  assert.equal(a.ch.equipment.main, undefined);
  assert.ok((a.game.inventory.floor.get('proving-ground/yard') || []).some((i) => i.t === 'common/club-shoddy'));
  // Meanwhile you fight with your fists.
  a.player.fight.lose = 0;
  a.clear();
  a.dice.pcts.push(true, false);
  a.combat.playerAttacks(a.player, rat);
  assert.match(a.text(), /with your fists/);
  // Picking it up: back in your hand, and your next turn is used.
  a.clear();
  a.game.command(a.player, 'get club');
  assert.match(a.text(), /You snatch up the knotted club \(shoddy\) and grip it again\./);
  assert.equal(a.ch.equipment.main.t, 'common/club-shoddy');
  assert.equal(a.ch.equipment.main.fumbled, undefined);
  assert.equal(a.player.fight.skipNext, true);
});

test('a knocked-away weapon counts as dropped: gone after 20 minutes if left', () => {
  const a = arena();
  const rat = a.fightWith('proving-ground/rat');
  a.dice.pcts.push(false);
  a.fumbles.pcts.push(true, true);
  a.combat.playerAttacks(a.player, rat);
  a.combat.disengage(a.player);
  a.player.fight = null;
  a.game.tick(20 * 60);
  assert.ok(!(a.game.inventory.floor.get('proving-ground/yard') || []).some((i) => i.t === 'common/club-shoddy'));
});

test('a spell misfires: the Power is spent and nothing happens', () => {
  const a = arena();
  Object.assign(a.ch, { className: 'mage', caster: 'arcane', skills: ['firebolt', 'mage-armour'], level: 5 });
  a.ch.power = 15;
  a.fumbles.pcts.push(true);
  a.clear();
  a.game.command(a.player, 'cast mage-armour');
  assert.match(a.text(), /Your Mage Armour fizzles out\. \(The Power is spent\.\)/);
  assert.ok(a.ch.power < 15);
  assert.ok(!((a.player.effects || {}).armour > 0));
  // A long spell that misfires when it would land.
  const rat = a.fightWith('proving-ground/rat');
  const before = rat.hits;
  a.player.fight.casting = { id: 'firebolt', target: rat };
  a.fumbles.pcts.push(true);
  a.clear();
  a.game.skills.finishCasting(a.player);
  assert.match(a.text(), /Your Firebolt fizzles out\./);
  assert.equal(rat.hits, before);
});

test('monster critical hits: 3%, half as much damage again', () => {
  const a = arena();
  const bandit = a.fightWith('proving-ground/bandit');
  a.ch.hits = 99;
  a.dice.pcts.push(true, true); // it hits; you keep your feet
  a.dice.ranges.push(bandit.max);
  a.fumbles.pcts.push(true); // a critical hit
  a.combat.monsterAttacks(bandit, a.player);
  assert.match(a.text(), /The bandit lands a vicious blow!/);
  const reduce = Math.floor(a.game.inventory.armourTotal(a.ch) / 4);
  assert.equal(99 - a.ch.hits, Math.max(1, Math.floor(bandit.max * 1.5) - reduce));
});

test('a monster\'s critical miss loses its next attack', () => {
  const a = arena();
  const rat = a.fightWith('proving-ground/rat');
  a.dice.pcts.push(false);
  a.fumbles.pcts.push(true, false);
  a.combat.monsterAttacks(rat, a.player);
  assert.match(a.text(), /The mine rat lunges, misses and stumbles\./);
  assert.equal(rat.skip, 1);
});

test('1 in 10 of those: a weapon is dropped, tooth and claw hurts itself, a spirit only stumbles', () => {
  const a = arena();
  const bandit = a.fightWith('proving-ground/bandit');
  a.dice.pcts.push(false);
  a.fumbles.pcts.push(true, true);
  a.combat.monsterAttacks(bandit, a.player);
  assert.match(a.text(), /The bandit's weapon clatters to the ground\./);
  assert.equal(bandit.skip, 2);
  // It spends two rounds: one stumbling, one picking the weapon up.
  a.dice.pcts.push(false, false, false, false); // your blows miss
  a.clear(); a.combat.round(a.player);
  assert.match(a.text(), /The bandit gathers itself\./);
  a.clear(); a.combat.round(a.player);
  assert.match(a.text(), /The bandit snatches up its weapon\./);
  assert.equal(bandit.skip, 0);

  const w = arena();
  const wolf = w.fightWith('proving-ground/wolf');
  const hits = wolf.hits;
  w.dice.pcts.push(false);
  w.fumbles.pcts.push(true, true);
  w.fumbles.ranges.push(2);
  w.combat.monsterAttacks(wolf, w.player);
  assert.match(w.text(), /The tundra wolf overreaches and hurts itself\./);
  assert.equal(wolf.hits, hits - 2);

  const s = arena();
  const wisp = s.fightWith('proving-ground/frost-wisp');
  s.dice.pcts.push(false);
  s.fumbles.pcts.push(true, true); // the second is never rolled for a spirit
  s.combat.monsterAttacks(wisp, s.player);
  assert.match(s.text(), /The frost wisp lunges, misses and stumbles\./);
  assert.equal(s.fumbles.pcts.length, 1);
});

test('area files: "attacks: weapon" or "spirit", or nothing for tooth and claw', () => {
  const ok = buildWorld({ 'x.txt': 'area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: M\nlevel: 1\nattacks: weapon\ndescription:\n  M.\nmonster: n\nname: N\nlevel: 1\ndescription:\n  N.' }, null);
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.monsters['x/m'].attacks, 'weapon');
  assert.equal(ok.monsters['x/n'].attacks, 'natural');
  const bad = buildWorld({ 'x.txt': 'area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: M\nlevel: 1\nattacks: sword\ndescription:\n  M.' }, null).errors;
  assert.match(bad[0].msg, /Attacks must be "weapon" or "spirit"/);
});

test('help explains critical hits, critical misses and misfires', () => {
  const a = arena();
  a.clear();
  a.game.command(a.player, 'help fighting');
  assert.match(a.text(), /A bad miss is a critical miss: you lose your next turn/);
  assert.match(a.text(), /A spell can misfire/);
});
