// Diagonal exits (design/archive/diagonal-exits-draft.md; the user's "Approve,
// build it", 29 November 2026): northeast, northwest, southeast and
// southwest (ne, nw, se, sw), on the map and in the room editor. "nor"
// still means north ("Still north"). Every test works on a copy of the
// area files with a small test area added, never the real ones.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { layoutArea } = require('../server/map');
const { shortCommand } = require('../server/game');

const REAL_AREAS = path.join(__dirname, '..', 'areas');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A hub with a way each diagonal, and north: hub -> ne/nw/se/sw rooms.
const TEST_AREA = `area: diag
name: The Diagonal Test

room: hub
name: The Hub
light: sunlit
exits: north=top, northeast=ne-room, northwest=nw-room, southeast=se-room, southwest=sw-room
description:
  A hub.

room: top
name: The Top
light: sunlit
exits: south=hub
description:
  The top.

room: ne-room
name: The Northeast Room
light: sunlit
exits: southwest=hub
description:
  Northeast.

room: nw-room
name: The Northwest Room
light: sunlit
exits: southeast=hub
description:
  Northwest.

room: se-room
name: The Southeast Room
light: sunlit
exits: northwest=hub
description:
  Southeast.

room: sw-room
name: The Southwest Room
light: sunlit
exits: northeast=hub
description:
  Southwest.
`;

function world() {
  const areasDir = tempDir();
  for (const f of fs.readdirSync(REAL_AREAS)) fs.copyFileSync(path.join(REAL_AREAS, f), path.join(areasDir, f));
  fs.writeFileSync(path.join(areasDir, 'diag.txt'), TEST_AREA);
  const made = createServer({ dataDir: tempDir(), areasDir, log: () => {} });
  const join = (name) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: 'diag/hub', zone: { started: true, done: true }, level: 6 });
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch: player.character, say, seen };
  };
  return { ...made, areasDir, join };
}

test('walking the diagonals, by word and short form; exits in compass order', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(ana.say('look'), /Exits: north, northeast, southeast, southwest, northwest\./);
  for (const [go, room, back] of [['ne', 'ne-room', 'sw'], ['northwest', 'nw-room', 'southeast'], ['se', 'se-room', 'nw'], ['southwest', 'sw-room', 'ne']]) {
    ana.say(go);
    assert.equal(ana.ch.room, `diag/${room}`, go);
    ana.say(back);
    assert.equal(ana.ch.room, 'diag/hub', back);
  }
  const status = w.game.statusData(ana.player);
  assert.deepEqual(status.exits, ['north', 'northeast', 'southeast', 'southwest', 'northwest']);
});

test('arrivals say where from; "nor" is still north; sneak knows the diagonals', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  bram.ch.room = 'diag/ne-room';
  bram.seen.length = 0;
  ana.say('ne');
  assert.match(bram.seen.join('\n'), /Ana arrives from the southwest\./);
  ana.say('sw');
  assert.deepEqual(shortCommand('nor'), ['north']);
  assert.deepEqual(shortCommand('sout'), ['south']);
  ana.say('nor');
  assert.equal(ana.ch.room, 'diag/top');
  assert.match(ana.say('sneak sideways'), /northeast, east, southeast, south, southwest, west, northwest/);
});

test('the area checker accepts diagonals and names them when a direction is wrong', () => {
  const ok = buildWorld({ 'diag.txt': TEST_AREA }, null);
  assert.equal(ok.errors.length, 0, JSON.stringify(ok.errors));
  assert.equal(ok.rooms['diag/hub'].exits.southwest, 'diag/sw-room');
  const bad = buildWorld({ 'x.txt': 'area: x\nroom: r\nname: R\nexits: nnw=r\ndescription:\n  R.' }, null);
  assert.match(bad.errors[0].msg, /"nnw" isn't a direction\. Use: north, northeast, east, southeast, south, southwest, west, northwest, up, down, in, out\./);
});

test('the map: diagonals sit one step across and one up or down, and a clash widens both ways', () => {
  const { rooms } = buildWorld({ 'diag.txt': TEST_AREA }, null);
  const pos = layoutArea(rooms, Object.keys(rooms));
  assert.deepEqual(pos['diag/hub'], [0, 0, 0]);
  assert.deepEqual(pos['diag/ne-room'], [1, -1, 0]);
  assert.deepEqual(pos['diag/nw-room'], [-1, -1, 0]);
  assert.deepEqual(pos['diag/se-room'], [1, 1, 0]);
  assert.deepEqual(pos['diag/sw-room'], [-1, 1, 0]);
  // A clash: east of "a" is "b", and "a" also goes northeast to "c", whose
  // spot is taken by "d" (north of "b").
  const clash = `area: k
room: a
name: A
exits: east=b, northeast=c
description:
  A.
room: b
name: B
exits: west=a, north=d
description:
  B.
room: c
name: C
exits: southwest=a
description:
  C.
room: d
name: D
exits: south=b
description:
  D.
`;
  const k = buildWorld({ 'k.txt': clash }, null).rooms;
  const p = layoutArea(k, Object.keys(k));
  const spots = Object.values(p).map((x) => x.join(','));
  assert.equal(new Set(spots).size, spots.length, 'no two rooms on one spot');
});

test('the map box and the "map" command draw a diagonal', () => {
  const w = world();
  const ana = w.join('Ana');
  for (const go of ['ne', 'sw', 'se', 'nw', 'sw', 'ne', 'nw', 'se']) ana.say(go);
  const box = w.game.map.box(ana.player);
  const hub = box.cells.find((c) => c.id === 'diag/hub');
  assert.deepEqual(hub.links.find((l) => l.dir === 'southeast'), { dir: 'southeast', x: 1, y: 1 });
  const text = ana.say('map');
  assert.match(text, /\\/, 'a "\\" for the way southeast');
  assert.match(text, /\//, 'a "/" for the way southwest');
});

test('the room editor: diagonal exits, with the way back', () => {
  const w = world();
  const r = w.editor.room('diag/hub');
  assert.deepEqual(Object.keys(r.exits), ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'up', 'down', 'in', 'out']);
  const made = w.editor.newRoom('Warden', { area: 'diag', name: 'The East Room', from: 'diag/top', dir: 'southeast', bothWays: true });
  const text = fs.readFileSync(path.join(w.areasDir, 'diag.txt'), 'utf8');
  assert.match(text, new RegExp(`room: top[\\s\\S]*exits: south=hub, southeast=${made.id.split('/')[1]}`));
  assert.match(text, /exits: northwest=top/);
});
