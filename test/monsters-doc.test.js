// The master monster reference (design/monsters.md) is generated from the
// area files by "npm run monsters". These tests fail when it's out of
// date, and check what it says against the game's own rules.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { buildMonsterDoc, upToDate } = require('../scripts/monsters');
const { readAreaFiles } = require('../server/areas');

const files = () => readAreaFiles(path.join(__dirname, '..', 'areas'));

test('design/monsters.md is up to date (if not: npm run monsters)', () => {
  assert.equal(upToDate(files()), true, 'design/monsters.md is out of date. Run: npm run monsters');
});

test('every monster is listed once, with the numbers the game uses', () => {
  const doc = buildMonsterDoc(files());
  for (const id of ['west-road/cinder-wight', 'proving-ground/beastman', 'grey/gorm', 'west-road/footpad']) {
    assert.equal(doc.split(`| \`${id}\` |`).length - 1, 1, `${id} once in the tables`);
  }
  // A level 9 ordinary: 16 + 4 x 9 = 52 hits; damage 5-10; attack 17 / defence 16;
  // 9 to 27 copper bits; 90 experience; used by The Cold Altar.
  assert.match(doc, /\| a cinder-wight \| `west-road\/cinder-wight` \| 9 \| ordinary \| 52 \| 5-10 \| 17 \/ 16 \| waits to be attacked, a spirit \(nothing to hurt\) \| Under the Serpent Stones \| none \| 9 copper bits to 2 silver moons, 7 copper bits \| 90 \| The Cold Altar \|/);
  assert.match(doc, /\| a footpad \|[^\n]*\| The Wallside Shanties x3 \| a dagger 10% \|[^\n]*\| The Shanty Watch \|/);
  assert.match(doc, /\| a grey wolf \|[^\n]*fast, chases you when you flee, may run from gunfire, animal \(no coins\)[^\n]*\| none \| 60 \| The Western Round \|/);
  assert.match(doc, /\| Gorm \|[^\n]*gives up instead of dying[^\n]*\| none \|/, 'yielding monsters carry no coins');
});

test('changing an area file makes the document out of date', () => {
  const f = files();
  f['west-road.txt'] = f['west-road.txt'].replace('name: a footpad\nlevel: 4', 'name: a footpad\nlevel: 5').replace('name: a footpad\r\nlevel: 4', 'name: a footpad\r\nlevel: 5');
  assert.equal(upToDate(f), false);
});
