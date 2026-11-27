// Build step 7, part 1, half A tests: the grey zone's Hall and Yard. Waking
// on a cot, "stand", the five mentors ("talk", "follow"), the Yard's two
// tasks solved each of the five ways, the tally and the classes it offers,
// gentler death in the zone, and older characters sent through the zone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const R = require('../server/combat-rules');
const { tally, classesOffered } = require('../server/zone');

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

// A brand-new character, entering the world for the first time. With
// "at", they are placed there first (as if they had walked there).
function fresh({ at = null, dataDir = tempDir(), dice = scripted(), prepare = null } = {}) {
  const made = createServer({ dataDir, log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  if (at) { ch.room = at; ch.zone = { started: true }; }
  if (prepare) prepare(ch);
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const first = seen.join('\n');
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, dice, acc, player, ch: player.character, say, first, seen };
}

const meetAll = (s) => { for (const m of ['bora', 'nix', 'oska', 'teodor', 'sefira']) s.say(`talk ${m}`); };

test('a new character wakes on a cot in the Hall and must stand before walking', () => {
  const s = fresh();
  assert.equal(s.ch.room, 'grey/hall');
  assert.match(s.first, /"Up you get, there's work\."/);
  assert.match(s.first, /The Grey Hall/);
  assert.match(s.say('east'), /You're still lying on your cot\. Type "stand"/);
  assert.equal(s.ch.room, 'grey/hall');
  assert.match(s.say('stand'), /You swing your legs off the cot and stand/);
  assert.match(s.say('stand'), /already standing/);
  assert.match(s.say('east'), /The Yard/);
});

test('the Yard: five mentors, each with a lesson; follow only after meeting them all, and only once', () => {
  const s = fresh({ at: 'grey/yard' });
  const look = s.say('look');
  for (const n of ['Bora Krenn', 'Nix', 'Oska Vranj', 'Teodor Silvercoin', 'Sefira']) assert.match(look, new RegExp(n));
  assert.match(look, /Talk to each of them/);
  assert.match(s.say('talk bora'), /'consider' it first\. Then 'kill' it/);
  assert.match(s.say('follow bora'), /Meet them all first\. You haven't talked to Nix, Oska Vranj, Teodor Silvercoin, Sefira yet\./);
  assert.match(s.say('talk to nix'), /Your boots are on the barrel/);
  s.say('talk oska');
  s.say('talk teodor');
  assert.match(s.say('talk sefira'), /You have met them all\. "follow" the one/);
  assert.match(s.say('talk gorm'), /no one here called "gorm"/);
  assert.match(s.say('follow sefira'), /You choose to follow Sefira\./);
  assert.match(s.say('follow bora'), /You already follow Sefira\. That choice is made\./);
  assert.match(s.say('score'), /You follow Sefira\./);
  assert.doesNotMatch(s.say('look'), /Talk to each of them/);
  assert.match(s.say('east'), /Sefira is here, reading something over your shoulder\./);
  assert.match(s.say('look'), /Sefira taps the notice on the gatepost\. "Read it\."/, 'your mentor\'s hint');
});

test('mentors are only in the Yard', () => {
  const s = fresh({ at: 'grey/yard-gate' });
  assert.match(s.say('talk bora'), /no one here called "bora"/);
  assert.match(s.say('follow bora'), /no one here called "bora"/);
});

test('the sparring task, solved by talking, sneaking, praying or reading: experience as if from the fight', () => {
  const worth = R.experienceFor(1, { level: 1, kind: 'ordinary' });
  const ways = [
    ['say Hello there', 'talk', /You ask Gorm what he wants/],
    ['sneak', 'sneak', /slip along the wall behind him/],
    ['pray', 'pray', /Gorm has gone pink/],
    ['read notice', 'study', /"No bouts at the gate\. By order\."/],
  ];
  for (const [cmd, approach, text] of ways) {
    const s = fresh({ at: 'grey/yard-gate' });
    assert.match(s.say('look'), /Gorm stands in front of the gate, grinning/);
    const out = s.say(cmd);
    assert.match(out, text, cmd);
    assert.match(out, new RegExp(`You gain ${worth} experience\\.`), cmd);
    assert.equal(s.ch.zone.tasks.sparring, approach);
    assert.match(s.say('look'), /Gorm leans on the wall, letting people by\./);
    // Solved once only.
    assert.doesNotMatch(s.say(cmd), /You gain/, `${cmd} twice`);
    assert.equal(s.ch.xp, worth);
  }
});

test('reading the wrong thing, or sneaking and praying where nothing needs it', () => {
  const s = fresh({ at: 'grey/yard-gate' });
  assert.match(s.say('read'), /Read what\?/);
  assert.match(s.say('read sky'), /nothing here to read/);
  assert.equal(s.ch.zone.tasks.sparring, undefined);
  const y = fresh({ at: 'grey/yard' });
  assert.match(y.say('sneak'), /nothing here to sneak past/);
  assert.match(y.say('pray'), /Nothing here seems to need an answer/);
  assert.match(y.say('read notice'), /nothing here to read/);
});

test('the sparring task, solved by fighting: Gorm yields (no corpse), experience from the kill only', () => {
  const s = fresh({ at: 'grey/yard-gate' });
  const gorm = s.game.combat.monstersIn('grey/yard-gate')[0];
  assert.equal(gorm.name, 'Gorm');
  s.game.combat.engage(s.player, gorm, 0);
  gorm.hits = 1;
  s.dice.pcts.push(true, false); s.dice.ranges.push(3);
  s.seen.length = 0;
  s.game.combat.playerAttacks(s.player, gorm);
  const out = s.seen.join('\n');
  assert.match(out, /Gorm is beaten\./);
  assert.doesNotMatch(out, /dies/);
  assert.equal(s.game.combat.corpses.get('grey/yard-gate'), undefined, 'no corpse');
  assert.equal(s.ch.zone.tasks.sparring, 'fight');
  assert.equal((out.match(/You gain/g) || []).length, 1, 'one lot of experience');
});

test('the practice sword task: kill the rat, or another way; either gives the sword', () => {
  const s = fresh({ at: 'grey/practice-ring' });
  const rat = s.game.combat.monstersIn('grey/practice-ring').find((m) => m.template === 'grey/yard-rat');
  s.game.combat.engage(s.player, rat, 0);
  rat.hits = 1;
  s.dice.pcts.push(true, false); s.dice.ranges.push(3);
  s.game.combat.playerAttacks(s.player, rat);
  assert.equal(s.ch.zone.tasks['practice-sword'], 'fight');
  assert.ok(s.ch.inventory.some((i) => i.t === 'grey/practice-sword'));

  const r = fresh({ at: 'grey/practice-ring' });
  assert.match(r.say('read slate'), /signed out by "Gorm, to the fence\."/);
  assert.match(r.seen.join('\n'), /You now have a wooden practice sword \(shoddy\)\./);
  assert.equal(r.ch.zone.tasks['practice-sword'], 'study');
});

test('practice dummies never hit back, and are beaten rather than killed', () => {
  const s = fresh({ at: 'grey/practice-ring' });
  const dummy = s.game.combat.monstersIn('grey/practice-ring').find((m) => m.template === 'grey/dummy');
  s.game.combat.engage(s.player, dummy, 0);
  s.player.fight.target = dummy;
  const before = s.ch.hits;
  for (let i = 0; i < 3; i++) { s.dice.pcts.push(false); s.game.combat.round(s.player); } // you miss three times
  assert.equal(s.ch.hits, before, 'the dummy never struck');
});

test('the tally: tasks count 1, your mentor 2, items nothing; it offers your best fit and the next', () => {
  const zone = { mentor: 'bora', tasks: { sparring: 'talk', 'practice-sword': 'fight' }, items: ['pray'] };
  // Items picked up count nothing (the user's choice, 27 November 2026).
  assert.deepEqual(tally(zone), { fight: 3, sneak: 0, talk: 1, pray: 0, study: 0 });
  // Two-approach classes score their average (27 November 2026): talk +
  // sneak or pray + fight averages below fight's 3.
  assert.deepEqual(classesOffered(tally(zone)), ['warrior', 'scout'], 'fight 3 beats every two-approach average');
  assert.deepEqual(classesOffered(tally({ mentor: 'sefira', tasks: { a: 'study', b: 'sneak' } })), ['mage', 'rogue']);
  assert.deepEqual(classesOffered(tally({ mentor: 'oska', tasks: { a: 'pray' } })), ['priest', 'rogue']);
  assert.deepEqual(classesOffered(tally({})).length, 2, 'always two to choose from');
  const s = fresh({ at: 'grey/yard' });
  meetAll(s);
  s.say('follow nix');
  s.game.command(s.player, 'east');
  s.say('sneak');
  assert.deepEqual(tally(s.ch.zone), { fight: 0, sneak: 3, talk: 0, pray: 0, study: 0 });
});

test('dying in the zone is gentler: you keep your gear, no penalty, and wake at the zone\'s standing stone', () => {
  const s = fresh({ at: 'grey/practice-ring' });
  s.ch.coins = 33;
  const carried = s.ch.inventory.length;
  s.seen.length = 0;
  s.game.combat.falls(s.player, { name: 'a fat yard rat' });
  const out = s.seen.join('\n');
  assert.match(out, /You wake on the cold ground beside a standing stone/);
  assert.match(out, /you keep everything you carried/);
  assert.equal(s.ch.room, 'grey/standing-stone');
  assert.equal(s.ch.coins, 33);
  assert.equal(s.ch.inventory.length, carried);
  assert.ok(!s.ch.corpses || !s.ch.corpses.length, 'no corpse');
  assert.ok(!s.ch.penaltyUntil, 'no experience penalty');
  assert.equal(s.ch.hits, 6);
  // With no menhir in the zone at all, you wake on your cot instead.
  const t = fresh({ at: 'grey/yard' });
  t.game.rooms['grey/standing-stone'].menhir = false;
  t.seen.length = 0;
  t.game.combat.falls(t.player, { name: 'a fat yard rat' });
  assert.match(t.seen.join('\n'), /You wake on your cot in the grey hall/);
  assert.equal(t.ch.room, 'grey/hall');
});

test('characters made before the zone existed go through it, keeping everything', () => {
  const s = fresh({
    prepare: (ch) => {
      delete ch.zone; // as saved before step 7
      ch.room = 'west-square/harbour-road';
      ch.level = 4;
      ch.xp = 17;
      ch.coins = 999;
      ch.kitGiven = true; // older characters already had their kit
    },
  });
  assert.equal(s.ch.room, 'grey/hall');
  assert.match(s.first, /Up you get, there's work/);
  assert.equal(s.ch.level, 4);
  assert.equal(s.ch.xp, 17);
  assert.equal(s.ch.coins, 999);
  assert.equal(s.ch.zone.lying, true);
});

test('someone stranded by a removed room: the Hall in the zone, West Square once through the fog', () => {
  const s = fresh({ at: 'grey/practice-ring' });
  const rooms = { ...s.game.rooms };
  delete rooms['grey/practice-ring'];
  s.game.replaceRooms(rooms);
  assert.equal(s.ch.room, 'grey/hall');
  const t = fresh({ at: 'west-square/harbour-road', prepare: (ch) => { ch.zone.done = true; } });
  const rooms2 = { ...t.game.rooms };
  delete rooms2['west-square/harbour-road'];
  t.game.replaceRooms(rooms2);
  assert.equal(t.ch.room, 'west-square/west-square');
});

test('area files: "harmless" and "yields" are monster flags', () => {
  const w = buildWorld({ 'x.txt': 'area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: a dummy\nlevel: 1\nflags: harmless, yields\ndescription:\n  D.' }, null);
  assert.deepEqual(w.errors, []);
  assert.deepEqual(w.monsters['x/m'].flags, ['harmless', 'yields']);
});
