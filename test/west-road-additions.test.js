// Three new rooms on the western road (the user's request, 29 November
// 2026; design/archive/west-road-additions-draft.md, approved "Approve, build
// them"): the Ruined Signal Fire southwest of the Cliff Path, the Wolf Den
// north of Wolf Hollow and the Thieves' Hideout north of the Wallside
// Shanties, each with one monster "1 level higher" than its kin that
// attacks on sight.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function world(at) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: at, zone: { started: true, done: true }, level: 7 });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say };
}

const NEW = [
  // [from, way, room, its name, monster id, its name, level, based on]
  ['west-road/cliff-path', 'southwest', 'west-road/signal-fire', 'The Ruined Signal Fire', 'west-road/ravenous-burrower', 'A ravenous frost burrower', 6, 'west-road/burrower'],
  ['west-road/wolf-hollow', 'north', 'west-road/wolf-den', 'The Wolf Den', 'west-road/wolf-mother', 'The wolf mother', 7, 'west-road/grey-wolf'],
  ['west-road/shanties', 'north', 'west-road/thieves-hideout', 'The Thieves\' Hideout', 'west-road/ringleader', 'The footpad ringleader', 5, 'west-road/footpad'],
];

test('each new room: one way in, and its monster attacks on sight', () => {
  for (const [from, way, room, name, monster, mName] of NEW) {
    const w = world(from);
    const out = w.say(way);
    assert.equal(w.ch.room, room, way);
    assert.match(out, new RegExp(`^${name}\\n`));
    assert.match(out, new RegExp(`${mName} attacks you!`), mName);
    assert.equal(Object.keys(w.game.rooms[room].exits).length, 1, `${room} is a dead end`);
    assert.equal(w.game.combat.monstersIn(room).filter((m) => m.template === monster).length, 1);
  }
});

test('one level higher than their kin, and the loot the user picked', () => {
  const w = world('west-road/tundra-road');
  const T = w.game.combat.templates;
  for (const [, , , , monster, , level, kin] of NEW) {
    assert.equal(T[monster].level, level, monster);
    assert.equal(T[monster].level, T[kin].level + 1, `${monster}: 1 level above ${kin}`);
    assert.equal(T[monster].kind, 'ordinary');
    assert.ok(T[monster].flags.includes('aggressive'));
  }
  assert.deepEqual(T['west-road/ravenous-burrower'].loot.map((l) => [l.item, l.chance]), [['west-road/burrower-fangs', 100]]);
  assert.deepEqual(T['west-road/wolf-mother'].loot.map((l) => [l.item, l.chance]), [['common/wolf-pelt', 50]]);
  assert.deepEqual(T['west-road/ringleader'].loot.map((l) => [l.item, l.chance]), [['common/dagger', 25]]);
  for (const f of ['fast', 'hunter', 'gun-shy', 'animal']) assert.ok(T['west-road/wolf-mother'].flags.includes(f), f);
});

test('burrower fangs sell for 1 copper bit', () => {
  const w = world('west-square/ivas-goods');
  w.ch.inventory.push({ t: 'west-road/burrower-fangs' });
  const { shop } = w.game.shops.shopHere(w.player);
  assert.equal(w.game.shops.offer(shop, { t: 'west-road/burrower-fangs' }), 1);
  assert.match(w.say('value fangs'), /1 copper bit/);
});

test('the ravenous burrower leaves its fangs every time', () => {
  for (let i = 0; i < 20; i++) {
    const w = world('west-road/signal-fire');
    const [m] = w.game.combat.monstersIn('west-road/signal-fire');
    w.game.combat.monsterDies(m, w.player);
    assert.match(w.say('look'), /corpse of a ravenous frost burrower/);
    assert.match(w.say('get fangs from corpse'), /pair of burrower fangs/);
  }
});
