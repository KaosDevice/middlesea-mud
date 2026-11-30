// Build step 7, part 2, half B tests: using moves and spells in fights.
// Scripted dice: each roll is chosen by the test (pct: hit, critical,
// spoil...; range: damage), so every number can be checked.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { CLASSES } = require('../server/class-data');
const { pools } = require('../server/characters');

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

// A dwarf (Str 10, Dex 9, Hea 11, Int 9, Spi 10, Wil 11) of a class, at a
// level, in the empty proving yard, with full pools and every skill up to
// that level.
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
  const spawn = (id, band = 0) => {
    const m = combat.spawn(id, 'proving-ground/yard');
    combat.engage(player, m, band);
    player.fight.foes.set(m, band); // aggressive monsters ambush at close; put it where the test wants
    player.fight.target = m;
    return m;
  };
  const round = () => { seen.length = 0; combat.round(player); return seen.join('\n'); };
  return { ...made, dice, player, ch: player.character, say, combat, spawn, round, seen };
}

const RAT = 'proving-ground/rat'; // weak level 1: 10 Hits, 1-4 damage, defence 8

test('weapon skill: half your level (up to 20) adds to attack and defence, and damage every 5', () => {
  const h = hero('warrior', { level: 10 });
  assert.equal(h.combat.weaponSkill(h.ch), 5);
  assert.equal(h.combat.attackValue(h.ch), 9 + 5 + 5, 'Dex 9 + skill 5 + half level 5');
  const top = hero('warrior', { level: 40 });
  assert.equal(top.combat.weaponSkill(top.ch), 20, 'never above 20');
});

test('heavy blow rides on your next attack: +50% damage, paid when it lands', () => {
  const h = hero('warrior');
  const rat = h.spawn(RAT);
  assert.match(h.say('heavy'), /You ready a heavy blow\./);
  assert.equal(h.ch.stamina, 26, 'not paid yet');
  h.dice.pcts.push(true, false, false); h.dice.ranges.push(5); // hit, no crit; the rat misses
  h.round();
  assert.equal(rat.hits, 10 - Math.floor(5 * 1.5), 'club 5 x 1.5 = 7');
  assert.equal(h.ch.stamina, 22);
  h.ch.stamina = 2;
  assert.match(h.say('heavy'), /You haven't the Stamina for Heavy blow \(4 Stamina; you have 2\)\./);
  // Readied with enough, but tired by the time it lands: a plain attack.
  h.ch.stamina = 4;
  h.say('heavy');
  h.ch.stamina = 1;
  h.dice.pcts.push(true, false, false); h.dice.ranges.push(1);
  assert.match(h.round(), /You haven't the Stamina for Heavy blow \(4 Stamina; you have 1\)\.\nYou /);
});

test('moves and spells need the skill, and something to fight', () => {
  const h = hero('warrior');
  assert.match(h.say('heavy'), /You're not fighting anyone\. \(Name a target to start a fight with it: "heavy rat"\.\)/);
  assert.match(h.say('cast firebolt'), /You don't know a skill called "firebolt"\./);
  assert.match(h.say('aim'), /You don't know a skill called "aim"\./);
  const none = hero('warrior');
  none.ch.className = undefined;
  assert.match(none.say('heavy'), /You have no class yet/);
});

test('firebolt: takes the round, lands at the end of it, grows with level', () => {
  const h = hero('mage');
  const rat = h.spawn(RAT, 2);
  assert.match(h.say('cast firebolt'), /You prepare to cast Firebolt\./);
  h.dice.ranges.push(10);
  const out = h.round();
  assert.match(out, /You begin to cast Firebolt\.\.\./);
  assert.match(out, /Your Firebolt flies!/);
  const s = R.spellAtLevel(3, 8, 5);
  assert.equal(s.max, 10);
  // The mage fix (28 November 2026): mage spells do more, after the
  // Intellect bonus and before armor: a tenth since the class balance
  // (30 November 2026; was a quarter).
  assert.equal(R.MAGE_SPELL_MULT, 1.1);
  assert.equal(rat.hits, 10 - Math.floor((10 + R.statBonus(9)) * R.MAGE_SPELL_MULT), '(10 plus Intellect bonus -1) x 1.1 = 9');
  assert.equal(h.ch.power, 14 - 4);
});

test('a hit while casting may spoil the spell; the Power is spent', () => {
  const h = hero('mage');
  const rat = h.spawn(RAT, 0);
  h.say('cast firebolt');
  h.dice.pcts.push(true, true); h.dice.ranges.push(1); // the rat hits; the spell is spoiled
  const out = h.round();
  assert.match(out, /The blow spoils your Firebolt!/);
  assert.doesNotMatch(out, /flies/);
  assert.equal(rat.hits, 10);
  assert.equal(h.ch.power, 10);
});

test('starting a fight with a spell: "cast firebolt rat"', () => {
  const h = hero('mage');
  const rat = h.combat.spawn(RAT, 'proving-ground/yard');
  h.dice.ranges.push(10);
  const out = h.say('cast firebolt rat');
  assert.match(out, /You attack the mine rat!/);
  assert.match(out, /You begin to cast Firebolt/);
  assert.match(out, /Your Firebolt flies!/);
  assert.equal(rat.hits, 10 - 9, '(10 - 1) x 1.1 = 9 (the class balance; was x1.25)');
});

test('Mage Armour: cast before a fight, wears off out of a fight, takes blows down', () => {
  const h = hero('mage');
  // 50 rounds since the mage fix (28 November 2026), and -10% to hit you.
  assert.match(h.say('cast mage armour'), /Mage Armour: blows reduced by 4, -10% to hit you, 50 rounds/);
  assert.equal(h.ch.power, 9);
  h.game.tick(6);
  assert.equal(h.player.effects.armour, 49, 'a round passes every 6 seconds out of a fight');
  h.spawn(RAT, 0);
  h.dice.pcts.push(false, true, false); h.dice.ranges.push(4); // you miss; the rat hits for 4; no stun roll
  const before = h.ch.hits;
  h.round();
  assert.equal(h.ch.hits, before - 1, '4 - 4, but at least 1');
});

test('Mend heals out of a fight at once, and in a fight at the end of the round', () => {
  const h = hero('priest', { god: 'ilomadar' });
  h.ch.hits = 5;
  h.dice.ranges.push(6);
  assert.match(h.say('cast mend'), /You cast Mend\. It heals 6 Hits\./, '6 + Spirit bonus 0');
  assert.equal(h.ch.hits, 11);
  h.spawn(RAT, 2);
  h.say('cast mend');
  h.dice.ranges.push(8);
  const out = h.round();
  assert.match(out, /You begin to cast Mend\.\.\.[\s\S]*Your Mend heals 8 Hits\./);
});

test('Blessing (+10% to hit) and Divine Inspiration (an extra blow, free)', () => {
  const h = hero('priest', { god: 'krakatal' });
  h.ch.equipment.main = { t: 'common/mace' };
  const beast = h.spawn('proving-ground/beastman', 0);
  h.say('cast blessing');
  h.dice.pcts.push(false); // the beastman misses
  h.round();
  assert.equal(h.player.effects.bless, 5, 'five more rounds after the one it was cast in');
  assert.match(h.say('cast inspiration'), /Divine strength fills your arms/);
  assert.equal(h.ch.power, 15 - 3 - 5);
  h.dice.pcts.push(true, false, true, false, false); h.dice.ranges.push(2, 2); // two hits, no crits; it misses
  const out = h.round();
  assert.equal((out.match(/You (graze|hit|maul)/g) || []).length, 2, 'two blows');
  // A priest's weapon blows do 2 more (the class balance, 30 November 2026).
  assert.equal(beast.hits, beast.maxHits - 2 * (2 + 2 - beast.armourRed), 'two blows of 2 (+2 for a priest), less its armour');
});

test('two weapons: a second one-handed weapon goes in the off hand and strikes each round', () => {
  const h = hero('rogue');
  h.ch.inventory.push({ t: 'common/dagger' }, { t: 'common/dagger' });
  assert.match(h.say('wield dagger'), /^You hold the dagger\./, 'the off hand was free');
  assert.equal(h.ch.equipment.off.t, 'common/dagger');
  assert.match(h.say('wield dagger'), /You put away the knotted club \(shoddy\) and hold the dagger\./);
  assert.equal(h.ch.equipment.main.t, 'common/dagger');
  const beast = h.spawn('proving-ground/beastman', 0);
  h.dice.pcts.push(true, false, true, false, false); h.dice.ranges.push(3, 3);
  const out = h.round();
  assert.match(out, /with your dagger in your off hand/);
  assert.equal(beast.hits, beast.maxHits - (3 - beast.armourRed) - (3 + Math.floor(R.statBonus(10) / 2) - beast.armourRed));
  // Without the skill, no off-hand weapon.
  const w = hero('warrior');
  w.ch.inventory.push({ t: 'common/dagger' });
  w.say('wield dagger');
  assert.equal(w.ch.equipment.off, undefined);
});

test('shield bash: needs a shield and melee; may leave the foe reeling', () => {
  const h = hero('warrior');
  const rat = h.spawn(RAT, 0);
  h.say('bash');
  h.dice.pcts.push(true, false, false); h.dice.ranges.push(1);
  assert.match(h.round(), /You need a shield to bash with\./, 'falls back to a normal attack');
  h.ch.equipment.off = { t: 'common/buckler' };
  h.say('bash');
  h.dice.ranges.push(2); h.dice.pcts.push(true); // 2 damage; stunned
  const out = h.round();
  assert.match(out, /You slam your shield into the mine rat and leave it reeling!/);
  assert.match(out, /The mine rat is still reeling\./, 'you act first, so it loses this round\'s attack');
  assert.equal(rat.hits, 10 - 1 - 2);
  assert.equal(h.ch.stamina, 26 - 3 + 1, 'a point of Stamina back every 2 rounds');
  h.dice.pcts.push(false, true); h.dice.ranges.push(1);
  assert.match(h.round(), /The mine rat (grazes|hits) you/, 'and attacks again the round after');
});

test('iron stance, evade, dirty trick and rebuke', () => {
  const w = hero('warrior', { level: 35 });
  w.spawn(RAT, 0);
  assert.match(w.say('stance'), /Iron stance, 5 rounds/);
  assert.equal(w.player.effects.stance, 5);
  const before = w.ch.hits;
  w.dice.pcts.push(false, true, false); w.dice.ranges.push(4);
  w.round();
  assert.equal(w.ch.hits, before - 2, '4 - 2');
  // Dirty trick and Evade take your round (the user's fix, 25 November
  // 2026) and last 3 rounds after it; each makes hitting 10% harder.
  const r = hero('rogue', { level: 25 });
  const rat = r.spawn(RAT, 0);
  assert.match(r.say('trick'), /You get ready to dirty trick\./);
  r.dice.pcts.push(false);
  const out = r.round();
  assert.match(out, /grit in the mine rat's eyes! \(It is -10% to hit for 3 rounds\.\)/);
  assert.doesNotMatch(out, /You (hit|graze|miss|maul)/, 'no attack that round');
  assert.equal(rat.effects.trick, 3);
  r.say('evade');
  r.dice.pcts.push(false);
  assert.match(r.round(), /You start weaving and ducking\. \(Evade, 3 rounds\.\)/);
  assert.equal(r.player.effects.evade, 3);
  const far = hero('rogue', { level: 15 });
  far.spawn(RAT, 2);
  far.say('trick');
  assert.match(far.round(), /You need to be in melee for a dirty trick\./);
  const h = hero('holy warrior', { god: 'praxas' });
  const rat2 = h.spawn(RAT, 0);
  h.say('cast rebuke');
  h.dice.pcts.push(false); h.dice.ranges.push(4);
  assert.match(h.round(), /You rebuke the mine rat in the name of Praxas!/);
  assert.equal(rat2.effects.rebuke, 4, 'counted down once at the end of the round');
  assert.equal(h.ch.power, 7 - 4);
});

test('endure: a blow that would drop you leaves you at 1, once', () => {
  const h = hero('priest', { god: 'ilomadar' });
  h.spawn(RAT, 0);
  h.say('cast endure');
  h.dice.pcts.push(false);
  h.round();
  h.ch.hits = 2;
  h.dice.pcts.push(false, true); h.dice.ranges.push(4);
  assert.match(h.round(), /but you endure! \(1 Hit left\.\)/);
  assert.equal(h.ch.hits, 1);
});

test('kindle adds 1-3 fire to each hit, and doesn\'t use your round', () => {
  const h = hero('holy warrior', { god: 'krakatal' });
  h.ch.equipment.main = { t: 'common/mace' };
  const beast = h.spawn('proving-ground/beastman', 0);
  assert.match(h.say('cast kindle'), /Your weapon bursts into Krakatal's flame!/, 'at once');
  assert.equal(h.ch.power, 7 - 4);
  h.dice.pcts.push(true, false, false); h.dice.ranges.push(4, 3);
  h.round();
  // A holy warrior's weapon blows do 1 more below level 15 (the class balance).
  assert.equal(beast.hits, beast.maxHits - (4 + 1 + 3 - beast.armourRed), 'the same round\'s blow burns: mace 4 (+1 for a holy warrior) + fire 3, less its armour');
});

test('frost grip holds a foe at a distance; thunderclap hits every foe', () => {
  const h = hero('mage', { level: 35 });
  const far = h.spawn(RAT, 2);
  h.say('cast frost');
  h.dice.ranges.push(3);
  const out = h.round();
  assert.match(out, /Frost grips the mine rat!/);
  assert.match(out, /The mine rat struggles against the frost\./);
  assert.equal(h.player.fight.foes.get(far), 2);
  h.player.fight.foes.set(far, 0);
  const second = h.spawn(RAT, 0);
  far.hits = 10; second.hits = 10;
  h.say('cast thunderclap');
  h.dice.pcts.push(false, false, false); h.dice.ranges.push(4, 4);
  assert.match(h.round(), /Thunder cracks around you!/);
  assert.ok(far.hits < 10 && second.hits < 10, 'both struck');
});

test('smite reaches close but not far; aimed shot and quick shot with a bow', () => {
  const p = hero('priest', { level: 25, god: 'praxas' });
  p.spawn(RAT, 2);
  p.say('cast smite');
  assert.match(p.round(), /The mine rat is too far away to smite\./);
  const s = hero('scout', { level: 25 });
  s.ch.inventory.push({ t: 'common/bow' });
  s.say('wield bow');
  const beast = s.spawn('proving-ground/beastman', 2);
  s.say('aim');
  s.say('quickshot');
  s.dice.pcts.push(true, false, true, false, false); s.dice.ranges.push(2, 2);
  s.round();
  assert.equal(s.ch.stamina, pools(s.ch).stamina - 3 - 5);
  assert.ok(beast.hits <= beast.maxHits - 2 * 2, 'two arrows');
  // Once per fight (the user's fix, 25 November 2026).
  assert.match(s.say('quickshot'), /You have already used Quick shot in this fight\./);
});

test('priests and holy warriors add their Spirit bonus to Defence', () => {
  const p = hero('priest', { god: 'ilomadar' });
  p.ch.stats.spi = 14;
  assert.equal(p.combat.defenceValue(p.ch), 9 + 2 + 2 + 2, 'Dex 9, skill 2, half level 2, Spirit 14 bonus 2');
  const h = hero('holy warrior', { god: 'praxas' });
  h.ch.stats.spi = 14;
  assert.equal(h.combat.defenceValue(h.ch), 9 + 2 + 2 + 2, 'holy warriors too (the user\'s fix, 25 November 2026)');
  const w = hero('warrior');
  w.ch.stats.spi = 14;
  assert.equal(w.combat.defenceValue(w.ch), 9 + 2 + 2, 'not for other classes');
});

test('the skills list says how to use each one', () => {
  const m = hero('mage');
  const out = m.say('skills');
  assert.match(out, /Firebolt \(4 Power\): .* Type "cast firebolt"\./);
  const w = hero('warrior', { level: 15 });
  const wo = w.say('skills');
  assert.match(wo, /Heavy blow \(4 Stamina\): .* Type "heavy"\./);
  assert.match(wo, /Two weapons \(none\): .* \(Always on\.\)/);
});
