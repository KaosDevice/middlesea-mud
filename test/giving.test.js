// Giving items and money to another player (design/archive/sharing-draft.md,
// section 3; approved 15 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { shortCommand } = require('../server/game');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const HIDE = 'near-tundra/musk-ox-hide';

// Ana, Bor and Cat, each on an account of their own, in one room.
function world() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const made = createServer({ dataDir, log: () => {}, rng: { pct: () => false, range: (lo, hi) => hi } });
  const join = (name) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: YARD, level: 10, zone: { started: true, done: true } });
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    Object.assign(player.character, { coins: 250, inventory: [], equipment: {} }); // not the starting kit
    return { player, acc, ch: player.character, seen, text: () => seen.join('\n') };
  };
  const a = join('Ana');
  const b = join('Bor');
  const c = join('Cat');
  const say = (who, cmd) => { for (const x of [a, b, c]) x.seen.length = 0; made.game.command(who.player, cmd); return who.text(); };
  const onDisk = (x) => JSON.parse(fs.readFileSync(path.join(dataDir, 'accounts', `${x.acc.key}.json`), 'utf8')).characters[0];
  return { ...made, inv: made.game.inventory, a, b, c, say, onDisk };
}
const ids = (x) => x.ch.inventory.map((i) => i.t);

test('an item changes hands, everyone sees it, and both are saved', () => {
  const w = world();
  w.a.ch.inventory.push({ t: 'common/axe' }, { t: 'common/sword', q: 'mastercrafted', b: { str: 1 } });
  assert.match(w.say(w.a, 'give sword to bor'), /You give .*short sword.* to Bor\./);
  assert.match(w.b.text(), /^Ana gives you .*short sword/);
  assert.match(w.c.text(), /^Ana gives .*short sword.* to Bor\./);
  assert.deepEqual(w.b.ch.inventory, [{ t: 'common/sword', q: 'mastercrafted', b: { str: 1 } }], 'its quality and bonus go with it');
  assert.equal(w.a.ch.inventory.length, 1);
  assert.deepEqual(w.onDisk(w.b).inventory, w.b.ch.inventory);
  assert.deepEqual(w.onDisk(w.a).inventory, w.a.ch.inventory);
});

test('money: every way of writing it, and the total never changes', () => {
  const w = world();
  const total = () => w.a.ch.coins + w.b.ch.coins + w.c.ch.coins;
  for (const [text, bits] of [['3 moons', 30], ['2 towers 5 moons', 250], ['1 tower, 4 bits', 104], ['1 gold tower and 2 silver moons', 120], ['7 copper bits', 7], ['1 bit', 1]]) {
    w.a.ch.coins = 250; w.b.ch.coins = 0;
    const before = total();
    w.say(w.a, `give ${text} to Bor`);
    assert.equal(w.b.ch.coins, bits, text);
    assert.equal(total(), before, text);
    assert.equal(w.onDisk(w.b).coins, bits, text);
    assert.equal(w.onDisk(w.a).coins, 250 - bits, text);
  }
});

test('onlookers see some coins, not how many', () => {
  const w = world();
  w.say(w.a, 'give 3 moons to bor');
  assert.match(w.b.text(), /Ana gives you 3 silver moons\./);
  assert.equal(w.c.text(), 'Ana gives some coins to Bor.');
});

test('money that isn\'t there, or isn\'t clear, stays put', () => {
  const w = world();
  for (const [cmd, says] of [
    ['give 3 towers to bor', /You don't have that much\. You have 2 gold towers, 5 silver moons/],
    ['give 99999999999999999999 towers to bor', /don't have that much/],
    ['give 0 moons to bor', /at least one copper bit/],
    ['give 50 to bor', /Say which coins/],
    ['give -5 moons to bor', /aren't carrying/],
    ['give 1.5 towers to bor', /aren't carrying/],
  ]) {
    assert.match(w.say(w.a, cmd), says, cmd);
    assert.deepEqual([w.a.ch.coins, w.b.ch.coins], [250, 250], cmd);
  }
});

test('shot: part of a stack, joining theirs, and all of it', () => {
  const w = world();
  w.a.ch.inventory.push({ t: 'common/shot', n: 30 });
  w.b.ch.inventory.push({ t: 'common/shot', n: 5 });
  w.say(w.a, 'give 10 shot to bor');
  assert.deepEqual([w.a.ch.inventory, w.b.ch.inventory], [[{ t: 'common/shot', n: 20 }], [{ t: 'common/shot', n: 15 }]]);
  assert.match(w.say(w.a, 'give 21 shot to bor'), /You only have/);
  assert.match(w.say(w.a, 'give 0 shot to bor'), /at least one shot/);
  w.say(w.a, 'give shot to cat');
  assert.deepEqual([w.a.ch.inventory, w.c.ch.inventory], [[], [{ t: 'common/shot', n: 20 }]]);
});

test('a full pack: nothing moves, and both are told', () => {
  const w = world();
  while (w.inv.fits(w.b.ch, [{ t: 'common/sword' }])) w.b.ch.inventory.push({ t: 'common/sword' });
  const n = w.b.ch.inventory.length;
  w.a.ch.inventory.push({ t: 'common/sword' });
  assert.match(w.say(w.a, 'give sword to bor'), /Bor has no room for .* You keep it\./);
  assert.match(w.b.text(), /you have no room for it/);
  assert.deepEqual([w.a.ch.inventory.length, w.b.ch.inventory.length], [1, n]);
});

test('a bag that holds your own things can\'t be given; a spare one can', () => {
  const w = world();
  const bag = Object.keys(w.inv.templates).find((id) => w.inv.templates[id].kind === 'bag');
  w.a.ch.inventory.push({ t: bag });
  const word = w.inv.templates[bag].keywords[0];
  while (w.inv.fits(w.a.ch, [{ t: 'common/sword' }])) w.a.ch.inventory.push({ t: 'common/sword' });
  assert.match(w.say(w.a, `give ${word} to bor`), /can't give that bag away/);
  w.a.ch.inventory = [{ t: bag }];
  w.say(w.a, `give ${word} to bor`);
  assert.deepEqual(ids(w.b), [bag]);
});

test('unique, kit and worn things stay', () => {
  const w = world();
  w.a.ch.inventory.push({ t: 'fallen-coast/storm-blade' }, { t: 'gear/t5-mace', kit: true });
  w.a.ch.equipment.main = { t: 'common/sword' };
  assert.match(w.say(w.a, 'give blade to bor'), /yours alone/);
  assert.match(w.say(w.a, 'give mace to bor'), /trainer's issue/);
  assert.match(w.say(w.a, 'give short sword to bor'), /Remove things you're wearing/);
  assert.equal(w.b.ch.inventory.length, 0);
});

test('who you can give to', () => {
  const w = world();
  w.a.ch.inventory.push({ t: 'common/sword' });
  const refuse = (cmd, says, why) => { assert.match(w.say(w.a, cmd), says, why); assert.deepEqual(ids(w.a), ['common/sword'], why); };
  refuse('give sword', /Give what to whom/);
  refuse('give sword to ana', /already have it/);
  refuse('give sword to nobody', /don't see "nobody"/);
  w.b.player.hidden = true;
  refuse('give sword to bor', /don't see "bor"/, 'hidden');
  w.b.player.hidden = false;
  w.b.ch.room = 'proving-ground/rat-pit';
  refuse('give sword to bor', /don't see "bor"/, 'elsewhere');
  w.b.ch.room = YARD;
  w.a.ch.room = 'west-square/broznez-smithy';
  refuse('give sword to ondra', /only give things to other players/, 'an NPC');
});

test('not in a fight (either of you), not in the dark, not in the grey zone', () => {
  const w = world();
  w.a.ch.inventory.push({ t: 'common/sword' });
  const inFight = w.game.combat.inFight;
  w.game.combat.inFight = (p) => p === w.a.player;
  assert.match(w.say(w.a, 'give sword to bor'), /middle of a fight/);
  w.game.combat.inFight = (p) => p === w.b.player;
  assert.match(w.say(w.a, 'give sword to bor'), /Bor is busy fighting/);
  w.game.combat.inFight = inFight;
  const canSee = w.game.canSee;
  w.game.canSee = () => false;
  assert.match(w.say(w.a, 'give sword to bor'), /too dark/);
  w.game.canSee = canSee;
  for (const x of [w.a, w.b]) x.ch.room = 'grey/stores';
  assert.match(w.say(w.a, 'give 1 moon to bor'), /once you're in the city/);
  assert.deepEqual([ids(w.a), ids(w.b), w.b.ch.coins], [['common/sword'], [], 250]);
});

test('giving brings you out of hiding; a refused give doesn\'t', () => {
  const w = world();
  w.a.player.hidden = true;
  w.say(w.a, 'give 9 towers to bor');
  assert.equal(w.a.player.hidden, true);
  w.say(w.a, 'give 1 moon to bor');
  assert.equal(w.a.player.hidden, false);
  assert.match(w.c.text(), /Ana gives some coins/);
});

test('an invisible GM isn\'t named', () => {
  const w = world();
  w.a.acc.gm = true;
  w.a.ch.gmInvisible = true;
  w.say(w.a, 'give 1 moon to bor');
  assert.equal(w.b.text(), 'Someone gives you 1 silver moon.');
  assert.equal(w.c.text(), '');
});

test('two characters on one account', () => {
  const w = world();
  w.b.player.account = w.a.acc;
  w.say(w.a, 'give 1 moon to bor');
  assert.deepEqual([w.a.ch.coins, w.b.ch.coins], [240, 260]);
});

test('"give" needs the whole word', () => {
  assert.deepEqual(shortCommand('giv'), []);
});

test('a given item can finish a "bring" step, but one set of goods pays only once', () => {
  const w = world();
  const script = require('../server/quest-script');
  const [id, q] = Object.entries(script.quests).find(([, x]) => x.steps.some((s) => s.item === HIDE));
  const step = q.steps.findIndex((s) => s.item === HIDE);
  const room = script.people[q.giver].room;
  for (const x of [w.a, w.b]) { w.game.quests.state(x.ch).active[id] = { step, n: 0 }; x.ch.room = room; }
  for (let i = 0; i < 3; i++) w.a.ch.inventory.push({ t: HIDE });
  w.game.quests.checkBring(w.a.player);
  for (let i = 0; i < 3; i++) w.say(w.a, 'give hide to bor');
  assert.equal(w.game.quests.current(w.b.ch, id), null, 'Bor has all three: that step is done');
  const name = script.people[q.giver].name.toLowerCase().split(' ')[0];
  // Ana finished the step too, but gave them away.
  const paid = w.a.ch.coins;
  assert.match(w.say(w.a, `talk ${name}`), /That isn't all of it.*0 of 3/s);
  assert.equal(w.a.ch.coins, paid);
  assert.ok(w.game.quests.state(w.a.ch).active[id], 'the quest is still hers');
  w.say(w.b, `talk ${name}`);
  assert.ok(w.b.ch.coins > 250, 'Bor is paid');
  assert.ok(!ids(w.b).includes(HIDE));
});
