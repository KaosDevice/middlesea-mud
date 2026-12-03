// Build step 2 tests: area files, the checker, and live reload.
// Each test writes its own area files into an empty temporary folder.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { parseArea, buildWorld, loadWorld } = require('../server/areas');
const { createServer } = require('../server/index');
const config = require('../server/config');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));

const SAMPLE = [
  'area: town', //                                  line 1
  'name: A test town', //                           2
  '', //                                            3
  'room: square', //                                4
  'name: The Square', //                            5
  'light: sunlit', //                               6
  'exits: north=lane, east=other/hut', //           7
  'description:', //                                8
  '  First line of the square', //                 9
  '  continues here.', //                          10
  '', //                                           11
  '  A second paragraph.', //                      12
  '', //                                           13
  'room: lane', //                                 14
  'name: The Lane', //                             15
  'exits: south=square', //                        16
  'description:', //                               17
  '  A narrow lane.', //                           18
].join('\n');

const OTHER = ['area: other', 'room: hut', 'name: A Hut', 'terrain: indoors', 'exits: west=town/square', 'description:', '  A small hut.'].join('\n');

// Mistakes, each with the line the error must point at.
function errorsFor(text) {
  return buildWorld({ 'bad.txt': text }, null).errors;
}

test('reading: fields, defaults and descriptions', () => {
  const { rooms, errors } = buildWorld({ 'town.txt': SAMPLE, 'other.txt': OTHER }, 'town/square');
  assert.deepEqual(errors, []);
  const sq = rooms['town/square'];
  assert.equal(sq.name, 'The Square');
  assert.equal(sq.light, 'sunlit');
  assert.equal(sq.terrain, 'city', 'terrain defaults to city');
  assert.equal(sq.description, 'First line of the square continues here.\n\nA second paragraph.');
  assert.equal(rooms['town/lane'].light, 'normal', 'light defaults to normal');
  assert.equal(rooms['other/hut'].terrain, 'indoors');
});

test('exits between area files', () => {
  const { rooms } = buildWorld({ 'town.txt': SAMPLE, 'other.txt': OTHER }, null);
  assert.equal(rooms['town/square'].exits.north, 'town/lane', 'plain id means this area');
  assert.equal(rooms['town/square'].exits.east, 'other/hut', 'area/room reaches another file');
  assert.equal(rooms['other/hut'].exits.west, 'town/square');
});

test('mistakes are caught, with the right file and line', () => {
  // Exit to another area's room that doesn't exist (the "other" file is missing).
  let e = buildWorld({ 'town.txt': SAMPLE }, null).errors;
  assert.equal(e.length, 1);
  assert.equal(e[0].file, 'town.txt');
  assert.equal(e[0].line, 7);
  assert.match(e[0].msg, /other\/hut.*doesn't exist/);

  e = errorsFor('area: a\nroom: x\nname: X\nexits: north=nowhere\ndescription:\n  Hi.');
  assert.equal(e[0].line, 4);
  assert.match(e[0].msg, /nowhere/);

  e = errorsFor('area: a\nroom: x\nname: X\ndescription:\n  Hi.\nroom: x\nname: X again\ndescription:\n  Hi.');
  assert.equal(e[0].line, 6);
  assert.match(e[0].msg, /appears twice/);

  e = errorsFor('area: a\nroom: x\nname: X');
  assert.equal(e[0].line, 2);
  assert.match(e[0].msg, /no description/);

  e = errorsFor('area: a\nroom: x\nname: X\ncolour: blue\ndescription:\n  Hi.');
  assert.equal(e[0].line, 4);
  assert.match(e[0].msg, /Unknown field/);

  e = errorsFor('area: a\nroom: x\nname: X\nlight: blinding\ndescription:\n  Hi.');
  assert.equal(e[0].line, 4);
  assert.match(e[0].msg, /Light must be/);

  e = errorsFor('area: a\nroom: x\nname: X\nexits: sideways=x\ndescription:\n  Hi.');
  assert.equal(e[0].line, 4);
  assert.match(e[0].msg, /isn't a direction/);

  e = errorsFor('room: x\nname: X\ndescription:\n  Hi.');
  assert.ok(e.some((x) => /needs an "area/.test(x.msg)), 'missing area line');

  e = buildWorld({ 'town.txt': SAMPLE, 'other.txt': OTHER }, 'town/nowhere').errors;
  assert.match(e[0].msg, /starting room/);
});

test('the real area files pass every check', () => {
  const { rooms, errors } = loadWorld(config.AREAS_DIR, config.START_ROOM);
  assert.deepEqual(errors, []);
  assert.ok(rooms[config.START_ROOM], 'the starting room exists');
  // Every exit in the real files leads back the way it came, except the
  // way out through the fog, which is one way by design (step 7).
  const oneWay = new Set(['grey/fog east']);
  const back = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest', in: 'out', out: 'in' };
  for (const room of Object.values(rooms)) {
    for (const [dir, to] of Object.entries(room.exits)) {
      if (oneWay.has(`${room.id} ${dir}`)) continue;
      assert.equal(rooms[to].exits[back[dir]], room.id, `${room.id} ${dir} leads back`);
    }
  }
});

// Helpers for the reload tests: a server on a temporary areas folder and
// a fake player connection.
function serverWith(areaText) {
  const areasDir = tempDir();
  fs.writeFileSync(path.join(areasDir, 'town.txt'), areaText);
  fs.writeFileSync(path.join(areasDir, 'other.txt'), OTHER);
  const logs = [];
  const made = createServer({ dataDir: tempDir(), areasDir, startRoom: 'town/square', log: (m) => logs.push(m) });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {});
  return { ...made, areasDir, logs, player, seen, last: () => seen[seen.length - 1] };
}

test('live reload: an edit shows up straight away', () => {
  const s = serverWith(SAMPLE);
  fs.writeFileSync(path.join(s.areasDir, 'town.txt'), SAMPLE.replace('name: The Square', 'name: The Market Square'));
  assert.equal(s.reloadAreas().ok, true);
  s.game.command(s.player, 'look');
  assert.match(s.last(), /^The Market Square/);
});

test('live reload: a broken edit keeps the last good version', () => {
  const s = serverWith(SAMPLE);
  fs.writeFileSync(path.join(s.areasDir, 'town.txt'), SAMPLE.replace('exits: south=square', 'exits: south=nowhere'));
  const result = s.reloadAreas();
  assert.equal(result.ok, false);
  assert.match(s.logs[s.logs.length - 1], /NOT reloaded.*\n.*town\.txt, line 16: .*nowhere/);
  s.game.command(s.player, 'north');
  s.game.command(s.player, 'south');
  assert.equal(s.player.character.room, 'town/square', 'the old exits still work');
});

test('live reload: someone in a removed room is moved to the start', () => {
  const s = serverWith(SAMPLE);
  s.game.command(s.player, 'north');
  assert.equal(s.player.character.room, 'town/lane');
  const withoutLane = SAMPLE.split('\n').slice(0, 13).join('\n').replace('exits: north=lane, east=other/hut', 'exits: east=other/hut');
  fs.writeFileSync(path.join(s.areasDir, 'town.txt'), withoutLane);
  assert.equal(s.reloadAreas().ok, true);
  assert.equal(s.player.character.room, 'town/square');
  assert.ok(s.seen.some((t) => /world shifts/.test(t)), 'they are told what happened');
});

test('live reload: the folder watcher reloads by itself after a save', async () => {
  const s = serverWith(SAMPLE);
  s.watchAreas();
  try {
    fs.writeFileSync(path.join(s.areasDir, 'town.txt'), SAMPLE.replace('name: The Lane', 'name: The Watched Lane'));
    const deadline = Date.now() + 5000;
    while (s.game.rooms['town/lane'].name !== 'The Watched Lane' && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.equal(s.game.rooms['town/lane'].name, 'The Watched Lane');
  } finally {
    s.stopWatching();
  }
});

test('the server refuses to start when the area files are broken', () => {
  const areasDir = tempDir();
  fs.writeFileSync(path.join(areasDir, 'town.txt'), SAMPLE.replace('exits: south=square', 'exits: south=nowhere'));
  fs.writeFileSync(path.join(areasDir, 'other.txt'), OTHER);
  assert.throws(
    () => createServer({ dataDir: tempDir(), areasDir, startRoom: 'town/square' }),
    /can't start[\s\S]*town\.txt, line 16/,
  );
});

test('parseArea on its own reports nothing for a clean file', () => {
  assert.deepEqual(parseArea(SAMPLE, 'town.txt').errors, []);
});
