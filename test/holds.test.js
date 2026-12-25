// Hold Person and Hold Monster (design/archive/player-conditions-draft.md, the
// third piece; the user's picks, 29 November 2026). The fight dice and the
// fumble dice (misfires and the monster's save) are scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { CLASSES, SKILLS } = require('../server/class-data');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const LURKER = 'proving-ground/mud-lurker';

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world() {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = YARD;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {});
  made.game.command(player, 'prompt off');
  seen.length = 0;
  return {
    ...made, fumbles, player, ch: player.character, combat: made.game.combat,
    text: () => plain(seen.join('\n')), clear: () => { seen.length = 0; },
  };
}

// Ana as a priest of Praxas with Power to spare; "monster" adds Hold Monster.
function priest(w, { level = 15, monster = false } = {}) {
  Object.assign(w.ch, { className: 'priest', caster: 'divine', god: 'praxas', level, power: 40,
    skills: ['mend', 'blessing', 'divine-inspiration', 'rebuke', 'cleanse', 'hold-person', ...(monster ? ['hold-monster'] : [])] });
  return w;
}
// A foe at band 0 (or band), that hits back, with Hits to spare.
function foe(w, id, band = 0) {
  const m = w.combat.spawn(id, YARD);
  m.hits = m.maxHits = 999;
  w.combat.engage(w.player, m, band);
  m.target = w.player;
  w.ch.hits = 999;
  return m;
}
const personId = (w) => Object.keys(w.combat.templates).find((id) => w.combat.templates[id].attacks === 'weapon' && w.combat.templates[id].kind === 'ordinary');
const count = (text, re) => (text.match(re) || []).length;

test('the numbers and lists are as approved', () => {
  assert.deepEqual(R.HOLD, { rounds: 4 });
  assert.deepEqual(CLASSES.priest.skills.find(([, id]) => id === 'hold-person'), [15, 'hold-person']);
  assert.deepEqual(CLASSES.priest.skills.find(([, id]) => id === 'hold-monster'), [35, 'hold-monster']);
  assert.deepEqual(CLASSES['holy warrior'].skills.find(([, id]) => id === 'hold-person'), [25, 'hold-person']);
  assert.equal(CLASSES['holy warrior'].skills.find(([, id]) => id === 'hold-monster'), undefined);
  assert.equal(SKILLS['hold-person'].cost, '3 Power');
  assert.equal(SKILLS['hold-monster'].cost, '3 Power');
});

test('Hold Person: a person next to you can\'t move or attack for 4 rounds', () => {
  const w = priest(world());
  const m = foe(w, personId(w));
  w.game.command(w.player, 'cast hold person');
  w.combat.round(w.player); // no misfire, no save
  assert.match(w.text(), /You call on Praxas, and .* freezes in place! \(Hold Person: it can't move or attack for 4 rounds\.\)/);
  assert.equal(w.ch.power, 37);
  for (let i = 0; i < 3; i++) w.combat.round(w.player);
  assert.equal(count(w.text(), /strains against the hold/g), 4, 'four rounds held');
  assert.match(w.text(), /breaks free of the hold\./);
  assert.equal(m.effects.held, 0);
  w.clear();
  w.combat.round(w.player);
  assert.doesNotMatch(w.text(), /strains against the hold/);
});

test('it may shrug it off; once a fight; it must be next to you', () => {
  const w = priest(world());
  const m = foe(w, personId(w));
  w.fumbles.pcts.push(false, true); // no misfire; it saves
  w.game.command(w.player, 'cast hold');
  w.combat.round(w.player);
  assert.match(w.text(), /shrugs off your Hold Person\./);
  assert.equal((m.effects || {}).held, undefined);
  w.game.command(w.player, 'cast hold');
  w.combat.round(w.player);
  assert.match(w.text(), /You have already used a hold in this fight\./);
  assert.equal(w.ch.power, 37, 'paid once');

  const w2 = priest(world());
  foe(w2, personId(w2), 1);
  w2.game.command(w2.player, 'cast hold');
  w2.combat.round(w2.player);
  assert.match(w2.text(), /too far away to hold/);
  assert.equal(w2.ch.power, 40);
});

test('Hold Person won\'t hold a beast; with Hold Monster, "cast hold" uses that', () => {
  const w = priest(world());
  const m = foe(w, LURKER);
  w.game.command(w.player, 'cast hold');
  w.combat.round(w.player);
  assert.match(w.text(), /Hold Person only works on people/);
  assert.equal(w.ch.power, 40);
  assert.equal((m.effects || {}).held, undefined);

  const w2 = priest(world(), { level: 35, monster: true });
  const m2 = foe(w2, LURKER);
  w2.game.command(w2.player, 'cast hold');
  assert.match(w2.text(), /You prepare to cast a hold\./);
  w2.combat.round(w2.player);
  assert.match(w2.text(), /freezes in place! \(Hold Monster:/);
  assert.equal(m2.effects.held, 3, 'one of its 4 rounds gone');
});

test('help explains the holds', () => {
  const w = world();
  w.game.command(w.player, 'help hold');
  assert.match(w.text(), /Hold Person \(level 15; holy warriors at 25\)/);
});
