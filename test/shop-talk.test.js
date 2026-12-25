// Talking to shopkeepers (approved by the user on 26 November 2026,
// design/archive/shopkeeper-talk-draft.md): "talk <name>" (or "talk" in a shop)
// gives a greeting and a numbered menu, "ask <number>" picks from it, the
// last choice is Trade (the shop's list), and "trade" works at any shop.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const TALK = require('../server/shop-talk');
const { validateTalk } = require('../server/shops');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function world({ at = 'west-square/ivas-goods', level = 25 } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch, say };
}

test('the seven approved shopkeepers, each in a real shop, with their menus', () => {
  const w = world();
  assert.deepEqual(Object.values(TALK).map((k) => k.name),
    ['Ivas', 'Ondra Broznez', 'Zora Pell', 'Taras Icebreak', 'Milena Kos', 'Vesna', 'the quartermaster', 'Brannoc Many-Knots']);
  assert.deepEqual(validateTalk(w.game.rooms), []);
  for (const room of Object.keys(w.game.rooms)) {
    if (w.game.rooms[room].shop && room.split('/')[0] !== 'proving-ground') assert.ok(TALK[room], `${room} has a shopkeeper who talks`);
  }
  assert.deepEqual(TALK['grey/stores'].topics.map((t) => t.label), ['Ask about the stores']);
  assert.deepEqual(TALK['tribe-lands/crossing-camp'].topics.map((t) => t.label), ['Ask about the camps', 'Ask about the north', 'Ask how trading works']);
  // The checker catches an entry that isn't a shop.
  assert.match(validateTalk(w.game.rooms, { 'west-square/west-square': TALK['west-square/ivas-goods'] })[0], /isn't a shop/);
});

test('every shopkeeper answers "talk <name>" and "talk", with a numbered menu ending in Trade', () => {
  for (const [room, k] of Object.entries(TALK)) {
    const w = world({ at: room });
    for (const cmd of ['talk', `talk ${k.keywords[0]}`, 'talk shopkeeper']) {
      const out = w.say(cmd);
      assert.ok(out.startsWith(k.greet), `${cmd} in ${room}`);
      k.topics.forEach((t, i) => assert.ok(out.includes(`  ${i + 1}. ${t.label}`), `${room}: ${t.label}`));
      assert.ok(out.includes(`  ${k.topics.length + 1}. Trade\n(Type "ask <number>", or "trade".)`), room);
    }
    k.topics.forEach((t, i) => assert.equal(w.say(`ask ${i + 1}`), t.text, `${room} ask ${i + 1}`));
    assert.equal(w.say(`ask ${k.topics.length + 1}`), w.say('list'), `${room}: Trade is the list`);
  }
});

test('"ask" needs a talk first, a number in range, and the same shop', () => {
  const w = world();
  assert.match(w.say('ask 1'), /Talk to someone first \("talk <name>"\), then "ask <number>"\./);
  w.say('talk ivas');
  assert.match(w.say('ask 9'), /Ask which\? Type "ask 1" to "ask 4"\./);
  assert.match(w.say('ask ships'), /Ask which\?/);
  assert.match(w.say('ask 1'), /grain ships from the Empire/);
  assert.match(w.say('ask 2'), /the bay will close early/, 'the menu stays open');
  w.say('east');
  w.say('west');
  assert.match(w.say('ask 1'), /Talk to someone first/, 'leaving the shop closes the menu');
  assert.match(w.say('talk zora'), /There's no one here called "zora"/);
});

test('"trade" is "list" at any shop; talking changes nothing', () => {
  const w = world();
  w.ch.coins = 1234;
  assert.equal(w.say('trade'), w.say('list'));
  assert.equal(w.say('trade all'), w.say('list all'));
  const before = JSON.stringify([w.ch.coins, w.ch.inventory, w.game.shops.state]);
  w.say('talk');
  for (let i = 1; i <= 4; i++) w.say(`ask ${i}`);
  assert.equal(JSON.stringify([w.ch.coins, w.ch.inventory, w.game.shops.state]), before);
  const b = world({ at: 'tribe-lands/crossing-camp' });
  assert.match(b.say('trade'), /Brannoc Many-Knots sells:[\s\S]*goods/);
  assert.match(world({ at: 'west-square/west-square' }).say('trade'), /There's no shop here\./);
});

test('look says who to talk to; help mentions talking and "trade"', () => {
  const w = world();
  assert.match(w.say('look'), /This is Ivas' Goods\. Type "list" \(or "trade"\) to see what's for sale, or "talk" to talk to Ivas\./);
  assert.match(w.say('help commands'), /talk \(in a shop\): talk to the shopkeeper\. ask <number>: ask what they offered\./);
  assert.match(w.say('help money'), /Shopkeepers will talk, too\./);
  assert.match(w.say('help barter'), /Brannoc will talk, too \("talk brannoc"\)/);
});

test('the deep ice only comes up on the tundra, with Brannoc', () => {
  for (const [room, k] of Object.entries(TALK)) {
    const all = [k.greet, ...k.topics.map((t) => t.text)].join(' ');
    if (room.startsWith('tribe-lands/')) assert.match(all, /ice/);
    else assert.doesNotMatch(all, /deep ice|sings|singing|the north/i, room);
  }
});
