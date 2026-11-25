// Build step 6 (half A) tests: dying, corpses that keep what you carried,
// the nearest menhir, half experience for 30 minutes of real time,
// "recover", and corpses surviving a restart.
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

// A world on a clock the test can move. Players join in a room.
function world({ dataDir = tempDir(), clock = { now: new Date(2026, 10, 24, 12) } } = {}) {
  const made = createServer({ dataDir, log: () => {}, clock: () => clock.now });
  let acc = made.accounts.login('Tester', 'secret1');
  if (!acc) acc = made.accounts.register('Tester', 'secret1');
  const join = (name, room) => {
    if (!made.accounts.findCharacter(acc, name)) {
      made.accounts.createCharacter(acc, name);
      made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    }
    if (room) made.accounts.findCharacter(acc, name).room = room;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch: player.character, seen, say, text: () => seen.join('\n') };
  };
  const later = (minutes) => { clock.now = new Date(clock.now.getTime() + minutes * 60000); };
  return { ...made, join, clock, later, dataDir };
}

const killer = { name: 'a beastman raider' };
const die = (w, p) => { p.seen.length = 0; w.game.combat.falls(p.player, killer); return p.text(); };

test('dying: what you carry and your coins stay on your corpse; what you wear comes with you', () => {
  const w = world();
  const ana = w.join('Ana', 'west-square/harbour-road');
  ana.ch.inventory.push({ t: 'common/dagger' }, { t: 'common/shot', n: 7 });
  ana.ch.coins = 123;
  const worn = JSON.stringify(ana.ch.equipment);
  const out = die(w, ana);
  assert.match(out, /strikes you down/);
  assert.match(out, /You have died\./);
  assert.match(out, /half experience/);
  assert.deepEqual(ana.ch.inventory, []);
  assert.equal(ana.ch.coins, 0);
  assert.equal(JSON.stringify(ana.ch.equipment), worn, 'worn gear stays on you');
  assert.equal(ana.ch.corpses.length, 1);
  const corpse = ana.ch.corpses[0];
  assert.equal(corpse.room, 'west-square/harbour-road');
  assert.equal(corpse.coins, 123);
  assert.deepEqual(corpse.items.map((i) => i.t), ['common/small-bag', 'common/dagger', 'common/shot']);
  assert.equal(ana.ch.hits, 6, 'a quarter of 22 Hits, rounded up');
  assert.equal(ana.ch.room, 'west-square/menhir');
});

test('the corpse shows in the room; only its owner can loot it, bags first', () => {
  const w = world();
  const ana = w.join('Ana', 'west-square/harbour-road');
  const bor = w.join('Bor', 'west-square/harbour-road');
  // Fill Ana's 10 + 4 slots, so the small bag must come off the corpse first.
  for (let i = 0; i < 13; i++) ana.ch.inventory.push({ t: 'common/dagger' });
  ana.ch.coins = 40;
  die(w, ana);
  assert.match(bor.say('look'), /The corpse of Ana lies here\./);
  assert.match(bor.say('loot'), /That is the corpse of Ana\. Only Ana can loot it\./);
  assert.match(bor.say('get dagger from corpse'), /Only Ana can loot it/);
  assert.equal(ana.ch.corpses[0].items.length, 14, 'nothing taken');

  ana.ch.room = 'west-square/harbour-road';
  assert.match(ana.say('look'), /Your corpse lies here\./);
  const out = ana.say('loot');
  assert.match(out, /You take 4 silver moons from your corpse\./);
  assert.match(out, /You take a small bag from your corpse\./);
  assert.equal(ana.ch.inventory.length, 14, 'everything fits again');
  assert.match(out, /With nothing left on it, your corpse fades away\./);
  assert.deepEqual(ana.ch.corpses, []);
  assert.doesNotMatch(bor.say('look'), /corpse/);
});

test('looting a single item from your corpse, with a monster corpse in the room too', () => {
  const w = world();
  const ana = w.join('Ana', 'proving-ground/yard');
  ana.ch.inventory.push({ t: 'common/dagger' });
  die(w, ana);
  w.game.combat.corpses.set('proving-ground/yard', [{ name: 'the corpse of a mine rat', rotAt: 1e9, coins: 2, items: [] }]);
  ana.ch.room = 'proving-ground/yard';
  assert.match(ana.say('get dagger from corpse'), /You take a dagger from your corpse\./);
  assert.match(ana.say('get bag from corpse'), /You take a small bag from your corpse\./);
  assert.match(ana.say('loot'), /You take 5 silver moons from your corpse\./);
  assert.match(ana.text(), /fades away/);
  assert.match(ana.say('loot'), /You take 2 copper bits from the corpse of a mine rat\./, 'then the monster\'s');
});

test('the nearest menhir, in rooms walked; with no route, the first menhir', () => {
  const w = world();
  const d = w.game.death;
  assert.equal(d.nearestMenhir('west-square/harbour-road'), 'west-square/menhir', 'three rooms away');
  w.game.rooms['west-square/net-menders-street'].menhir = true;
  assert.equal(d.nearestMenhir('west-square/harbour-road'), 'west-square/net-menders-street', 'one room away wins');
  assert.equal(d.nearestMenhir('west-square/west-gate'), 'west-square/menhir');
  assert.equal(d.nearestMenhir('west-square/menhir'), 'west-square/menhir', 'dying at a menhir');
  assert.equal(d.nearestMenhir('proving-ground/beast-tunnel'), 'west-square/menhir', 'no walking route: the first menhir');

  const ana = w.join('Ana', 'west-square/harbour-road');
  const bor = w.join('Bor', 'west-square/net-menders-street');
  die(w, ana);
  assert.equal(ana.ch.room, 'west-square/net-menders-street');
  assert.match(bor.text(), /Ana stumbles away from the menhir, gasping\./);
  assert.match(ana.text(), /Net-Menders' Street/, 'you see where you woke');
});

test('dying with nothing carried leaves no corpse', () => {
  const w = world();
  const ana = w.join('Ana', 'west-square/harbour-road');
  ana.ch.inventory = [];
  ana.ch.coins = 0;
  assert.match(die(w, ana), /You carried nothing, so nothing was left behind\./);
  assert.deepEqual(ana.ch.corpses, []);
  assert.match(ana.say('recover'), /no corpse to recover/);
});

test('a world with no menhir at all: you wake in the starting room', () => {
  const areasDir = tempDir();
  fs.writeFileSync(path.join(areasDir, 'town.txt'), 'area: town\nroom: square\nname: Square\nexits: north=yard\ndescription:\n  A square.\nroom: yard\nname: Yard\nexits: south=square\ndescription:\n  A yard.\n');
  const made = createServer({ dataDir: tempDir(), areasDir, startRoom: 'town/square', log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = 'town/yard';
  const seen = [];
  const p = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {});
  made.game.combat.falls(p, killer);
  assert.equal(p.character.room, 'town/square');
  assert.match(seen.join('\n'), /You wake somewhere familiar/);
});

test('half experience for 30 minutes of real time, shown in score', () => {
  const w = world();
  const ana = w.join('Ana', 'west-square/west-square');
  w.game.gainExperience(ana.player, 10);
  assert.match(ana.text(), /You gain 10 experience\./);
  die(w, ana);
  ana.seen.length = 0;
  w.game.gainExperience(ana.player, 11);
  assert.match(ana.text(), /You gain 6 experience \(halved: you died recently\)\./, 'rounded up');
  assert.match(ana.say('score'), /You died recently: half experience for 30 more minutes\./);
  assert.match(ana.say('score'), /Your corpse lies in West Square\./);
  w.later(29);
  assert.match(ana.say('score'), /half experience for 1 more minute\./);
  w.later(1);
  assert.doesNotMatch(ana.say('score'), /died recently/);
  ana.seen.length = 0;
  w.game.gainExperience(ana.player, 11);
  assert.match(ana.text(), /You gain 11 experience\./);
});

test('the penalty runs while you are logged out, and dying again starts it over', () => {
  const dataDir = tempDir();
  const clock = { now: new Date(2026, 10, 24, 12) };
  const first = world({ dataDir, clock });
  const ana = first.join('Ana', 'west-square/west-square');
  die(first, ana);
  first.game.leave(ana.player);
  clock.now = new Date(2026, 10, 24, 12, 20);
  const again = world({ dataDir, clock });
  const back = again.join('Ana');
  assert.match(back.say('score'), /half experience for 10 more minutes/);
  back.ch.inventory.push({ t: 'common/dagger' });
  die(again, back);
  assert.match(back.say('score'), /half experience for 30 more minutes/);
  assert.equal(back.ch.corpses.length, 2, 'two deaths, two corpses');
});

test('recover: moves your corpse to West Square, once an hour', () => {
  const w = world();
  const ana = w.join('Ana', 'west-square/west-square');
  assert.match(ana.say('recover'), /You have no corpse to recover\./);
  ana.ch.room = 'proving-ground/beast-tunnel';
  die(w, ana);
  const watcher = w.join('Cyr', 'west-square/west-square');
  assert.match(ana.say('recover'), /Your corpse is carried to West Square\. Go there and "loot" it\./);
  assert.equal(ana.ch.corpses[0].room, 'west-square/west-square');
  assert.match(watcher.text(), /The corpse of Ana appears\./);
  assert.match(ana.say('recover'), /already in West Square/);
  // Die again somewhere else: the hour isn't up yet.
  ana.ch.room = 'west-square/harbour-road';
  ana.ch.inventory.push({ t: 'common/dagger' });
  die(w, ana);
  w.later(59);
  assert.match(ana.say('recover'), /once an hour\. Try again in 1 minute\./);
  w.later(1);
  assert.match(ana.say('recover'), /carried to West Square/);
  assert.deepEqual(ana.ch.corpses.map((c) => c.room), ['west-square/west-square', 'west-square/west-square']);
  ana.ch.room = 'west-square/west-square';
  ana.say('loot');
  ana.say('loot');
  assert.deepEqual(ana.ch.corpses, [], 'both looted');
});

test('corpses are saved: after a restart they are still there, logged in or not', () => {
  const dataDir = tempDir();
  const clock = { now: new Date(2026, 10, 24, 12) };
  const first = world({ dataDir, clock });
  const ana = first.join('Ana', 'west-square/harbour-road');
  ana.ch.coins = 77;
  die(first, ana);
  first.game.leave(ana.player);
  // A fresh server: Bor sees Ana's corpse though Ana is not logged in.
  const again = world({ dataDir, clock });
  const bor = again.join('Bor', 'west-square/harbour-road');
  assert.match(bor.say('look'), /The corpse of Ana lies here\./);
  assert.match(bor.say('loot'), /Only Ana can loot it/);
  const back = again.join('Ana', 'west-square/harbour-road');
  assert.match(back.say('loot'), /You take 7 silver moons, 7 copper bits from your corpse\./);
});

test('a corpse in a room removed by an area reload moves to West Square', () => {
  const w = world();
  const ana = w.join('Ana', 'proving-ground/wolf-run');
  die(w, ana);
  const rooms = { ...w.game.rooms };
  delete rooms['proving-ground/wolf-run'];
  w.game.replaceRooms(rooms);
  assert.equal(ana.ch.corpses[0].room, 'west-square/west-square');
});

test('area files: "menhir: yes" marks a menhir; anything else is caught', () => {
  const build = (line) => buildWorld({ 'x.txt': `area: x\nroom: r\nname: R\n${line}\ndescription:\n  R.` }, null);
  assert.equal(build('menhir: yes').rooms['x/r'].menhir, true);
  assert.equal(build('menhir: no').rooms['x/r'].menhir, false);
  const bad = build('menhir: maybe').errors;
  assert.match(bad[0].msg, /Menhir must be "yes" or "no"/);
  assert.equal(bad[0].line, 4);
  assert.equal(w0().rooms['west-square/menhir'].menhir, true, 'the first menhir, outside the West Gate');
  assert.equal(w0().rooms['west-square/west-gate'].exits.west, 'west-square/menhir');
});

function w0() {
  return world().game;
}
