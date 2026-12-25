// The map (build step 10; design/archive/map-draft.md, approved 28 November 2026).
// Each area is laid out from its exits, one floor at a time, widening where
// two rooms would share a spot. Rooms go on your map once you've seen them
// with light; the web page gets a box of about 7 by 5 rooms around you, and
// "map" prints the whole floor you've mapped.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { layoutWorld, exitsOf } = require('../server/map');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const HUMAN = { ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'dwarvish' };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A human (no Darksight) on the web page, so statuses arrive.
function world({ at = 'west-square/west-square', dataDir = tempDir(), mapped } = {}) {
  const made = createServer({ dataDir, log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', HUMAN);
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level: 6 });
  if (mapped) ch.mapped = mapped;
  const seen = [];
  const statuses = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {}, (s) => statuses.push(s));
  const say = (cmd) => { seen.length = 0; statuses.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const last = () => statuses[statuses.length - 1];
  return { ...made, dataDir, player, ch, say, last };
}

test('every area lays out with no two rooms on one spot, every room placed', () => {
  const w = world();
  const rooms = w.game.rooms;
  const layouts = layoutWorld(rooms);
  let crooked = 0;
  for (const [area, pos] of Object.entries(layouts)) {
    const ids = Object.keys(rooms).filter((id) => rooms[id].area === area);
    assert.equal(Object.keys(pos).length, ids.length, `${area}: every room placed`);
    const spots = new Set(Object.values(pos).map((p) => p.join(',')));
    assert.equal(spots.size, ids.length, `${area}: no two rooms on one spot`);
    // Flat exits inside the area run in their own direction (perhaps long),
    // except loops that don't close (drawn bent).
    for (const id of ids) {
      for (const [dir, to] of Object.entries(exitsOf(rooms[id]))) {
        if (rooms[to].area !== area || ['up', 'down', 'in', 'out'].includes(dir)) continue;
        const [ax, ay, az] = pos[id]; const [bx, by, bz] = pos[to];
        // Diagonals (29 November 2026) run corner to corner.
        const diag = (sx, sy) => (bx - ax) * sx > 0 && (by - ay) * sy > 0 && Math.abs(bx - ax) === Math.abs(by - ay);
        const ok = az === bz && ({ north: bx === ax && by < ay, south: bx === ax && by > ay, east: by === ay && bx > ax, west: by === ay && bx < ax, northeast: diag(1, -1), northwest: diag(-1, -1), southeast: diag(1, 1), southwest: diag(-1, 1) })[dir];
        if (!ok) crooked++;
      }
    }
  }
  assert.equal(crooked, 12, 'the 6 loops measured for the draft (each counted from both ends)');
  w.game.leave(w.player);
});

test('West Square widens: Trainers\' Row east end, the smithy and the yards all get their own spot', () => {
  const w = world();
  const pos = layoutWorld(w.game.rooms)['west-square'];
  const at = (id) => pos[`west-square/${id}`].join(',');
  assert.notEqual(at('broznez-smithy'), at('row-east'));
  assert.notEqual(at('hammerfall-yard'), at('icebreak-powder'));
  assert.notEqual(at('two-rivers-yard'), at('harbour-road'));
  // Up and down change the floor.
  assert.equal(pos['west-square/temple'][2], 1);
  assert.equal(pos['west-square/sokol-locks'][2], -1);
  w.game.leave(w.player);
});

test('a lit room goes on your map when you arrive; an older character starts with just their room', () => {
  const w = world();
  assert.deepEqual(w.ch.mapped, ['west-square/west-square'], 'only the room they are in');
  w.say('east');
  assert.deepEqual(w.ch.mapped, ['west-square/west-square', 'west-square/harbour-road']);
  w.say('west');
  assert.equal(w.ch.mapped.length, 2, 'no duplicates');
  w.game.leave(w.player);
});

test('a dark room only goes on the map once you see it with light', () => {
  const w = world({ at: 'old-mines/adit' });
  w.say('north'); // the Upper Gallery is dark
  assert.ok(!w.ch.mapped.includes('old-mines/upper-gallery'), 'not mapped in the dark');
  const text = w.say('map');
  assert.match(text, /@/, 'you still show on the map');
  assert.match(text, /isn't on your map yet/);
  const box = w.last().map;
  assert.ok(!box.cells.some((c) => c.id === 'old-mines/upper-gallery'));
  assert.deepEqual(box.you, { x: box.you.x, y: box.you.y });
  // Light a torch: the next reply maps it.
  w.ch.inventory.push({ t: 'common/torch' });
  w.say('look');
  assert.ok(w.ch.mapped.includes('old-mines/upper-gallery'));
  w.game.leave(w.player);
});

test('the map is saved with the character', () => {
  const dataDir = tempDir();
  const w = world({ dataDir });
  w.say('east');
  w.game.leave(w.player);
  const again = createServer({ dataDir, log: () => {} });
  const acc = again.accounts.login('Tester', 'secret1');
  assert.deepEqual(again.accounts.findCharacter(acc, 'Ana').mapped, ['west-square/west-square', 'west-square/harbour-road']);
});

test('"map" prints the floor with marks, the key and the ways off the map', () => {
  const all = (area, w) => Object.keys(w.game.rooms).filter((id) => w.game.rooms[id].area === area);
  const probe = world();
  const ids = all('west-square', probe);
  probe.game.leave(probe.player);
  const w = world({ mapped: ids });
  const text = w.say('map');
  const lines = text.split('\n');
  assert.equal(lines[0], 'Map: West Square and the west gate');
  assert.match(text, /\[@\]/, 'you');
  assert.match(text, /\[\^\]/, 'a way up');
  assert.match(text, /\[v\]/, 'a way down');
  assert.match(text, /\[\$\]/, 'a shop');
  assert.match(text, /\[\*\]/, 'a person');
  assert.match(text, /\[ \]-\[/, 'paths');
  assert.match(text, /@ you {2}\^ up {2}v down {2}% both {2}# door {2}\$ shop {2}\* person/);
  assert.match(text, /\nWays off this map:\n/);
  assert.match(text, /\nWest, from The Menhir Outside the Gate: to The western road\./);
  assert.match(text, /\nNorth, from Gate Lane: to The old mines\./);
  // Upstairs is its own floor.
  w.say('up');
  // (The temple, Orlov's workshop and the wall walk are all upstairs.)
  const up = w.say('map');
  assert.match(up, /^Map: West Square and the west gate, upstairs\n/);
  assert.match(up, /\[@\]/);
  assert.match(up, /East, from On the East Wall: to The beast wastes\./, 'the rope');
  w.game.leave(w.player);
});

test('rooms not yet seen show as a short line leading off', () => {
  const w = world();
  const text = w.say('map');
  // On the square with nothing else mapped: lines out north, east, south and west.
  assert.match(text, /\|\n-\[@\]-\n *\|/);
  w.game.leave(w.player);
});

test('the box: your floor, about 7 by 5 rooms around you, with marks and links', () => {
  const probe = world();
  const ids = Object.keys(probe.game.rooms).filter((id) => probe.game.rooms[id].area === 'west-square');
  probe.game.leave(probe.player);
  const w = world({ mapped: ids });
  w.say('look');
  const box = w.last().map;
  assert.equal(box.width, 7);
  assert.equal(box.height, 5);
  assert.equal(box.floor, '');
  for (const c of box.cells) {
    assert.ok(Math.abs(c.x - box.you.x) <= 3 && Math.abs(c.y - box.you.y) <= 2, `${c.id} is near you`);
  }
  const me = box.cells.find((c) => c.you);
  assert.equal(me.id, 'west-square/west-square');
  assert.equal(me.up, true);
  assert.ok(box.cells.some((c) => c.shop), 'a shop nearby');
  assert.ok(me.links.some((l) => l.dir === 'east' && l.x !== undefined), 'a path east to a mapped room');
  const menhir = box.cells.find((c) => c.id === 'west-square/menhir');
  if (menhir) assert.ok(menhir.links.some((l) => l.off === 'The western road'));
  w.game.leave(w.player);
});

test('"map" works by its own word and is in "help commands"', () => {
  const w = world();
  assert.match(w.say('help commands'), /^map: a map of the rooms you have seen/m);
  w.game.leave(w.player);
});
