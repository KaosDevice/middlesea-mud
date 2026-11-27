// Build step 5 (half B) tests: shops, buying and selling, picky shops,
// limited stock that refills each calendar day, and shop lines in area
// files.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };

// A game on a fixed calendar day that the test can move forward.
function town(room, { dataDir = tempDir(), day = new Date(2026, 10, 24, 12) } = {}) {
  const clock = { now: day };
  const made = createServer({ dataDir, log: () => {}, clock: () => clock.now });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  const seen = [];
  // Color marks dropped, as in the other tests (NPC names and items are
  // colored since 27 November 2026).
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t.replace(/\{[a-z]+\}|\{\/\}/g, '')), () => {});
  made.game.command(player, 'prompt off');
  seen.length = 0;
  const say = (cmd) => { made.game.command(player, cmd); return seen[seen.length - 1]; };
  return { ...made, clock, player, ch: player.character, say, dataDir };
}

test('look and list show the shop, its prices and its stock', () => {
  const s = town('west-square/icebreak-powder');
  assert.match(s.say('look'), /This is Taras Icebreak's powder shop\. Type "list"/);
  const list = s.say('list');
  assert.match(list, /shot and powder: 5 copper bits a shot {2}\(30 left today\)/);
  assert.match(list, /an arquebus: 8 gold towers {2}\(1 left today\)/);
  assert.match(list, /You have 5 silver moons\./);
  const out = town('west-square/west-square');
  assert.match(out.say('list'), /There's no shop here/);
});

test('buying: full price, money and room checked, shot joins your stack', () => {
  const s = town('west-square/broznez-smithy');
  assert.match(s.say('buy sword'), /costs 8 silver moons, and you have 5 silver moons/);
  s.ch.coins = 200;
  assert.match(s.say('buy sword'), /You buy a short sword for 8 silver moons\. You have 1 gold tower, 2 silver moons left\./);
  assert.equal(s.ch.coins, 120);
  assert.ok(s.ch.inventory.some((i) => i.t === 'common/sword'));
  assert.match(s.say('buy wand'), /doesn't sell "wand"/);

  s.ch.room = 'west-square/icebreak-powder';
  s.ch.coins = 500;
  s.say('buy shot 12');
  s.say('buy shot 8');
  const stacks = s.ch.inventory.filter((i) => i.t === 'common/shot');
  assert.equal(stacks.length, 1, 'one stack');
  assert.equal(stacks[0].n, 20);
  assert.equal(s.ch.coins, 500 - 100);

  // No room: 14 slots. Fill them, then try to buy a gun.
  for (let i = 0; i < 10; i++) s.ch.inventory.push({ t: 'common/dagger' });
  s.ch.coins = 10000;
  assert.match(s.say('buy pistol'), /no room/);
});

test('selling: a quarter, 40% for what a shop likes, 10% for dislikes, refusals', () => {
  const s = town('west-square/broznez-smithy');
  s.ch.inventory.push({ t: 'common/sword' }, { t: 'common/wolf-pelt' });
  // The smithy likes weapons: 40% of 80 bits = 32.
  assert.match(s.say('value sword'), /would pay 3 silver moons, 2 copper bits/);
  assert.match(s.say('sell pelt'), /won't buy a wolf pelt/);
  s.say('remove club');
  assert.match(s.say('sell club'), /won't buy a knotted club \(shoddy\)/, 'Ondra refuses shoddy goods');
  const before = s.ch.coins;
  s.say('sell sword');
  assert.equal(s.ch.coins, before + 32);
  assert.ok(!s.ch.inventory.some((i) => i.t === 'common/sword'));

  // Ivas likes "things": 40% of a pelt's 8 bits = 3. A pack sells at a quarter.
  s.ch.room = 'west-square/ivas-goods';
  assert.match(s.say('value pelt'), /would pay 3 copper bits/);
  s.ch.inventory.push({ t: 'common/pack' });
  assert.match(s.say('value pack'), /would pay 1 silver moon/, '25% of 4 moons');
  // A shop that dislikes something pays 10%.
  const t = s.game.rooms['west-square/ivas-goods'].shop;
  t.dislikes.push('armour');
  s.ch.inventory.push({ t: 'common/leather-jerkin' });
  assert.match(s.say('value jerkin'), /would pay 4 copper bits/, '10% of 4 moons');
  // Shot and powder sells by the shot.
  s.ch.room = 'west-square/icebreak-powder';
  s.ch.inventory.push({ t: 'common/shot', n: 10 });
  assert.match(s.say('value shot'), /would pay 2 silver moons/, '40% of 10 x 5 bits');
});

test('limited stock: sells out, refills on a new calendar day', () => {
  const s = town('west-square/icebreak-powder');
  s.ch.coins = 100000;
  s.say('buy arquebus');
  assert.match(s.say('buy arquebus'), /sold out until tomorrow/);
  assert.match(s.say('list'), /an arquebus: 8 gold towers {2}\(sold out until tomorrow\)/);
  assert.match(s.say('buy shot 40'), /Only 30 left today/);
  s.clock.now = new Date(2026, 10, 24, 23, 59);
  assert.match(s.say('list'), /arquebus[^\n]*sold out/, 'still the same day');
  s.clock.now = new Date(2026, 10, 25, 0, 1);
  assert.match(s.say('list'), /an arquebus: 8 gold towers {2}\(1 left today\)/, 'a new day');
});

test('stock is saved: a restart on the same day keeps it sold out', () => {
  const dataDir = tempDir();
  const day = new Date(2026, 10, 24, 12);
  const first = town('west-square/icebreak-powder', { dataDir, day });
  first.ch.coins = 100000;
  first.say('buy pistol');
  // A fresh server reading the same save folder, the same day.
  const clock = { now: new Date(2026, 10, 24, 18) };
  const again = createServer({ dataDir, log: () => {}, clock: () => clock.now });
  const acc = again.accounts.login('Tester', 'secret1');
  const seen = [];
  const p = again.game.enter(acc, 'Ana', (t) => seen.push(t.replace(/\{[a-z]+\}|\{\/\}/g, '')), () => {});
  again.game.command(p, 'prompt off');
  again.game.command(p, 'list');
  assert.match(seen[seen.length - 1], /a pistol: 5 gold towers {2}\(sold out until tomorrow\)/);
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, 'shops.json'), 'utf8'));
  assert.equal(saved['west-square/icebreak-powder'].day, '2026-11-24');
});

test('shop mistakes in area files are caught with their line', () => {
  const room = (lines) => buildWorld({ 'x.txt': `area: x\nitem: i\nname: I\nkind: thing\ndescription:\n  I.\nroom: r\nname: R\n${lines}\ndescription:\n  R.` }, null).errors;
  assert.match(room('shop: A shop\nsells: nothing')[0].msg, /sells "nothing", which isn't an item/);
  const bad = room('shop: A shop\nsells: i\nlikes: cheese');
  assert.match(bad[0].msg, /"cheese" in likes isn't an item kind/);
  assert.equal(bad[0].line, 11);
  assert.match(room('sells: i')[0].msg, /shop lines but no "shop:" name/);
  assert.deepEqual(room('shop: A shop\nsells: i x5\nlikes: thing, rare, i'), []);
});
