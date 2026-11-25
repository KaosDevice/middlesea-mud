// Before build step 8: the user's map fix (25 November 2026). East Square
// and the East Gate are now West Square and the West Gate, with the gate
// on the square's west side and the menhir beyond it; Harbour Road and its
// streets are on the east side. Save files from before the change load
// into the renamed rooms.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const config = require('../server/config');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function walker(dataDir = tempDir()) {
  const made = createServer({ dataDir, log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = 'west-square/west-square';
  ch.zone = { started: true, done: true };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, acc, ch: player.character, say, dataDir };
}

test('the new layout: the West Gate and the menhir lie west; Harbour Road east', () => {
  const w = walker();
  assert.match(w.say('look'), /West Square[\s\S]*just inside the low west wall/);
  assert.match(w.say('west'), /The West Gate[\s\S]*The only gate in the west wall/);
  assert.match(w.say('west'), /The Menhir Outside the Gate[\s\S]*beyond the West Gate/);
  w.say('east');
  w.say('east');
  assert.equal(w.ch.room, 'west-square/west-square');
  assert.match(w.say('east'), /Harbour Road[\s\S]*sloping east and down towards the harbour/);
  assert.match(w.say('east'), /Net-Menders' Street/);
  assert.match(w.say('south'), /Milena Kos's Apothecary/);
  for (const [cmd, room] of [['north', 'net-menders-street'], ['west', 'harbour-road'], ['north', 'broznez-smithy'], ['south', 'harbour-road'], ['south', 'pell-tailor'], ['north', 'harbour-road'], ['west', 'west-square'], ['north', 'trainers-row'], ['south', 'west-square'], ['south', 'pig-and-shield'], ['north', 'west-square'], ['up', 'temple'], ['down', 'west-square']]) {
    w.say(cmd);
    assert.equal(w.ch.room, `west-square/${room}`, `${cmd} leads to ${room}`);
  }
  assert.equal(config.ARRIVAL_ROOM, 'west-square/west-square');
  assert.equal(config.FIRST_MENHIR, 'west-square/menhir');
  assert.equal(w.game.rooms['grey/fog'].exits.east, 'west-square/west-square', 'the fog still leads to the square');
});

test('old save files: characters, corpses and shop stock in renamed rooms move over', () => {
  const dir = tempDir();
  const first = walker(dir);
  first.ch.room = 'east-square/east-gate';
  first.ch.corpses = [{ name: 'the corpse of Ana', room: 'east-square/east-square', coins: 3, items: [], diedAt: new Date().toISOString() }];
  first.accounts.save(first.acc);
  fs.writeFileSync(path.join(dir, 'shops.json'), JSON.stringify({ 'east-square/icebreak-powder': { day: '2026-11-25', left: { 'common/shot': 7 } } }));
  // Write the old names straight into the save file, as an old server would have.
  const file = path.join(dir, 'accounts', 'tester.json');
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  saved.characters[0].room = 'east-square/east-gate';
  saved.characters[0].corpses[0].room = 'east-square/east-square';
  fs.writeFileSync(file, JSON.stringify(saved));

  const again = createServer({ dataDir: dir, log: () => {} });
  const acc = again.accounts.load('tester');
  assert.equal(acc.characters[0].room, 'west-square/west-gate');
  assert.equal(acc.characters[0].corpses[0].room, 'west-square/west-square');
  assert.deepEqual(Object.keys(again.game.shops.state), ['west-square/icebreak-powder']);
  assert.equal(config.currentRoom('east-square/pig-and-shield'), 'west-square/pig-and-shield');
  assert.equal(config.currentRoom('grey/hall'), 'grey/hall');
});
