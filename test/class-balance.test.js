// The class balance (combat draft sections 24-31; the user: "Yes, build it
// all", 30 November 2026): gear adds at most +2 Dexterity; the 3% level
// gap; extra Hits for rogues, priests and holy warriors; priests' and holy
// warriors' weapon damage. (Mage spells and Blink: test/mage-fix.test.js.)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { effectiveStats, pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };

function made() {
  const m = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = m.accounts.register('Tester', 'secret1');
  m.accounts.createCharacter(acc, 'Ana');
  m.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  return { ...m, ch: acc.characters[0] };
}

test('extra Hits by class, as in the drafts', () => {
  const at = (cls) => [5, 10, 15, 20, 25, 30, 35, 40].map((L) => R.classExtraHits(cls, L));
  assert.deepEqual(at('rogue'), [5, 10, 15, 11, 7, 3, 0, 0], 'design/archive/rogue-hits-draft.md');
  assert.deepEqual(at('priest'), [2, 5, 8, 8, 8, 8, 8, 8], 'design/archive/priest-fix-draft.md');
  assert.deepEqual(at('holy warrior'), [2, 4, 6, 6, 6, 6, 6, 6], 'design/archive/holy-warrior-fix-draft.md');
  for (const cls of ['warrior', 'scout', 'mage', undefined]) assert.deepEqual(at(cls), [0, 0, 0, 0, 0, 0, 0, 0]);
});

test('the extra Hits go on your Hits, not your Stamina', () => {
  const m = made();
  m.ch.level = 10;
  const before = pools(m.ch);
  m.ch.className = 'rogue';
  assert.equal(pools(m.ch).hits, before.hits + 10);
  assert.equal(pools(m.ch).stamina, before.stamina);
});

test('weapon damage: priests +2; holy warriors +1 below 15, +2 from 15', () => {
  assert.equal(R.holyWeaponDamage('priest', 1), 2);
  assert.equal(R.holyWeaponDamage('priest', 40), 2);
  assert.equal(R.holyWeaponDamage('holy warrior', 14), 1);
  assert.equal(R.holyWeaponDamage('holy warrior', 15), 2);
  assert.equal(R.holyWeaponDamage('warrior', 20), 0);
});

test('gear adds at most +2 Dexterity', () => {
  const m = made();
  const dex = effectiveStats(m.ch).dex;
  m.ch.equipment = m.ch.equipment || {};
  m.ch.equipment.hands = { t: 'old-mines/engineers-gloves' }; // dex +3
  assert.equal(effectiveStats(m.ch).dex, dex + 2);
  m.ch.equipment.finger = { t: 'beast-wastes/captains-ring' }; // dex +3 more
  assert.equal(effectiveStats(m.ch).dex, dex + 2);
});

test('the level gap: 3% a level a monster is above you, nothing for one below', () => {
  assert.equal(R.levelGap(10, 10), 0);
  assert.equal(R.levelGap(8, 10), 0);
  assert.equal(R.levelGap(13, 10), 9);
  assert.equal(R.levelGap(15, 10), 15);
});

test('past level 50 each level above you counts for more (design/archive/high-level-draft.md)', () => {
  assert.deepEqual([50, 60, 70, 80, 90, 100].map((L) => R.levelGap(L + 5, L)), [15, 21, 27, 33, 39, 45]);
  assert.equal(R.levelGap(53, 50), 9);
  assert.equal(R.levelGap(103, 100), 27);
  for (const L of [60, 100]) { assert.equal(R.levelGap(L, L), 0); assert.equal(R.levelGap(L - 9, L), 0); }
});

test('holy warriors: +1 Hit a level and +1 weapon damage every 5 levels, from 40 to 80', () => {
  const levels = [40, 41, 45, 60, 80, 81, 100];
  assert.deepEqual(levels.map((L) => R.classExtraHits('holy warrior', L)), [6, 7, 11, 26, 46, 46, 46]);
  assert.deepEqual(levels.map((L) => R.holyWeaponDamage('holy warrior', L)), [2, 2, 3, 6, 10, 10, 10]);
  assert.deepEqual([R.classExtraHits('priest', 100), R.holyWeaponDamage('priest', 100)], [8, 2]);
});

// The user's picks, 24 December 2026 (design/archive/top-balance-draft.md).
test('a mage\'s spells do less to monsters above them, past level 50', () => {
  const cut = (L, up) => Math.round(1000 * (1 - R.spellGapLeft(L + up, L))) / 10;
  assert.deepEqual([50, 60, 70, 80, 90, 100].map((L) => cut(L, 5)), [0, 2.1, 4.2, 6.3, 8.4, 10.5]);
  assert.deepEqual([cut(100, 3), cut(100, 0), cut(100, -9), cut(20, 5)], [6.3, 0, 0, 0]);
  assert.equal(R.spellGapLeft(400, 100), 0, 'never below nothing');
});

test('the spell cut is the mage\'s alone, and reaches the damage', () => {
  const m = made();
  const hurt = (className, up) => {
    Object.assign(m.ch, { className, level: 100, skills: [] });
    const foe = { name: 'a post', level: 100 + up, hits: 1e6, maxHits: 1e6, armourRed: 0, flags: [], weak: [], resists: [], effects: {} };
    m.game.combat.rng = { pct: () => false, range: (lo, hi) => hi };
    m.game.skills.spellDamage({ character: m.ch, send: () => {}, effects: {} }, foe, 100, 100, null, 'test', 10);
    return 1e6 - foe.hits;
  };
  assert.ok(Math.abs(hurt('mage', 5) / hurt('mage', 0) - 0.895) < 0.002);
  assert.equal(hurt('mage', -5), hurt('mage', 0));
  assert.equal(hurt('priest', 5), hurt('priest', 0));
});

test('holy warriors: +6 Attack growing in from 80 to 90; nobody else', () => {
  assert.deepEqual([15, 80, 85, 90, 100].map((L) => R.classAttack('holy warrior', L)), [0, 0, 3, 6, 6]);
  for (const cls of ['warrior', 'priest', 'rogue', 'scout', 'mage', undefined]) assert.equal(R.classAttack(cls, 100), 0);
  const m = made();
  Object.assign(m.ch, { className: 'warrior', level: 95 });
  const plain = m.game.combat.attackValue(m.ch);
  m.ch.className = 'holy warrior';
  assert.equal(m.game.combat.attackValue(m.ch), plain + 6);
});

test('Judgment does half as much damage again', () => {
  assert.equal(R.JUDGMENT.mult, 1.5);
});

// The user's picks, "Half" and "At every level" (design/archive/priest-defence-draft.md).
test('priests: half the Spirit from gear counts for Defence, rounded down, at every level', () => {
  const d = R.spiritDefence;
  assert.equal(d('priest', 14, 14), 2, 'no gear: as before');
  assert.equal(d('priest', 14, 18), 3, '14 and half of 4');
  assert.equal(d('priest', 14, 17), 2, 'half of 3 is 1');
  assert.equal(d('priest', 25, 68), 18, 'it was 29');
  assert.equal(d('priest', 5, 5), 0, 'never less than nothing');
  assert.equal(d('priest', 14, 12), 1, 'gear that takes Spirit away counts in full');
  assert.equal(d('holy warrior', 25, 38), 14, 'holy warriors: all of it');
  for (const cls of ['warrior', 'rogue', 'scout', 'mage', undefined]) assert.equal(d(cls, 25, 60), 0);
});

test('in the game: a priest\'s gear counts half for Defence, and in full for Power', () => {
  const m = made();
  Object.assign(m.ch, { className: 'priest', caster: 'divine', level: 40, stats: { ...m.ch.stats, spi: 16 }, equipment: {} });
  const defence = () => m.game.combat.defenceValue(m.ch);
  const [bare, power] = [defence(), pools(m.ch).power];
  m.ch.equipment = { neck: { t: 'gear/t40-amulet', q: 'mastercrafted', b: { spi: 8 } } };
  assert.equal(effectiveStats(m.ch).spi, 24);
  assert.equal(defence(), bare + 2, 'not 4');
  assert.equal(pools(m.ch).power, power + 8);
  m.ch.className = 'holy warrior';
  assert.equal(defence(), bare + 4);
});
