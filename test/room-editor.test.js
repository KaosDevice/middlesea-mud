// Rooms and areas: editing rooms from the GM screen (design/rooms-areas-
// draft.md, approved 28 November 2026). Every test works on a copy of the
// area files, never the real ones.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { wrap, slug } = require('../server/room-editor');

const REAL_AREAS = path.join(__dirname, '..', 'areas');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A world on a copy of the area files. crlf: true gives the copy Windows
// line endings (as a fresh git clone on Windows has); the tests read files
// with \n either way, and the editor keeps whichever the file had.
const lf = (t) => t.replace(/\r\n/g, '\n');
function world({ crlf = false } = {}) {
  const areasDir = tempDir();
  for (const f of fs.readdirSync(REAL_AREAS)) {
    const text = lf(fs.readFileSync(path.join(REAL_AREAS, f), 'utf8'));
    fs.writeFileSync(path.join(areasDir, f), crlf ? text.replace(/\n/g, '\r\n') : text);
  }
  const dataDir = tempDir();
  let now = Date.parse('2026-11-28T12:00:00Z');
  const made = createServer({ dataDir, areasDir, log: () => {}, clock: () => { now += 1000; return new Date(now); } });
  const raw = (area) => fs.readFileSync(path.join(areasDir, `${area}.txt`), 'utf8');
  const read = (area) => lf(raw(area));
  const backups = (area) => {
    const dir = path.join(dataDir, 'area-backups', area);
    return fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  };
  const join = (name, room) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level: 6 });
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    seen.length = 0;
    return { player, seen };
  };
  return { ...made, areasDir, dataDir, raw, read, backups, join, ed: made.editor, rooms: () => made.game.rooms };
}

// The lines of a file that differ from another version.
function changedLines(a, b) {
  const x = a.split(/\r?\n/);
  const y = b.split(/\r?\n/);
  return { removed: x.filter((l) => !y.includes(l)), added: y.filter((l) => !x.includes(l)) };
}

test('wrapping and room ids', () => {
  const lines = wrap('word '.repeat(40));
  assert.ok(lines.every((l) => l.startsWith('  ') && l.length <= 70));
  assert.deepEqual(wrap('One.\n\nTwo.'), ['  One.', '', '  Two.']);
  assert.equal(slug('The Chalk Pit'), 'chalk-pit');
  assert.equal(slug("Karl's Cellar!"), 'karls-cellar');
});

test('edit name, description and settings: only those lines change, comments stay, the game reloads', () => {
  const w = world();
  const tavik = w.join('Tavik', 'west-square/west-square');
  const before = w.read('west-square');
  const text = w.ed.save('Warden', 'west-square/west-square', {
    name: 'West Square',
    description: 'A wide cobbled square, swept clean this morning. Carts of firewood rattle through.',
    light: 'normal', terrain: 'city', rest: '', menhir: false, sign: w.rooms()['west-square/west-square'].sign, search: '',
  });
  assert.equal(text, 'Saved West Square. The game has reloaded the areas.');
  const after = w.read('west-square');
  const diff = changedLines(before, after);
  assert.deepEqual(diff.added, ['  A wide cobbled square, swept clean this morning. Carts of firewood', '  rattle through.']);
  assert.ok(diff.removed.every((l) => l.startsWith('  ')), 'only description lines went (light: sunlit still used elsewhere)');
  const block = after.split('room: west-square\n')[1].split('\nroom:')[0];
  assert.match(block, /^name: West Square\nlight: normal\nterrain: city\n/);
  // Every other line of the file is the same, in the same order.
  const strip = (t) => t.split('room: west-square\n')[1].split('\nroom: west-gate')[1];
  assert.equal(strip(after), strip(before));
  assert.equal(after.split('room: west-square\n')[0], before.split('room: west-square\n')[0]);
  assert.match(after, /# The trainers sign: the user's wish, 27 November 2026\. Claude's wording\./, 'comments kept');
  assert.equal(w.rooms()['west-square/west-square'].description, 'A wide cobbled square, swept clean this morning. Carts of firewood rattle through.');
  assert.equal(w.rooms()['west-square/west-square'].light, 'normal');
  assert.deepEqual(tavik.seen, ['The world shifts subtly around you.']);
  assert.equal(w.backups('west-square').length, 1);
  assert.equal(lf(fs.readFileSync(path.join(w.dataDir, 'area-backups', 'west-square', w.backups('west-square')[0]), 'utf8')), before);
  assert.match(w.game.gmScreen.snapshot().log[0].text, /^Edited West Square: description, light\.$/);
});

test('new settings go in before the description; clearing one takes its line away', () => {
  const w = world();
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', menhir: true, search: '12', sign: 'Ale, 2 bits.' });
  let r = w.rooms()['west-square/pig-and-shield'];
  assert.equal(r.menhir, true);
  assert.equal(r.search, 12);
  assert.equal(r.sign, 'Ale, 2 bits.');
  const block = w.read('west-square').split('room: pig-and-shield')[1].split('description:')[0];
  assert.match(block, /menhir: yes\nsign: Ale, 2 bits\.\nsearch: 12\n$/);
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', menhir: false, search: '', sign: '' });
  r = w.rooms()['west-square/pig-and-shield'];
  assert.equal(r.menhir, false);
  assert.equal(r.search, null);
  assert.equal(r.sign, null);
  assert.doesNotMatch(w.read('west-square').split('room: pig-and-shield')[1].split('room:')[0], /menhir:|search:|sign:/);
});

test('exits both ways: added, then taken away, from both rooms', () => {
  const w = world();
  const ken = w.join('Kenna', 'west-square/kos-apothecary');
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', exits: { east: 'west-square/kos-apothecary' } });
  assert.equal(w.rooms()['west-square/pig-and-shield'].exits.east, 'west-square/kos-apothecary');
  assert.equal(w.rooms()['west-square/kos-apothecary'].exits.west, 'west-square/pig-and-shield');
  assert.match(w.read('west-square'), /exits: north=west-square, down=inn-cellar, east=kos-apothecary/);
  assert.deepEqual(ken.seen, ['The world shifts subtly around you.'], 'the room at the other end hears it too');
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', exits: { east: '' } });
  assert.equal(w.rooms()['west-square/pig-and-shield'].exits.east, undefined);
  assert.equal(w.rooms()['west-square/kos-apothecary'].exits.west, undefined);
});

test('a way back that would replace another exit is refused; unticked, one way saves', () => {
  const w = world();
  const before = w.read('west-square');
  // Ivas' Goods already goes east to Trainers' Row.
  assert.throws(
    () => w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', exits: { west: 'west-square/ivas-goods' } }),
    /Not saved\. Ivas' Goods already has an exit east \(to Trainers' Row\)\. Untick "both ways" to save just the one way\./,
  );
  assert.equal(w.read('west-square'), before, 'nothing written');
  assert.equal(w.backups('west-square').length, 0);
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', exits: { west: 'west-square/ivas-goods' }, bothWays: { west: false } });
  assert.equal(w.rooms()['west-square/pig-and-shield'].exits.west, 'west-square/ivas-goods');
  assert.equal(w.rooms()['west-square/ivas-goods'].exits.east, 'west-square/trainers-row', 'untouched');
});

test('an exit into another area is written area/room, both ways', () => {
  const w = world();
  // The Root Cellar's way down is free (the Pig and Shield's leads to the cellars).
  w.ed.save('Warden', 'west-square/root-cellar', { name: 'The Root Cellar', exits: { down: 'old-mines/sump' } });
  assert.match(w.read('west-square'), /exits: south=inn-cellar, down=old-mines\/sump/);
  assert.equal(w.rooms()['old-mines/sump'].exits.up, 'west-square/root-cellar');
  assert.match(w.read('old-mines'), /up=west-square\/root-cellar/);
  assert.equal(w.backups('old-mines').length, 1);
});

test('a change the area checker rejects is not written, and says why', () => {
  const w = world();
  const before = w.read('west-square');
  assert.throws(
    () => w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield', search: '101' }),
    /Not saved\. The area checker found problems:\nwest-square\.txt, line \d+: Search must be a level from 1 to 100/,
  );
  assert.equal(w.read('west-square'), before);
  assert.equal(w.backups('west-square').length, 0);
  assert.throws(() => w.ed.save('Warden', 'west-square/pig-and-shield', { name: '  ' }), /A room needs a name\./);
  assert.equal(w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig and Shield' }), 'Nothing to save: no changes.');
  // A field that isn't sent is left alone (the inn stays an inn).
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'The Pig' });
  assert.equal(w.rooms()['west-square/pig-and-shield'].rest, 'inn');
});

test('new rooms: joined both ways, an id from the name, placed after the last room', () => {
  const w = world();
  const r = w.ed.newRoom('Warden', { area: 'west-square', name: 'The Cellar Stair', from: 'west-square/root-cellar', dir: 'down', bothWays: true });
  assert.equal(r.id, 'west-square/cellar-stair');
  assert.equal(r.text, 'Made The Cellar Stair, down of The Root Cellar. The game has reloaded the areas.');
  const room = w.rooms()['west-square/cellar-stair'];
  assert.equal(room.name, 'The Cellar Stair');
  assert.equal(room.exits.up, 'west-square/root-cellar');
  assert.equal(room.light, w.rooms()['west-square/root-cellar'].light);
  assert.equal(room.description, 'A new room. Describe it here.');
  assert.equal(w.rooms()['west-square/root-cellar'].exits.down, 'west-square/cellar-stair');
  const text = w.read('west-square');
  const lastRoomAt = text.lastIndexOf('\nroom: ');
  assert.equal(text.slice(lastRoomAt + 1).split('\n')[0], 'room: cellar-stair', 'it is the last room in the file');
  assert.match(text, /# Added from the GM screen, 2026-11-28\.\nroom: cellar-stair\n/);
  // Same name again: a number on the id. A taken direction is refused.
  const again = w.ed.newRoom('Warden', { area: 'west-square', name: 'The Cellar Stair', from: 'west-square/cellar-stair', dir: 'down' });
  assert.equal(again.id, 'west-square/cellar-stair-2');
  assert.throws(() => w.ed.newRoom('Warden', { area: 'west-square', name: 'X Room', from: 'west-square/pig-and-shield', dir: 'north' }), /The Pig and Shield already has a way north\./);
  // Walk into it, and it's on the map.
  const p = w.join('Tavik', 'west-square/root-cellar');
  w.game.command(p.player, 'down');
  assert.match(p.seen.join('\n'), /The Cellar Stair\nA new room\. Describe it here\./);
  assert.ok(p.player.character.mapped.includes('west-square/cellar-stair'));
});

test('backups: the last 20 per area', () => {
  const w = world();
  for (let i = 0; i < 22; i++) w.ed.save('Warden', 'west-square/pig-and-shield', { name: `The Pig and Shield ${i}` });
  assert.equal(w.backups('west-square').length, 20);
  assert.equal(w.rooms()['west-square/pig-and-shield'].name, 'The Pig and Shield 21');
});

test('the room routes are for GM accounts only', async () => {
  const w = world();
  const gm = w.accounts.register('Warden', 'secret1');
  gm.gm = true;
  w.accounts.register('Plainacct', 'secret1');
  await new Promise((r) => w.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${w.server.address().port}`;
  const post = async (url, body) => {
    const res = await fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  try {
    const plainTok = (await post('/api/login', { name: 'Plainacct', password: 'secret1' })).body.token;
    const gmTok = (await post('/api/login', { name: 'Warden', password: 'secret1' })).body.token;
    for (const url of ['/api/gm/rooms', '/api/gm/room', '/api/gm/room-save', '/api/gm/room-new']) {
      assert.equal((await post(url, { token: plainTok, id: 'west-square/west-square' })).body.error, 'This page is for GMs.', url);
    }
    const lists = (await post('/api/gm/rooms', { token: gmTok })).body;
    assert.ok(lists.areas.find((a) => a.id === 'west-square').rooms.some((r) => r.id === 'west-square/west-square'));
    assert.deepEqual(lists.lights, ['sunlit', 'normal', 'dim', 'dark']);
    const room = (await post('/api/gm/room', { token: gmTok, id: 'west-square/east-wall' })).body;
    assert.equal(room.exits.down, 'west-square/east-wall-foot');
    assert.ok(room.fixed.some((f) => /guards' rope \(east\)/.test(f)), 'the rope shows as fixed');
    const saved = await post('/api/gm/room-save', { token: gmTok, id: 'west-square/east-wall', changes: { name: 'On the East Wall' } });
    assert.equal(saved.body.text, 'Nothing to save: no changes.');
  } finally {
    w.server.close();
  }
});

test('files with Windows line endings keep them, and still read and save', () => {
  const w = world({ crlf: true });
  w.ed.save('Warden', 'west-square/pig-and-shield', {
    name: 'The Pig and Shield', description: 'Karl\'s common room, warm and loud.', exits: { east: 'west-square/kos-apothecary' },
  });
  w.ed.newRoom('Warden', { area: 'west-square', name: 'The Cellar', from: 'west-square/root-cellar', dir: 'down' });
  const text = w.raw('west-square');
  assert.equal(text.split('\n').length, text.split('\r\n').length, 'every line still ends \\r\\n');
  assert.equal(w.rooms()['west-square/pig-and-shield'].description, 'Karl\'s common room, warm and loud.');
  assert.equal(w.rooms()['west-square/kos-apothecary'].exits.west, 'west-square/pig-and-shield');
  assert.equal(w.rooms()['west-square/cellar'].exits.up, 'west-square/root-cellar');
});

test('the real area files are untouched by these tests', () => {
  const w = world();
  w.ed.save('Warden', 'west-square/pig-and-shield', { name: 'Changed In A Copy' });
  assert.doesNotMatch(fs.readFileSync(path.join(REAL_AREAS, 'west-square.txt'), 'utf8'), /Changed In A Copy/);
});
