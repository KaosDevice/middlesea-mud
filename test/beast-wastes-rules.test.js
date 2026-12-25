// The beast wastes, half A: the rules (approved 28 November 2026,
// design/archive/beast-wastes-draft.md, section 9). War bands that fight
// together, show the room's danger color and share one room-level
// monster's pay; the east wall's rope ("say rope"); "search" in wrecks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const RAT = 'proving-ground/rat'; // level 1

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

// A level-9 dwarf in the proving yard. The yard's monsters are replaced by
// the given spawns. clock: a fake clock for "search".
function world({ spawns = [], level = 9, fumbles = null } = {}) {
  let now = Date.parse('2026-11-28T12:00:00Z');
  const clock = () => new Date(now);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted(false), clock, ...(fumbles ? { fumbles } : {}) });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: YARD, zone: { started: true, done: true } });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  made.game.setLevel(player, level);
  const combat = made.game.combat;
  combat.setWorld(combat.templates, spawns);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const later = (ms) => { now += ms; };
  return { ...made, player, ch: player.character, combat, say, seen, later };
}
const band = (count, level) => [{ monster: RAT, room: YARD, count, band: level }];
const ratsHere = (w) => w.combat.monstersIn(YARD);

// ---------- The area checker ----------

test('the area checker reads "x2 band 32" and "x3 band 39", and refuses bad bands', () => {
  const area = (spawn) => ({ 'x.txt': `area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: M\nlevel: 5\nspawn: ${spawn}\ndescription:\n  M.` });
  const ok = buildWorld(area('r x3 band 9'), null);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.spawns, [{ monster: 'x/m', room: 'x/r', count: 3, band: 9 }]);
  assert.match(buildWorld(area('r band 9'), null).errors[0].msg, /A band is 2 or 3/);
  assert.match(buildWorld(area('r x4 band 9'), null).errors[0].msg, /A band is 2 or 3/);
  assert.match(buildWorld(area('r x2 band 5'), null).errors[0].msg, /above its members'/);
});

test('the area checker reads "rope:" and "search:", and refuses bad ones', () => {
  const two = (extra) => ({ 'x.txt': `area: x\nroom: a\nname: A\nexits: east=b\n${extra}description:\n  A.\nroom: b\nname: B\ndescription:\n  B.` });
  const ok = buildWorld(two('rope: up b\nsearch: 34\n'), null);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.rooms['x/a'].rope, { dir: 'up', to: 'x/b' });
  assert.equal(ok.rooms['x/a'].search, 34);
  assert.match(buildWorld(two('rope: up nowhere\n'), null).errors[0].msg, /doesn't exist/);
  assert.match(buildWorld(two('rope: east b\n'), null).errors[0].msg, /already has an exit east/);
  assert.match(buildWorld(two('rope: sideways b\n'), null).errors[0].msg, /a direction and a room/);
  assert.match(buildWorld(two('search: 101\n'), null).errors[0].msg, /a level from 1 to 100/);
});

// ---------- War bands ----------

test('a war band shows the room\'s danger color, and "consider" says it is a band', () => {
  const w = world({ spawns: band(3, 9) });
  assert.equal(ratsHere(w).length, 3);
  // Level-1 rats would be grey to a level-9 character; a level-9 band is an even fight.
  assert.equal(R.colourFor(9, 1), 'grey');
  const out = w.say('consider rat');
  assert.match(out, /would be a fair fight\. One of a war band of three\./);
});

test('attack one, and the rest of the band joins the fight', () => {
  const w = world({ spawns: band(3, 9) });
  const out = w.say('kill rat');
  assert.equal(w.player.fight.foes.size, 3);
  assert.equal((out.match(/joins the fight!/g) || []).length, 2);
  for (const m of ratsHere(w)) assert.equal(m.target, w.player);
});

test('a band that attacks on sight: the first attacks, then the rest join, in that order', () => {
  const w = world({ spawns: [{ monster: 'proving-ground/bandit', room: 'proving-ground/rat-pit', count: 2, band: 9 }] });
  w.ch.room = 'proving-ground/rat-pit';
  w.seen.length = 0;
  w.combat.onEnter(w.player);
  const out = w.seen.join('\n');
  assert.match(out, /attacks you![\s\S]*joins the fight!/);
  assert.equal(w.player.fight.foes.size, 2);
});

test('a band shares one room-level monster\'s experience and coins', () => {
  const w = world({ spawns: band(3, 9) });
  w.say('kill rat');
  const [first] = ratsHere(w);
  const before = w.ch.xp || 0;
  w.combat.monsterDies(first, w.player);
  assert.equal((w.ch.xp || 0) - before, Math.round(R.experienceFor(9, { level: 9, kind: 'ordinary' }) / 3), 'a third of one level-9 kill');
  // Rats are animals and carry no coins; bandits (level 4) do.
  const v = world({ spawns: [{ monster: 'proving-ground/bandit', room: YARD, count: 3, band: 9 }] });
  v.combat.monsterDies(v.combat.monstersIn(YARD)[0], v.player);
  const corpse = v.combat.corpses.get(YARD).at(-1);
  assert.equal(corpse.coins, Math.floor(R.coinsFor(9, 'ordinary', (a) => a) / 3), 'a third of a level-9 monster\'s coins');
});

test('a band comes back together, only once none is left', () => {
  const w = world({ spawns: band(2, 9) });
  const [a, b] = ratsHere(w);
  w.combat.monsterDies(a, w.player);
  w.game.tick(601);
  assert.equal(ratsHere(w).length, 1, 'still just the survivor');
  w.combat.monsterDies(b, w.player);
  w.game.tick(601);
  assert.equal(ratsHere(w).length, 2, 'both back');
  assert.ok(ratsHere(w).every((m) => m.band && m.band.level === 9 && m.band.size === 2));
});

test('an ordinary pair is untouched: no band, its own level', () => {
  const w = world({ spawns: [{ monster: RAT, room: YARD, count: 2 }] });
  assert.ok(ratsHere(w).every((m) => !m.band));
  assert.match(w.say('consider rat'), /is not worth your time\.$/m);
});

// ---------- The east wall's rope ----------

test('at the bottom, "say rope" gets you hauled up after a few seconds, with a grumble', () => {
  const w = world();
  w.game.rooms[YARD].rope = { dir: 'up', to: 'west-square/west-square' };
  assert.match(w.say('look'), /Type "say rope" \(or "up"\) to be hauled back up\./);
  const out = w.say('say rope please');
  assert.match(out, /A guard calls down: "Again\? Fine\. Grab hold\."/);
  assert.equal(w.ch.room, YARD, 'not yet');
  assert.match(w.say('up'), /Hold on\. The guards are coming\./);
  w.seen.length = 0;
  w.game.tick(6);
  assert.match(w.seen.join('\n'), /the guards haul you up the wall/);
  assert.equal(w.ch.room, 'west-square/west-square');
});

test('on the wall, the rope\'s direction lowers you at once; never into or out of a fight', () => {
  const w = world();
  delete w.game.rooms[YARD].exits.east; // the yard's own east exit, out of the way
  w.game.rooms[YARD].rope = { dir: 'east', to: 'west-square/west-square' };
  assert.match(w.say('look'), /The guards will lower you on the rope: type "east" \(or "say rope"\)\./);
  const out = w.say('east');
  assert.match(out, /lower you down the outside of the wall/);
  assert.equal(w.ch.room, 'west-square/west-square');
  // In a fight, no rope.
  const v = world({ spawns: [{ monster: RAT, room: YARD, count: 1 }] });
  v.game.rooms[YARD].rope = { dir: 'up', to: 'west-square/west-square' };
  v.say('kill rat');
  assert.match(v.say('say rope'), /The guards won't lower a rope into a fight\./);
  assert.equal(v.ch.room, YARD);
});

test('the rope shows on the status bar\'s exits', () => {
  const w = world();
  w.game.rooms[YARD].rope = { dir: 'up', to: 'west-square/west-square' };
  assert.ok(w.game.statusData(w.player).exits.includes('up'));
});

// ---------- Salvage ----------

test('"search" finds about one room-level monster\'s coins, once an hour in each place', () => {
  const w = world();
  w.game.rooms[YARD].search = 34;
  assert.match(w.say('look'), /There is wreckage here you could "search"\./);
  const before = w.ch.coins || 0;
  assert.match(w.say('search'), /You search the wreckage and find /);
  assert.equal((w.ch.coins || 0) - before, R.coinsFor(34, 'ordinary', (a) => a), 'the dice roll their lowest here');
  assert.match(w.say('search'), /picked this wreckage over already/);
  w.later(61 * 60 * 1000);
  assert.match(w.say('search'), /You search the wreckage and find /);
});

test('"search" can turn up a gear-list piece; not with a monster here; nothing elsewhere', () => {
  const fumbles = scripted(true); // every chance comes up
  const w = world({ fumbles });
  w.game.rooms[YARD].search = 34;
  const count = (w.ch.inventory || []).length;
  assert.match(w.say('search'), /Under the timbers you find /);
  assert.equal((w.ch.inventory || []).length, count + 1);
  assert.ok(w.ch.inventory.at(-1).t.startsWith('gear/t30-'), 'item level 30 for a level-34 room');
  const v = world({ spawns: [{ monster: RAT, room: YARD, count: 1 }] });
  v.game.rooms[YARD].search = 34;
  assert.match(v.say('search'), /Not with the mine rat here\./);
  const u = world();
  assert.match(u.say('search'), /nothing here worth taking/);
});
