// Step 9, the tribe lands, half A: barter, as approved by the user on 26
// November 2026 (notes, "The tribe lands"; design/archive/tribe-lands-draft.md,
// section 4). Barter shops take trade goods instead of coins; any trade
// good counts as one; a weapon or chest piece costs 5, head and legs 3,
// other armour 2, a potion 1. Uses the practice barter post in the GM
// proving ground.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { goodsPrice } = require('../server/shops');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function world({ level = 20, at = 'proving-ground/barter-post' } = {}) {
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
  const give = (id, n = 1) => { for (let i = 0; i < n; i++) ch.inventory.push({ t: `proving-ground/${id}` }); };
  const count = (id) => ch.inventory.filter((i) => i.t === id).length;
  return { ...made, player, ch, say, give, count };
}

test('area files: "barter: goods" and "trade: yes" are read and checked', () => {
  const area = (room, items = '') => buildWorld({ 'x.txt': `area: x\nroom: r\nname: R\n${room}description:\n  R.\n\n${items}` }, null);
  const ok = area('shop: a stall\nbarter: goods\nsells: hide\n',
    'item: hide\nname: a hide\nkind: thing\ntrade: yes\nvalue: 8 bits\ndescription:\n  A hide.\n');
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.rooms['x/r'].shop.barter, true);
  assert.equal(ok.items['x/hide'].trade, true);
  assert.match(area('shop: a stall\nbarter: coins\n').errors[0].msg, /Barter must be "goods"/);
  assert.match(area('barter: goods\n').errors[0].msg, /shop lines but no "shop:" name/);
  assert.match(area('', 'item: hide\nname: a hide\nkind: thing\ntrade: maybe\ndescription:\n  A hide.\n').errors[0].msg, /Trade must be "yes" or "no"/);
});

test('prices in goods: weapon and chest 5, head and legs 3, other armour 2, a potion 1', () => {
  const { game } = world();
  const t = (id) => game.inventory.templates[id];
  assert.equal(goodsPrice(t('gear/t20-spear')), 5);
  assert.equal(goodsPrice(t('gear/t20-light-chest')), 5);
  assert.equal(goodsPrice(t('gear/t20-light-head')), 3);
  assert.equal(goodsPrice(t('gear/t20-light-legs')), 3);
  assert.equal(goodsPrice(t('gear/t20-light-hands')), 2);
  assert.equal(goodsPrice(t('common/healing-draught')), 1);
});

test('list shows prices in goods and the goods you carry; items above your level stay hidden', () => {
  const w = world({ level: 20 });
  w.give('test-hide', 2);
  const out = w.say('list');
  assert.match(out, /spear: 5 goods/);
  assert.match(out, /healing draught: 1 good\b/);
  assert.match(out, /\(1 left today\)/);
  assert.match(out, /You carry 2 trade goods\./);
  assert.doesNotMatch(out, /You have .*(tower|moon|bit)/);
  const low = world({ level: 15 });
  const lowOut = low.say('list all');
  assert.doesNotMatch(lowOut, /spear/);
  assert.match(lowOut, /healing draught: 1 good/);
});

test('buy takes trade goods, not coins, and leaves other things alone', () => {
  const w = world();
  w.ch.coins = 500;
  w.give('test-hide', 4);
  w.give('test-tusk', 2);
  const before = w.ch.inventory.length;
  assert.match(w.say('buy spear'), /You trade a practice hide, a practice hide, a practice hide, a practice hide and a practice tusk for a guild-marked spear\. You carry 1 good now\./);
  assert.equal(w.count('gear/t20-spear'), 1);
  assert.equal(w.count('proving-ground/test-hide') + w.count('proving-ground/test-tusk'), 1);
  assert.equal(w.ch.inventory.length, before - 5 + 1);
  assert.equal(w.ch.coins, 500);
  assert.match(w.say('buy healing draught'), /You carry 0 goods now/);
});

test('not enough goods: nothing changes', () => {
  const w = world();
  w.ch.coins = 100000;
  w.give('test-hide', 2);
  assert.match(w.say('buy jerkin'), /That costs 5 goods, and you carry 2 goods\./);
  assert.equal(w.count('proving-ground/test-hide'), 2);
  assert.equal(w.ch.coins, 100000);
});

test('limited stock runs out at a barter shop too', () => {
  const w = world();
  w.give('test-hide', 6);
  assert.match(w.say('buy cap'), /You trade/);
  assert.match(w.say('buy cap'), /sold out until tomorrow/);
  assert.equal(w.count('proving-ground/test-hide'), 3);
});

test('a barter shop won\'t buy or value things for coins', () => {
  const w = world();
  w.give('test-hide');
  assert.match(w.say('sell hide'), /doesn't deal in coins/);
  assert.match(w.say('value hide'), /doesn't deal in coins/);
  assert.equal(w.count('proving-ground/test-hide'), 1);
});

test('trade goods sell for little in a city shop, and examine says what they are', () => {
  const w = world({ at: 'west-square/ivas-goods' });
  w.ch.coins = 0;
  w.give('test-hide');
  assert.match(w.say('examine hide'), /A trade good: the tribes take it in barter\./);
  assert.match(w.say('sell hide'), /You sell a practice hide for 3 copper bits/);
});
