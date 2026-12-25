// Fire and frost for spells and Kindle (design/archive/burning-draft.md, half A;
// the user's picks, 29 November 2026): Kindle, Firebolt, Frost grip and the
// new Frost Dart do double against a monster weak to their element and
// nothing against one that resists it, as fire weapons already did.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { effectiveStats } = require('../server/characters');
const { CLASSES, SKILLS } = require('../server/class-data');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const PLAIN = 'proving-ground/wolf'; // neither weak nor resistant
const WISP = 'proving-ground/frost-wisp'; // weak to fire, resists frost
const HOUND = 'beast-wastes/hound'; // resists fire

// Every roll succeeds and every range gives its top value.
function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(className = 'mage') {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted(true), fumbles: scripted(false) });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = YARD;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const ch = player.character;
  Object.assign(ch, { className, caster: className === 'mage' ? 'arcane' : 'divine', level: 10, power: 99 });
  ch.skills = CLASSES[className].skills.filter(([lv]) => lv <= 35).map(([, id]) => id).filter((id) => SKILLS[id]); // no Arcane focus: the plain numbers
  seen.length = 0;
  return { ...made, player, ch, combat: made.game.combat, skills: made.game.skills, text: () => seen.join('\n'), clear: () => { seen.length = 0; } };
}

// A monster with Hits to spare, so nothing dies mid-test.
const spawn = (w, id) => { const m = w.combat.spawn(id, YARD); m.hits = 999; m.maxHits = 999; return m; };

// What a spell's top roll should do to m, with the element's multiplier.
function expected(w, m, min, max, stat, mult, elMult) {
  const s = R.spellAtLevel(min, max, w.ch.level);
  const roll = s.max + (stat ? R.statBonus(effectiveStats(w.ch)[stat]) : 0);
  return Math.max(1, Math.floor(roll * mult * elMult) - m.armourRed);
}

test('Frost Dart is on the mage list at level 5, like Firebolt', () => {
  assert.deepEqual(CLASSES.mage.skills.slice(0, 3), [[5, 'firebolt'], [5, 'frost-dart'], [5, 'mage-armour']]);
  assert.equal(SKILLS['frost-dart'].amount, 4);
  assert.equal(SKILLS['frost-dart'].verb, 'dart');
  assert.equal(SKILLS['frost-dart'].timing, 'long');
});

test('Firebolt: double against weak to fire, nothing against resists fire, as before otherwise', () => {
  const w = world();
  for (const [id, elMult] of [[PLAIN, 1], [WISP, 2], [HOUND, 0]]) {
    const m = spawn(w, id);
    w.clear();
    w.skills.spellDamage(w.player, m, 3, 8, 'int', 'Firebolt', R.MAGE_SPELL_MULT, 'fire');
    const dmg = 999 - m.hits;
    if (elMult === 0) {
      assert.equal(dmg, 0);
      assert.match(w.text(), /shrugs off your Firebolt/);
    } else {
      assert.equal(dmg, expected(w, m, 3, 8, 'int', R.MAGE_SPELL_MULT, elMult));
      if (elMult === 2) assert.match(w.text(), /It is weak to fire!/);
    }
  }
});

test('Frost Dart, cast for real: it flies at the end of the round; nothing against resists frost', () => {
  const w = world();
  const plainMonster = spawn(w, PLAIN);
  w.combat.engage(w.player, plainMonster, 2);
  w.game.command(w.player, 'cast dart');
  w.combat.round(w.player);
  assert.match(w.text(), /You begin to cast Frost Dart/);
  assert.match(w.text(), /Your Frost Dart strikes the tundra wolf/);
  assert.equal(999 - plainMonster.hits, expected(w, plainMonster, 3, 8, 'int', R.MAGE_SPELL_MULT, 1));

  const w2 = world();
  const wisp = spawn(w2, WISP);
  w2.combat.engage(w2.player, wisp, 2);
  w2.game.command(w2.player, 'cast frost dart');
  w2.combat.round(w2.player);
  assert.equal(wisp.hits, 999);
  assert.match(w2.text(), /shrugs off your Frost Dart/);
});

test('Frost grip: the hold works on anything; its damage follows the frost rules', () => {
  const w = world();
  w.ch.level = 15;
  const wisp = spawn(w, WISP);
  w.combat.engage(w.player, wisp, 2);
  w.game.command(w.player, 'cast frost');
  w.combat.round(w.player);
  assert.equal(wisp.hits, 999);
  assert.ok(wisp.effects && wisp.effects.frost > 0, 'still held');
  assert.match(w.text(), /shrugs off your Frost grip/);
});

test('Kindle: +1-3 fire, doubled against weak to fire, none against resists fire', () => {
  for (const [id, fire] of [[PLAIN, 3], [WISP, 6], [HOUND, 0]]) {
    const w = world('priest');
    const m = spawn(w, id);
    const before = m.hits;
    w.combat.playerAttacks(w.player, m);
    const without = before - m.hits;
    w.skills.effects(w.player).kindle = 5;
    const mid = m.hits;
    w.combat.playerAttacks(w.player, m);
    const withKindle = mid - m.hits;
    assert.equal(withKindle - without, fire, `${id}: kindle's fire part`);
  }
});

test('help skills explains fire and frost', () => {
  const w = world();
  w.game.command(w.player, 'help skills');
  assert.match(w.text(), /Fire, frost and lightning:/);
  assert.match(w.text(), /Frost Dart/);
});
