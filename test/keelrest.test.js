// Keelrest, the whalers' island (levels 25 to 30), and Overdue, the story of
// the late airship (design/archive/airship-draft.md, approved 24 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const K = (id) => `keelrest/${id}`;
const DOCK = 'west-square/dockside';
const PIG = 'west-square/pig-and-shield';
const GULL = 'west-square/gulls-rest';

// Nobody attacks and nothing misses: luck is kept out of these tests.
function world({ at = DOCK, className = 'warrior', skills = [], empty = true, step = null, n = 0 } = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const always = { pct: () => true, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng: always, fumbles: { pct: () => false, range: (lo) => lo } });
  const { game, accounts } = made;
  if (empty) game.combat.setWorld(game.combat.templates, []);
  const acc = accounts.register('Tester', 'secret1');
  accounts.createCharacter(acc, 'Ana');
  accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level: 27, className, skills, power: 30 });
  if (step !== null) ch.quests = { active: { overdue: { step, n } }, done: {} };
  const seen = [];
  const player = game.enter(acc, 'Ana', (t) => seen.push(t.replace(/\{[a-z]+\}|\{\/\}/g, '')), () => {});
  game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n').replace(/\s+/g, ' '); };
  const see = (room) => { const was = ch.room; ch.room = room; const t = say('look'); ch.room = was; return t; };
  return { ...made, ch, player, say, see, at: () => (ch.quests.active.overdue || {}).step };
}

test('the island: 12 rooms, every way has a way back, and the thorns shut off the valley', () => {
  const { rooms } = world().game;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('keelrest/'));
  assert.equal(ids.length, 12);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
  const links = new Set();
  for (const id of ids) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
      links.add([id, to].map((x) => x.slice(9)).sort().join(' '));
    }
  }
  assert.deepEqual([...links].sort(), ['dark-firs storm-stone', 'dark-firs stream', 'dark-firs woods-edge', 'flensing-beach kelp-strand',
    'flensing-beach landing', 'green-valley stream', 'landing upturned-boats', 'oil-sheds upturned-boats', 'upturned-boats winter-hall',
    'upturned-boats woods-edge', 'windfall woods-edge']);
  assert.equal(rooms[K('winter-hall')].rest, 'campsite');
});

test('the creatures: where they are, and none in the rooms meant to be safe', () => {
  const { game } = world({ empty: false });
  const got = {};
  for (const id of Object.keys(game.rooms).filter((x) => x.startsWith('keelrest/'))) {
    for (const m of game.combat.monstersIn(id)) got[id.slice(9)] = [...(got[id.slice(9)] || []), `${m.template.slice(9)} ${m.level}`];
  }
  assert.deepEqual(got, {
    'flensing-beach': ['great-skua 26'],
    'kelp-strand': ['elephant-seal 25', 'elephant-seal 25'],
    windfall: ['wild-pig 26', 'wild-pig 26'],
    'dark-firs': ['fir-spider 27'],
    'storm-stone': ['stone-spark 30'],
    'green-valley': ['old-boar 28'],
  });
});

test('the boat: there and back, at any level and with no story, and the help says so', () => {
  const w = world();
  w.ch.level = 5;
  assert.match(w.say('travel keelrest'), /The Sorry has a deck like a lid.*"That was a small one," says Hesk\..*The Landing/);
  assert.equal(w.ch.room, K('landing'));
  assert.match(w.say('travel docks'), /something that isn't Hesk.*Dockside/);
  assert.equal(w.ch.room, DOCK);
  assert.match(w.say('help travel'), /Keelrest\*?\*? \(levels 25 to 30\): "travel keelrest" from Dockside/);
  assert.match(w.see('west-square/sea-square'), /the airship mooring, a tall iron mast with a gull asleep on it/);
});

test('without the story, nothing gives the ship away', () => {
  const w = world();
  for (const id of Object.keys(w.game.rooms).filter((x) => x.startsWith('keelrest/'))) assert.doesNotMatch(w.see(id), /airship|paint(?!ed outline)|Nico/, id);
  assert.match(w.see(K('green-valley')), /very green for the time of year/);
  assert.doesNotMatch(w.see(PIG), /Livia/);
  assert.doesNotMatch(w.see(GULL), /Ottavio/);
  w.ch.room = K('landing');
  assert.match(w.say('talk hesk'), /Room on the Beach: a daily patrol, suggested level 25/);
});

test('Overdue, from Petr to Petr, reading the crates', () => {
  const w = world();
  assert.match(w.say('talk petr'), /Overdue/);
  assert.match(w.say('accept overdue'), /Take his boat/);
  assert.match(w.see(GULL), /Ottavio Prell/);
  w.ch.room = GULL;
  assert.match(w.say('talk prell'), /forty paces long/);
  w.ch.room = DOCK;
  w.say('travel keelrest');
  assert.match(w.say('south'), /You could talk to her/);
  assert.match(w.say('talk toska'), /There's no ship here/);
  assert.match(w.say('ask 1'), /A bribe's when you don't do the work/);
  assert.match(w.say('ask 2'), /paid twice/);
  assert.equal(w.at(), 0, 'the wrong things change nothing');
  assert.match(w.say('ask 3'), /There's nobody hurt/);
  assert.equal(w.at(), 1);
  assert.match(w.say('south'), /green paint on a tree by the east path/);
  assert.match(w.say('west'), /There's no paint here/);
  w.say('east');
  assert.match(w.say('east'), /green paint down the south path/);
  assert.match(w.say('east'), /There's no paint here/);
  w.say('west');
  assert.match(w.say('south'), /green handprint/);
  assert.match(w.say('journal'), /The last sign you found was at the Stream/);
  assert.match(w.say('west'), /An old boar has got hold of one corner/);
  assert.equal(w.at(), 2);
  assert.doesNotMatch(w.say('look'), /Nico/, 'still under the skins');
  assert.match(w.say('read crates'), /sneezes eleven times.*Then come and hold something.*four rings as tall as a house/);
  assert.equal(w.at(), 3);
  assert.match(w.say('look'), /Nico Fenn is here/);
  assert.match(w.say('talk nico'), /unless there's water running/);
  for (const c of ['wake water', 'wake the fire ring']) w.say(c);
  assert.match(w.say('wake air'), /She has come upright.*first good north wind/);
  assert.equal(w.at(), 4);
  assert.match(w.say('talk nico'), /Go and tell the captain/);
  w.ch.room = PIG;
  assert.match(w.say('look'), /Captain Livia Candro is here/);
  assert.match(w.say('talk captain'), /thirty-one parcels.*You have the order book/);
  assert.match(w.say('talk livia'), /a sack and a half to go/);
  w.ch.room = DOCK;
  const { coins } = w.ch;
  const out = w.say('talk petr');
  assert.match(out, /"I ordered pencils," he says.*You gain 4700 experience.*What would you do\?".*1\. Say no airship has tied up 2\. Show the agent the book/);
  assert.equal(w.ch.coins - coins, 1300);
  assert.ok(w.ch.inventory.some((i) => i.t === 'keelrest/flying-cap'));
  assert.doesNotMatch(w.see(PIG), /Livia/);
});

test('the boar: every way past it leads to Nico', () => {
  for (const [cmd, want] of [['pray', /one clap of thunder/], ['sneak', /like a tablecloth/], ['read labels', /PEPPER/]]) {
    const w = world({ at: K('green-valley'), step: 2, empty: false });
    assert.match(w.say(cmd), want, cmd);
    assert.doesNotMatch(w.say('look'), /old boar is here/, `${cmd}: he's gone`);
    assert.equal(w.at(), 3, cmd);
  }
  const w = world({ at: K('green-valley'), step: 2, empty: false });
  const m = w.game.combat.monstersIn(K('green-valley'))[0];
  w.say('attack boar');
  m.hits = 1;
  for (let i = 0; i < 20 && w.at() === 2; i++) w.game.combat.tick(1);
  assert.equal(w.at(), 3, 'fought');
});

test('the rings: every wrong try is answered and costs nothing', () => {
  const w = world({ at: K('green-valley'), step: 3 });
  assert.match(w.say('wake'), /Wake which ring\?/);
  assert.equal(w.ch.quests.active.overdue.n, 0);
  const v = world({ at: K('green-valley'), step: 3 });
  assert.match(v.say('wake stone'), /holding her down/);
  assert.match(v.say('wake ship'), /Wake which ring\?/);
  assert.match(v.say('wake fire'), /Not without water!/);
  assert.match(v.say('wake air'), /It wants to be warm first/);
  assert.match(v.say('pray'), /It wants to be warm first/);
  assert.equal(v.ch.quests.active.overdue.n, 0);
  assert.match(v.say('wake water'), /Good morning/);
  assert.match(v.say('look'), /You could wake the fire ring or the air ring/);
  assert.match(v.say('wake water'), /already done that/);
  assert.match(v.say('wake'), /Wake which ring\?/);
  assert.match(v.say('wake stone'), /holding her down/);
  assert.match(v.say('wake air'), /It wants to be warm first/);
  assert.match(v.say('wake fire'), /somewhere to lie down/);
  assert.match(v.say('pray'), /You ask Arandine, politely/);
  assert.equal(v.at(), 4);
});

test('a mage can wake the fire ring with a firebolt', () => {
  const w = world({ at: K('green-valley'), step: 3, className: 'mage', skills: ['firebolt'] });
  assert.match(w.say('look'), /As a mage, you could also "cast firebolt fire"/);
  assert.match(w.say('cast firebolt fire'), /Not without water!/);
  w.say('wake water');
  assert.match(w.say('cast firebolt fire'), /You could have asked/);
  assert.equal(w.ch.quests.active.overdue.n, 2);
});

test('what Petr tells the agent: each answer changes the inn and what Petr says, and earns no points', () => {
  for (const [n, now, room, later] of [
    [1, /a very truthful sort of lie/, /airship drawn on it, very small/, /I go to bed early/],
    [2, /all turnips here/, /RESERVED, SPRING/, /on the list again/],
  ]) {
    const w = world();
    w.ch.quests = { active: {}, done: { overdue: 1 } };
    const before = w.game.standing.points(w.ch, 'city');
    assert.match(w.say('talk petr'), /buying me dinner again tonight/);
    assert.match(w.say(`ask ${n}`), now);
    assert.equal(w.game.standing.points(w.ch, 'city'), before);
    assert.match(w.see(GULL), room);
    assert.match(w.say('talk petr'), later);
    assert.doesNotMatch(w.say('talk petr'), later, 'said once');
  }
});

test('the patrols pay for two seals and two pigs', () => {
  for (const [id, giver, at, mob, xp] of [['room-on-the-beach', 'hesk', 'landing', 'elephant-seal', 100], ['pigs-in-the-oil', 'toska', 'upturned-boats', 'wild-pig', 100]]) {
    const w = world({ at: K(at) });
    assert.match(w.say(`talk ${giver}`), /a daily patrol/);
    w.say('accept');
    assert.ok(w.ch.quests.active[id], id);
    const m = { template: K(mob) };
    w.game.quests.onKill(w.player, m);
    w.game.quests.onKill(w.player, m);
    const { coins } = w.ch; const was = w.ch.xp || 0;
    w.say(`talk ${giver}`);
    assert.ok(!w.ch.quests.active[id]);
    assert.equal(w.ch.coins - coins, 100);
    assert.equal((w.ch.xp || 0) - was, xp);
  }
});

test('dying on the island: you wake outside the city, and the corpse waits', () => {
  const w = world({ at: K('dark-firs') });
  w.ch.coins = 50;
  w.game.death.dies(w.player, { name: 'a fir spider' });
  assert.ok(w.game.rooms[w.ch.room].menhir);
  assert.match(w.ch.room, /^west-/);
  assert.equal(w.ch.corpses[0].room, K('dark-firs'));
});
