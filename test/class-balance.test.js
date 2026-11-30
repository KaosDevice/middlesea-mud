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
  assert.deepEqual(at('rogue'), [5, 10, 15, 11, 7, 3, 0, 0], 'design/rogue-hits-draft.md');
  assert.deepEqual(at('priest'), [2, 5, 8, 8, 8, 8, 8, 8], 'design/priest-fix-draft.md');
  assert.deepEqual(at('holy warrior'), [2, 4, 6, 6, 6, 6, 6, 6], 'design/holy-warrior-fix-draft.md');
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
