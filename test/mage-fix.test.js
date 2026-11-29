// The mage fix (approved by the user on 28 November 2026,
// design/mage-fix-draft.md): Mage Armour lasts 50 rounds (5 minutes) and
// makes monsters 10% less likely to hit you; mage spells do a quarter
// more damage; Thunderclap twice that again. Scripted dice, as in
// step7d.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { CLASSES, SKILLS } = require('../server/class-data');
const { pools, effectiveStats } = require('../server/characters');
const { ROUNDS } = require('../server/skills');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const RAT = 'proving-ground/rat';

function scripted() {
  const s = { pcts: [], ranges: [], asked: [] };
  return Object.assign(s, {
    pct: (n) => { s.asked.push(n); return s.pcts.length ? s.pcts.shift() : true; },
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function hero(cls, { level = 5, god = null } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = 'proving-ground/yard';
  ch.zone = { started: true, done: true };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  made.game.setLevel(player, level);
  Object.assign(player.character, {
    className: cls, god, caster: CLASSES[cls].caster,
    skills: made.game.classes.skillsFor(cls, god).filter((s) => s.level <= level).map((s) => s.id),
  });
  const full = pools(player.character);
  Object.assign(player.character, { hits: full.hits, stamina: full.stamina, power: full.power });
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const combat = made.game.combat;
  const spawn = (band = 0) => {
    const m = combat.spawn(RAT, 'proving-ground/yard');
    m.hits = 100; // sturdy enough to count the damage
    combat.engage(player, m, band);
    player.fight.foes.set(m, band);
    player.fight.target = m;
    return m;
  };
  const round = () => { seen.length = 0; combat.round(player); return seen.join('\n'); };
  return { ...made, dice, player, ch: player.character, say, combat, spawn, round, seen };
}

test('the numbers: 50 rounds, -10% to hit you, a quarter more, Thunderclap twice that', () => {
  assert.equal(ROUNDS.armour, 50);
  assert.equal(R.MAGE_ARMOUR_DODGE, 10);
  assert.equal(R.MAGE_SPELL_MULT, 1.25);
  assert.equal(R.THUNDERCLAP_MULT, 2);
});

test('Mage Armour lasts 50 rounds: still up after 4 minutes out of a fight, gone after 5', () => {
  const h = hero('mage');
  assert.match(h.say('cast mage armour'), /Mage Armour: blows reduced by 4, -10% to hit you, 50 rounds\./);
  h.game.tick(240);
  assert.equal(h.player.effects.armour, 10, '40 rounds of 6 seconds have passed');
  h.game.tick(60);
  assert.ok(!(h.player.effects.armour > 0), 'worn off after 5 minutes');
});

test('Mage Armour flickers 3 rounds before it ends, then flickers and dies (in yellow)', () => {
  // The user's request and picks, 28 November 2026: "Warn, then end", "Yellow".
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: 'proving-ground/yard', zone: { started: true, done: true } });
  const raw = [];
  const player = made.game.enter(acc, 'Ana', (t) => raw.push(t), () => {});
  made.game.command(player, 'prompt off');
  made.game.setLevel(player, 5);
  Object.assign(player.character, { className: 'mage', caster: CLASSES.mage.caster, skills: ['firebolt', 'mage-armour'], power: 20 });
  made.game.command(player, 'cast mage armour');
  raw.length = 0;
  made.game.tick(46 * 6);
  assert.doesNotMatch(raw.join('\n'), /flickers/, 'no warning yet with 4 rounds left');
  made.game.tick(6);
  assert.match(raw.join('\n'), /\{yellow\}Your Mage Armour flickers\. \(3 rounds left\.\)\{\/\}/);
  raw.length = 0;
  made.game.tick(3 * 6);
  assert.match(raw.join('\n'), /\{yellow\}Your Mage Armour flickers and dies\.\{\/\}/);
  assert.doesNotMatch(raw.join('\n'), /fades/, 'the old line is gone');
  assert.ok(!(player.effects.armour > 0));
});

test('Mage Armour makes monsters 10% less likely to hit you', () => {
  const chanceAgainst = (withArmour) => {
    const h = hero('mage');
    if (withArmour) h.say('cast mage armour');
    const rat = h.spawn(0);
    h.player.fight.stunned = true; // you lose your turn, so the first roll is the rat's
    h.dice.asked.length = 0;
    h.dice.pcts.push(false); // the rat misses
    h.round();
    return { asked: h.dice.asked[0], expected: R.hitChance(rat.attack, h.combat.defenceValue(h.ch), withArmour ? -10 : 0) };
  };
  const without = chanceAgainst(false);
  const withIt = chanceAgainst(true);
  assert.equal(without.asked, without.expected);
  assert.equal(withIt.asked, withIt.expected);
  assert.equal(without.asked - withIt.asked, 10, 'ten points less');
});

test('Firebolt and Frost grip do a quarter more (after the Intellect bonus, before armor)', () => {
  const h = hero('mage', { level: 15 });
  const rat = h.spawn(2);
  h.say('cast frost grip');
  h.dice.ranges.push(6);
  h.round();
  assert.equal(rat.hits, 100 - Math.max(1, Math.floor(6 * 1.25) - rat.armourRed), 'Frost grip: 6 x 1.25 = 7');
  const before = rat.hits;
  h.say('cast firebolt');
  h.dice.ranges.push(10);
  h.round();
  const int = effectiveStats(h.ch).int;
  assert.equal(before - rat.hits, Math.max(1, Math.floor((10 + R.statBonus(int)) * 1.25) - rat.armourRed), 'Firebolt: (10 + Intellect bonus) x 1.25');
});

test('Thunderclap does two and a half times its old damage to every foe', () => {
  const h = hero('mage', { level: 25 });
  const a = h.spawn(0);
  const b = h.combat.spawn(RAT, 'proving-ground/yard');
  b.hits = 100;
  h.combat.engage(h.player, b, 0);
  h.player.fight.foes.set(b, 0);
  h.say('cast thunderclap');
  h.dice.pcts.push(false, false); // both rats miss, so nothing spoils the spell
  h.dice.ranges.push(6, 6);
  const out = h.round();
  assert.match(out, /Thunder cracks around you!/);
  assert.equal(a.hits, 100 - (Math.floor(6 * 2.5) - a.armourRed));
  assert.equal(b.hits, 100 - (Math.floor(6 * 2.5) - b.armourRed));
});

test('Smite (a priest\'s spell) is unchanged', () => {
  const h = hero('priest', { level: 25, god: 'praxas' });
  const rat = h.spawn(0);
  h.say('cast smite');
  h.dice.pcts.push(false); // the rat misses
  h.dice.ranges.push(10);
  h.round();
  assert.equal(rat.hits, 100 - Math.max(1, 10 + R.statBonus(effectiveStats(h.ch).spi) - rat.armourRed), 'no quarter more');
});

test('the spell list and "help skills" tell the new numbers', () => {
  assert.match(SKILLS['mage-armour'].effect, /10% less likely to hit you, for 50 rounds \(5 minutes\)/);
  assert.match(SKILLS.firebolt.effect, /a quarter more on top/);
  assert.match(SKILLS['frost-grip'].effect, /^2-7 frost damage/); // "frost": design/burning-draft.md
  assert.match(SKILLS.thunderclap.effect, /^5-15 damage to every foe/);
  const h = hero('mage');
  assert.match(h.say('help skills'), /Mage Armour lasts 5 minutes, so keep it up while you explore\./);
});
