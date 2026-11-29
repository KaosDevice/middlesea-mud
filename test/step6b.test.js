// Build step 6 (half B) tests: the Temple of Ilomadar ("heal", 1 copper
// bit a Hit), healing draughts from Milena Kos (10 Hits, 2 silver moons),
// and drinking one mid-fight, which costs your attack that round.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// Scripted dice, as in the step 4 tests.
function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

// A dwarf (22 Hits, 5 silver moons) standing in a room.
function town(room, dice = scripted()) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, dice, player, ch: player.character, say, seen };
}

test('the temple is up the steps from West Square, and says what healing costs', () => {
  const s = town('west-square/west-square');
  assert.match(s.say('up'), /The Temple of Ilomadar/);
  assert.match(s.say('look'), /Sister Hester heals wounds for 1 copper bit a Hit, and cures poison for 1 silver moon\. Type "heal"\./);
  assert.match(s.say('down'), /West Square/);
});

test('heal: 1 copper bit for each Hit restored', () => {
  const s = town('west-square/temple');
  assert.match(s.say('heal'), /You're not hurt/);
  s.ch.hits = 7;
  s.ch.coins = 50;
  const out = s.say('heal');
  assert.match(out, /murmurs a prayer to Ilomadar/);
  assert.match(out, /You are healed of 15 Hits, for 1 silver moon, 5 copper bits\./);
  assert.equal(s.ch.hits, 22);
  assert.equal(s.ch.coins, 35);
});

test('heal: short of money, you get as many Hits as you can pay for', () => {
  const s = town('west-square/temple');
  s.ch.hits = 2;
  s.ch.coins = 6;
  const out = s.say('heal');
  assert.match(out, /You are healed of 6 Hits, for 6 copper bits\./);
  assert.match(out, /Healing the rest would cost 1 silver moon, 4 copper bits more\./);
  assert.equal(s.ch.hits, 8);
  assert.equal(s.ch.coins, 0);
  assert.match(s.say('heal'), /you have no coins/);
  assert.equal(s.ch.hits, 8);
});

test('heal only works where there is a healer', () => {
  const s = town('west-square/west-square');
  s.ch.hits = 5;
  assert.match(s.say('heal'), /There is no one here to heal you\./);
});

test('Milena Kos sells healing draughts for 2 silver moons', () => {
  const s = town('west-square/kos-apothecary');
  assert.match(s.say('list'), /a healing draught: 2 silver moons/);
  assert.match(s.say('buy draught'), /You buy a healing draught for 2 silver moons\./);
  assert.equal(s.ch.coins, 30);
  assert.match(s.say('examine draught'), /Heals 10 Hits when you "drink" it\./);
});

test('drinking a draught out of a fight: 10 Hits, never above your maximum', () => {
  const s = town('west-square/west-square');
  s.ch.inventory.push({ t: 'common/healing-draught' }, { t: 'common/healing-draught' }, { t: 'common/dagger' });
  assert.match(s.say('drink draught'), /You aren't hurt\./);
  assert.equal(s.ch.inventory.length, 4, 'not used up');
  s.ch.hits = 5;
  assert.match(s.say('drink draught'), /It heals 10 Hits\.$/);
  assert.equal(s.ch.hits, 15);
  assert.match(s.say('quaff draught'), /It heals 7 Hits\./, 'only up to 22');
  assert.equal(s.ch.hits, 22);
  assert.ok(!s.ch.inventory.some((i) => i.t === 'common/healing-draught'), 'both used up');
  assert.match(s.say('drink dagger'), /You can't drink the dagger\./);
  assert.match(s.say('drink draught'), /You aren't carrying "draught"\./);
});

test('drinking in a fight costs your attack that round, once a round', () => {
  const s = town('proving-ground/yard');
  const rat = s.game.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  s.game.combat.engage(s.player, rat, 0);
  s.player.fight.target = rat;
  s.ch.inventory.push({ t: 'common/healing-draught' }, { t: 'common/healing-draught' });
  s.ch.hits = 4;
  assert.match(s.say('drink draught'), /It heals 10 Hits\. \(It costs you your attack this round\.\)/);
  assert.equal(s.ch.hits, 14);
  assert.match(s.say('drink draught'), /no time for that this round/);
  const ratHits = rat.hits;
  s.dice.pcts.push(false); // the rat misses
  s.seen.length = 0;
  s.game.combat.round(s.player);
  assert.equal(rat.hits, ratHits, 'you did not attack');
  assert.doesNotMatch(s.seen.join('\n'), /You (hit|graze|miss|maul)/);
  assert.match(s.say('drink draught'), /It heals 8 Hits/, 'the next round you can drink again');
});

test('drinking at 0 Hits ends "standing by will alone"', () => {
  const s = town('proving-ground/yard');
  const rat = s.game.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  s.game.combat.engage(s.player, rat, 0);
  s.ch.hits = 0;
  s.player.fight.atZero = true;
  s.ch.inventory.push({ t: 'common/healing-draught' });
  s.say('drink draught');
  assert.equal(s.player.fight.atZero, false);
  assert.equal(s.ch.hits, 10);
});

test('area files: potions need "heals:"; rooms can have a healer', () => {
  const w = (body) => buildWorld({ 'x.txt': `area: x\n${body}` }, null);
  assert.match(w('item: p\nname: P\nkind: potion\ndescription:\n  P.').errors[0].msg, /Potion "p" needs a "heals:" number/);
  assert.equal(w('item: p\nname: P\nkind: potion\nheals: 4\ndescription:\n  P.').items['x/p'].heals, 4);
  assert.equal(w('room: r\nname: R\nhealer: Brother Tam\ndescription:\n  R.').rooms['x/r'].healer, 'Brother Tam');
});
