// Fixes from the user's walk around the start zone (27 November 2026):
// clearer wording, look/examine/consider alike for creatures, attacks that
// say what you attack with, weapons shown in the inventory, a quartermaster
// who doesn't buy, a thought in the fog, and a trainers sign in West Square.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/zone-script');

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

// A new dwarf, awake, in the given room.
function at(room, { mentor = null } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted() });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, mentor };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  // Start a fight and play rounds until it ends (fights begin at a distance).
  const fight = (cmd) => {
    seen.length = 0;
    made.game.command(player, cmd);
    for (let i = 0; i < 10 && player.fight; i++) made.game.combat.round(player);
    return seen.join('\n');
  };
  return { ...made, player, ch: player.character, say, fight };
}

test('look, examine and consider all describe a creature the same way', () => {
  const s = at('grey/practice-ring');
  const look = s.say('look rat');
  assert.match(look, /^A fat yard rat: A rat grown fat on spilled porridge/);
  assert.match(look, /\nThe fat yard rat would be/);
  assert.equal(s.say('look at rat'), look);
  assert.equal(s.say('examine rat'), look);
  assert.equal(s.say('consider rat'), look);
  // "look" on its own still shows the room; items still examine as before.
  assert.match(s.say('look'), /^The Practice Ring/);
  assert.match(s.say('look club'), /A length of branch with a knot at one end/);
});

test('attacks say what you attack with: a weapon, your fists, a spell', () => {
  const s = at('grey/practice-ring');
  assert.match(s.fight('kill rat'), /You \w+ the fat yard rat( hard)? with your knotted club\./);
  const t = at('grey/practice-ring');
  t.say('remove club');
  assert.match(t.fight('kill rat'), /You \w+ the fat yard rat( hard)? with your fists\./);
  const u = at('grey/practice-ring');
  const rat = u.game.combat.monstersIn('grey/practice-ring').find((m) => m.name === 'a fat yard rat');
  const seen = [];
  u.game.skills.spellDamage({ character: u.ch, send: (x) => seen.push(plain(x)) }, rat, 1, 1, null, 'Firebolt');
  assert.match(seen[0], /^Your Firebolt strikes the fat yard rat\./);
});

test('the inventory shows what is in your hands and what you wear', () => {
  const s = at('grey/hall');
  const inv = s.say('inventory');
  assert.match(inv, /In your hands: a knotted club \(shoddy\)\./);
  assert.match(inv, /Wearing: worn clothes\. \(Type "equipment" for the full list\.\)/);
  s.say('remove club');
  assert.match(s.say('inventory'), /In your hands: nothing\./);
});

test('the quartermaster sells but isn\'t buying anything today', () => {
  const s = at('grey/stores');
  assert.equal(s.say('sell bag'), '"I\'m not buying anything today," says the quartermaster.');
  assert.equal(s.say('value bag'), '"I\'m not buying anything today," says the quartermaster.');
  assert.ok(s.ch.inventory.length, 'the bag is still carried');
  assert.match(s.say('list'), /a healing draught/);
});

test('start-zone wording: Bora, the chit thief, the cap, the gatekeeper', () => {
  assert.equal(S.mentors.bora.with, 'Bora Krenn is here, keeping an eye on you.');
  const store = at('grey/stores');
  const look = store.say('look');
  assert.match(look, /the thief who stole the chits/);
  assert.match(look, /tired enough to be persuaded/);
  assert.match(look, /chit thief/);
  assert.doesNotMatch(look, /\bkit\b|talked round|breathing/);
  assert.match(at('grey/fog-gate').say('look'), /"say" your answer, "pray", or "read slate"/);
});

test('in the fog: a thought about finding a trainer', () => {
  const s = at('grey/fog');
  assert.match(s.say('look'), /You find yourself thinking: you should find a trainer, and choose a path for good\./);
});

test('West Square has a signpost pointing to the trainers', () => {
  const s = at('west-square/west-square');
  assert.match(s.say('look'), /a tall signpost points\s+north, to Trainers' Row/);
  const sign = s.say('read sign');
  assert.match(sign, /TRAINERS' ROW, north/);
  assert.match(sign, /priests/);
  assert.equal(s.say('read signpost'), sign);
  assert.equal(at('west-square/west-gate').say('read sign'), 'There is nothing here to read.');
});
