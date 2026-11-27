// Dropped items vanish after 20 minutes (the user, 27 November 2026:
// "dropped items should vanish after 20 minutes"; only items a player
// drops, and the room sees "The <item> is gone.").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { DROPPED_ITEM_SECONDS } = require('../server/inventory');
const TOPICS = require('../server/help-topics');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const ROOM = 'proving-ground/yard';

function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  const join = (name) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    acc.characters.find((c) => c.name === name).room = ROOM;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    return { player, ch: player.character, seen, text: () => seen.join('\n') };
  };
  const onFloor = () => (made.game.inventory.floor.get(ROOM) || []).map((i) => i.t);
  return { ...made, join, onFloor };
}

test('the wait is 20 minutes', () => {
  assert.equal(DROPPED_ITEM_SECONDS, 20 * 60);
});

test('a dropped item lies there 20 minutes, then is gone, and the room is told', () => {
  const w = world();
  const ana = w.join('Ana');
  const bor = w.join('Bor');
  ana.ch.inventory.push({ t: 'common/sword' });
  w.game.command(ana.player, 'drop sword');
  w.game.tick(DROPPED_ITEM_SECONDS - 1);
  assert.ok(w.onFloor().includes('common/sword'), 'still there just before 20 minutes');
  bor.seen.length = 0;
  w.game.tick(1);
  assert.ok(!w.onFloor().includes('common/sword'), 'gone at 20 minutes');
  assert.match(bor.text(), /The short sword is gone\./);
  w.game.command(ana.player, 'look');
  assert.doesNotMatch(ana.text().split('\n').slice(-6).join('\n'), /short sword lies/);
});

test('picking it up and dropping it again starts the 20 minutes over', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.ch.inventory.push({ t: 'common/sword' });
  w.game.command(ana.player, 'drop sword');
  w.game.tick(1000);
  w.game.command(ana.player, 'get sword');
  w.game.command(ana.player, 'drop sword');
  w.game.tick(DROPPED_ITEM_SECONDS - 1);
  assert.ok(w.onFloor().includes('common/sword'));
  w.game.tick(1);
  assert.ok(!w.onFloor().includes('common/sword'));
});

test('items placed by the area files stay until someone takes them', () => {
  const w = world();
  w.join('Ana');
  w.game.inventory.putOnFloor(ROOM, { t: 'common/dagger' }); // as a room's "floor:" line does
  w.game.tick(DROPPED_ITEM_SECONDS * 3);
  assert.ok(w.onFloor().includes('common/dagger'));
});

test('help says so', () => {
  const all = JSON.stringify(TOPICS);
  assert.match(all, /Something you drop is gone after 20 minutes if nobody picks it up\./);
});
