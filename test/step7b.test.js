// Build step 7, part 1, half B tests: the Stores, the Wilds and the Fog.
// Gorm blocking the gate, the six new tasks, items that nudge the tally,
// the level-5 check, leaving through the fog (one way) with the classes on
// offer, and the do-over ("start over").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { tally } = require('../server/zone');
const S = require('../server/zone-script');
const { AREA_RESET_SECONDS } = require('../server/combat');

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

// A new character standing (already awake) in a zone room.
function at(room, { level = 1, mentor = null, dice = scripted() } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, mentor };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  if (level > 1) made.game.setLevel(player, level);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, dice, player, ch: player.character, say, seen };
}

test('Gorm blocks the gate east until the sparring task is solved', () => {
  const s = at('grey/yard-gate');
  assert.match(s.say('east'), /Gorm steps in front of the gate, grinning\. "Not till we've sorted out our bout!"/);
  assert.equal(s.ch.room, 'grey/yard-gate');
  s.say('pray');
  assert.match(s.say('east'), /The Stores/);
  assert.equal(s.ch.room, 'grey/stores');
});

test('the Stores: the quartermaster\'s shop, and the chit task gives a cap', () => {
  const s = at('grey/stores', { mentor: 'sefira' });
  const look = s.say('look');
  assert.match(look, /This is the quartermaster's stores/);
  assert.match(look, /Sefira runs a finger down the open ledger/);
  assert.match(s.say('list'), /a healing draught: 2 silver moons/);
  const out = s.say('read ledger');
  assert.match(out, /marked "one cap, owed"/);
  assert.match(out, /You now have a leather cap\./);
  assert.equal(s.ch.zone.tasks.chit, 'study');
  assert.match(s.say('look'), /Your cap has been issued\. \("wear cap" to put it on\.\)/);
});

test('the granary, the campfire wolf and the lost herder', () => {
  const g = at('grey/granary');
  assert.match(g.say('read label'), /Peppermint oil/);
  assert.equal(g.ch.zone.tasks.grain, 'study');

  const w = at('grey/campfire');
  assert.match(w.say('say Easy there, easy'), /You talk to the wolf, low and steady/);
  assert.equal(w.ch.zone.tasks.wolf, 'talk');
  assert.match(w.say('look'), /The young wolf keeps its distance/);
  assert.equal(w.game.rooms['grey/campfire'].rest, 'campsite', 'resting is quicker here');

  const h = at('grey/ridge');
  const out = h.say('sneak');
  assert.match(out, /help the herder down the far side/);
  assert.match(out, /The grateful herder presses a healing draught into your hand\./);
  assert.ok(h.ch.inventory.some((i) => i.t === 'common/healing-draught'));
});

test('the gatekeeper and the last lesson; eight tasks in all', () => {
  const g = at('grey/fog-gate');
  assert.match(g.say('look'), /who are you going to be\?/);
  assert.match(g.say('say I will be someone who keeps their word'), /You tell the gatekeeper who you mean to be/);
  const l = at('grey/fog-edge', { mentor: 'bora' });
  assert.match(l.say('look'), /Bora Krenn says, "Last lesson\. Same as the first\. Fists up\."/);
  assert.match(l.say('read waystone'), /What stands in the fog is what you bring to it/);
  assert.equal(S.tasks.length, 8);
  assert.deepEqual(S.tasks.map((t) => t.room.split('/')[1]),
    ['yard-gate', 'practice-ring', 'stores', 'granary', 'campfire', 'ridge', 'fog-gate', 'fog-edge'], 'two per area after the Hall');
  for (const t of S.tasks) {
    for (const a of ['sneak', 'talk', 'pray']) assert.equal(typeof t[a], 'string', `${t.id} ${a}`);
    assert.ok(t.study.read.length && t.fight.monster, t.id);
    for (const m of ['fight', 'sneak', 'talk', 'pray', 'study']) assert.ok(t.mentorHints[m], `${t.id} hint ${m}`);
  }
});

test('zone items: recorded once, only in the zone, but count nothing toward classes; they come back', () => {
  // Items no longer count (the user's choice, 27 November 2026: players
  // pick everything up to sell). They are still recorded, once each.
  const s = at('grey/stores');
  assert.match(s.say('look'), /A whetstone lies on the ground\./);
  s.say('get whetstone');
  assert.deepEqual(s.ch.zone.items, ['fight']);
  assert.equal(tally(s.ch.zone).fight, 0);
  s.say('drop whetstone');
  s.say('get whetstone');
  assert.deepEqual(s.ch.zone.items, ['fight'], 'not twice');
  s.say('get phrasebook');
  assert.equal(tally(s.ch.zone).talk, 0);
  // Taken items are put back when areas refill.
  assert.doesNotMatch(s.say('look'), /phrasebook lies/);
  s.game.tick(AREA_RESET_SECONDS);
  assert.match(s.say('look'), /A well-thumbed phrasebook lies on the ground\./);
  // Outside the zone, picking one up doesn't count.
  const c = at('west-square/west-square');
  c.game.inventory.putOnFloor('west-square/west-square', { t: 'grey/primer' });
  c.say('get primer');
  assert.equal(tally(c.ch.zone).study, 0);
});

test('the fog: level 5 to enter; your mentor sends you back before that', () => {
  const s = at('grey/fog-edge', { mentor: 'oska' });
  s.say('pray'); // clear the shape from the path
  assert.match(s.say('east'), /Oska Vranj stops you with a hand on your arm\. "Not yet\. Back to the Wilds/);
  assert.equal(s.ch.room, 'grey/fog-edge');
  const t = at('grey/fog-edge', { level: 5 });
  const out = t.say('east');
  assert.match(out, /In the Fog/);
  assert.match(out, /"Is this the life you want\?"/);
  assert.equal(t.ch.zone.done, undefined, 'still in the zone');
});

test('walking out of the fog: West Square, one way, and the classes on offer are saved', () => {
  const s = at('grey/fog', { level: 5, mentor: 'bora' });
  s.ch.zone.tasks = { sparring: 'fight', wolf: 'talk' };
  const out = s.say('east');
  assert.match(out, /You are standing in a city square, with no fog anywhere behind you\./);
  assert.match(out, /You have the makings of a warrior, or perhaps a scout\./);
  assert.match(out, /West Square/);
  assert.equal(s.ch.room, 'west-square/west-square');
  assert.equal(s.ch.zone.done, true);
  assert.deepEqual(s.ch.zone.offered, ['warrior', 'scout']);
  assert.ok(!Object.values(s.game.rooms['west-square/west-square'].exits).some((r) => r.startsWith('grey/')), 'no way back');
  const h = at('grey/fog', { level: 5, mentor: 'teodor' });
  h.ch.zone.tasks = { a: 'pray', b: 'pray', c: 'fight' };
  assert.match(h.say('east'), /the makings of a holy warrior, or perhaps a priest\./);
  const m = at('grey/fog', { level: 5, mentor: 'sefira' });
  assert.match(m.say('east'), /the makings of a mage, or perhaps a warrior\./, '"an" is not needed; mage first');
});

test('mage needs study first: one study task doesn\'t turn a sneak into a mage', () => {
  const { classesOffered } = require('../server/zone');
  // Found in the browser: mentor Nix, seven tasks sneaked, one read, a whetstone.
  assert.deepEqual(classesOffered({ fight: 0.5, sneak: 9, talk: 0, pray: 0, study: 1 }), ['scout', 'rogue']);
  assert.deepEqual(classesOffered({ fight: 0, sneak: 3, talk: 0, pray: 0, study: 6 }), ['mage', 'rogue']);
  // With averages (27 November 2026) mage and warrior tie at 4: both are
  // offered, warrior named first.
  assert.deepEqual(classesOffered({ fight: 4, sneak: 0, talk: 0, pray: 0, study: 4 }), ['warrior', 'mage'], 'a tie in study and fight: both offered');
});

test('fleeing never carries you past a blocker or out of the zone', () => {
  const s = at('grey/yard-gate');
  const gorm = s.game.combat.monstersIn('grey/yard-gate')[0];
  s.game.combat.engage(s.player, gorm, 2);
  s.dice.pcts.push(true); s.dice.ranges.push(0);
  s.say('flee');
  assert.equal(s.ch.room, 'grey/yard', 'west, not east past Gorm');
  const f = at('grey/fog', { level: 5 });
  f.game.combat.spawn('grey/shape', 'grey/fog');
  const shape = f.game.combat.monstersIn('grey/fog')[0];
  f.game.combat.engage(f.player, shape, 2);
  f.dice.pcts.push(true); f.dice.ranges.push(0);
  f.say('flee');
  assert.equal(f.ch.room, 'grey/fog-edge', 'not out into the city');
  assert.equal(f.ch.zone.done, undefined);
});

test('start over: only in the fog, asks first, then back to level 1 on your cot with a starting kit', () => {
  const s = at('grey/stores', { level: 5 });
  assert.match(s.say('start over'), /Only in the fog can you start over\./);
  const f = at('grey/fog', { level: 5, mentor: 'nix' });
  f.ch.inventory.push({ t: 'common/sword' });
  f.ch.coins = 500;
  f.ch.xp = 30;
  f.ch.zone.tasks = { sparring: 'sneak' };
  assert.match(f.say('start over'), /This can't be undone\. Type "start over yes"/);
  assert.equal(f.ch.level, 5, 'nothing changed yet');
  const out = f.say('start over yes');
  assert.match(out, /everything you were falls away like a dream/);
  assert.match(out, /Up you get, there's work/);
  assert.equal(f.ch.room, 'grey/hall');
  assert.equal(f.ch.level, 1);
  assert.equal(f.ch.xp, 0);
  assert.equal(f.ch.hits, 22);
  assert.equal(f.ch.coins, 50, 'the starting kit\'s coins');
  assert.deepEqual(f.ch.inventory.map((i) => i.t), ['common/small-bag']);
  assert.deepEqual(Object.values(f.ch.equipment).map((i) => i.t).sort(), ['common/club-shoddy', 'common/worn-clothes']);
  assert.equal(f.ch.zone.mentor, undefined);
  assert.deepEqual(f.ch.zone.tasks, {});
  assert.equal(f.ch.zone.lying, true);
});

test('area files: "nudges:" and "floor:" are checked', () => {
  const w = (body) => buildWorld({ 'x.txt': `area: x\nitem: i\nname: I\nkind: thing\n${body}` }, null);
  assert.equal(w('nudges: pray\ndescription:\n  I.').items['x/i'].nudges, 'pray');
  assert.match(w('nudges: dance\ndescription:\n  I.').errors[0].msg, /Nudges must be one of: fight, sneak, talk, pray, study/);
  const r = buildWorld({ 'x.txt': 'area: x\nitem: i\nname: I\nkind: thing\ndescription:\n  I.\nroom: r\nname: R\nfloor: i, ghost\ndescription:\n  R.' }, null);
  assert.match(r.errors[0].msg, /"ghost" on the floor of "r" isn't an item/);
  assert.deepEqual(r.rooms['x/r'].floor, ['x/i']);
});
