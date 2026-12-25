// Unique items (design/archive/sharing-draft.md, section 2; approved 15 December
// 2026): one to a character, never sold, dropped, bartered or handed on,
// only discarded; and never lost by dying, a critical miss or a restart.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { shortCommand } = require('../server/game');
const { DROPPED_ITEM_SECONDS } = require('../server/inventory');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const BLADE = 'fallen-coast/storm-blade';
const LENS = 'fallen-coast/brass-lens';
const UNIQUE = [
  'beast-wastes/captains-ring', 'beast-wastes/ghorrak-axe', 'beast-wastes/wall-cloak',
  'below/downward-compass', 'below/saints-rib', 'below/speakers-fang', 'below/tessiks-glass', 'below/wardens-ring',
  'border/gate-eaters-cleaver', 'border/pantry-key', 'border/patient-bow', 'border/ruus-post-belt', 'border/second-tongue', 'border/sorais-brush-case', 'border/sumis-arm-guard',
  'deep-ice/grushas-goggles', 'deep-ice/oskus-whistle', 'deep-ice/overseers-rod', 'deep-ice/runas-rope-belt', 'deep-ice/tholes-black-staff',
  'fallen-coast/aslaks-knife', 'fallen-coast/brass-lens', 'fallen-coast/coral-trident', 'fallen-coast/jorunns-cloak', 'fallen-coast/keepers-poker', 'fallen-coast/lamp-glass-ring', 'fallen-coast/storm-blade', 'fallen-coast/tooth-necklace',
  'hill-fort/bar-gloves', 'hill-fort/dog-hair-coat', 'hill-fort/gate-staff', 'hill-fort/grells-book', 'hill-fort/grells-ring', 'hill-fort/red-scarf', 'keelrest/flying-cap',
  'keep/chair-blanket', 'keep/climbing-leathers', 'keep/drosas-boots', 'keep/goat-bell', 'keep/vigmars-gate-key',
  'last-door/first-singers-mace', 'last-door/hammer-from-the-songs', 'last-door/mares-bell', 'last-door/matejs-lucky-pick', 'last-door/skippers-ring', 'last-door/stewards-staff', 'last-door/zofkas-shawl',
  'near-tundra/camp-cord', 'near-tundra/ivory-charm', 'near-tundra/spirit-post-charm',
  'north-pass/dragonscale-breastplate', 'north-pass/dragonscale-coat', 'north-pass/dragonscale-jerkin', 'north-pass/frost-white-robe', 'north-pass/hatchlings-tooth',
  'north-pass/icicle-staff', 'north-pass/road-ring', 'north-pass/shed-claw', 'north-pass/white-bow', 'north-pass/winters-edge',
  'northern-sea/ailas-tent', 'northern-sea/arvos-mittens', 'northern-sea/carpenters-ring', 'northern-sea/maws-tooth', 'northern-sea/seal-callers-charm', 'northern-sea/vanes-cutlass',
  'old-mines/engineers-gloves', 'old-mines/foremans-ring', 'old-mines/war-cleaver',
  'park/long-sleeves', 'park/needle-case', 'park/office-seal', 'park/prefects-hat', 'park/scorched-apron', 'park/signed-release', 'park/spent-lance',
  'rampart/breakers-maul', 'rampart/copper-rivet', 'rampart/grandmothers-ring', 'rampart/grithas-thimble', 'rampart/oskels-rag', 'rampart/signes-mitten', 'rampart/skarns-knife',
  'ruin/barrel-strap', 'ruin/captains-call', 'ruin/gunners-gloves', 'ruin/gunners-rammer', 'ruin/krazhuls-loan', 'ruin/skorvugs-keys',
  'sewer/drain-boots', 'sewer/marten-hood', 'sewer/powder-bow',
  'tribe-lands/bone-amulet', 'tribe-lands/bone-maul', 'tribe-lands/fur-cloak',
  'west-square/blasting-whistle', 'west-square/crab-shell-charm', 'west-square/gate-belt', 'west-square/harpoon-line',
];

function world(dataDir = tempDir()) {
  const fumbles = { pcts: [], pct() { return this.pcts.length ? this.pcts.shift() : false; }, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng: { pct: () => false, range: (lo, hi) => hi }, fumbles });
  const inv = made.game.inventory;
  const join = (name) => {
    let acc = made.accounts.load('tester');
    if (!acc) { acc = made.accounts.register('Tester', 'secret1'); acc.gm = true; }
    if (!made.accounts.findCharacter(acc, name)) {
      made.accounts.createCharacter(acc, name);
      made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
      Object.assign(made.accounts.findCharacter(acc, name), { room: YARD, level: 25, zone: { started: true, done: true } });
    }
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const hello = seen.join('\n');
    made.game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    const has = (id) => player.character.inventory.filter((i) => i.t === id).length;
    return { player, ch: player.character, say, has, hello, acc };
  };
  return { ...made, inv, fumbles, join, dataDir };
}

test('the named items are unique, and nothing else is', () => {
  const t = world().inv.templates;
  assert.deepEqual(Object.keys(t).filter((id) => t[id].unique).sort(), UNIQUE);
});

test('the area checker reads "unique:" and refuses bad ones', () => {
  const file = (kind, line) => ({ 'x.txt': `area: x\nname: X\nroom: a\nname: A\ndescription:\n  A.\nitem: i\nname: an i\nkind: ${kind}\n${line}\ndescription:\n  I.\n` });
  const ok = buildWorld(file('thing', 'unique: yes'), null);
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.items['x/i'].unique, true);
  assert.match(buildWorld(file('thing', 'unique: maybe'), null).errors[0].msg, /yes.*no/);
  assert.match(buildWorld(file('thing', 'unique: yes\ntrade: yes'), null).errors[0].msg, /can't be unique/);
});

test('a second one is refused from the ground, wherever the first is', () => {
  const places = {
    pack: (ch, i) => ch.inventory.push(i),
    worn: (ch, i) => { ch.equipment.main = i; },
    corpse: (ch, i) => { ch.corpses = [{ name: 'the corpse of Ana', room: 'west-square/west-square', coins: 0, items: [i] }]; },
    trainer: (ch, i) => { ch.trainerHeld = [i]; },
  };
  for (const [where, put] of Object.entries(places)) {
    const w = world();
    const a = w.join('Ana');
    w.inv.setUp(a.ch);
    put(a.ch, { t: BLADE });
    const before = a.has(BLADE);
    w.inv.putOnFloor(YARD, { t: BLADE });
    assert.match(a.say('get blade'), /You already have the captain's storm-blade \(rare\)\. There is only one for you\./, where);
    assert.equal(a.has(BLADE), before, where);
    assert.equal(w.inv.floor.get(YARD).length, 1, where);
  }
});

test('a monster\'s corpse: the first is yours, a second stays behind, and the rest is still looted', () => {
  const w = world();
  const a = w.join('Ana');
  const corpse = () => w.game.combat.corpses.set(YARD, [{ name: 'the corpse of a captain', rotAt: 9e9, coins: 5, items: [{ t: BLADE }, { t: 'common/sword' }] }]);
  corpse();
  a.say('loot');
  assert.equal(a.has(BLADE), 1);
  corpse();
  assert.match(a.say('loot'), /You already have the captain's storm-blade/);
  assert.equal(a.has(BLADE), 1);
  assert.equal(a.has('common/sword'), 2);
  const only = a.say('get blade from corpse');
  assert.match(only, /You already have/);
  assert.doesNotMatch(only, /has no "blade"/);
  const b = w.join('Bor');
  b.say('loot');
  assert.equal(b.has(BLADE), 1, 'someone without one can take it');
});

test('it can\'t be dropped, sold, valued or bartered', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.inventory.push({ t: BLADE });
  assert.match(a.say('drop blade'), /yours alone/);
  a.ch.room = 'west-square/broznez-smithy';
  const coins = a.ch.coins;
  assert.match(a.say('sell blade'), /yours alone/);
  assert.match(a.say('value blade'), /yours alone/);
  assert.equal(a.has(BLADE), 1);
  assert.equal(a.ch.coins, coins);
  w.inv.templates[BLADE].trade = true;
  assert.deepEqual(w.game.shops.tradeGoods(a.ch), []);
  delete w.inv.templates[BLADE].trade;
});

test('a shop won\'t sell a second, and takes no coins for it', () => {
  const w = world();
  const a = w.join('Ana');
  const room = 'west-square/broznez-smithy';
  a.ch.room = room;
  a.ch.coins = 99999;
  w.inv.templates['common/sword'].unique = true;
  w.game.shops.findForSale = () => ({ item: 'common/sword', stock: null });
  a.say('buy sword');
  assert.equal(a.has('common/sword'), 1);
  const coins = a.ch.coins;
  assert.match(a.say('buy sword'), /You already have/);
  assert.equal(a.has('common/sword'), 1);
  assert.equal(a.ch.coins, coins);
});

test('GMs can\'t hand out a second either', () => {
  const w = world();
  const a = w.join('Ana');
  a.say('gm give storm-blade');
  assert.match(a.say('gm give storm-blade'), /You already have/);
  assert.throws(() => w.game.gmScreen.give('GM', 'Ana', BLADE), /already has/);
  assert.equal(a.has(BLADE), 1);
});

test('discard asks first, needs the same item again, and needs the whole word', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.inventory.push({ t: BLADE }, { t: LENS }, { t: 'common/sword' });
  assert.match(a.say('discard blade yes'), /Type "discard blade yes" if you are sure/, 'never at the first try');
  assert.match(a.say('discard lens yes'), /Type "discard lens yes"/, 'a yes for one is not a yes for another');
  assert.equal(a.has(BLADE) + a.has(LENS), 2);
  assert.match(a.say('discard lens yes'), /gone for good/);
  assert.deepEqual([a.has(BLADE), a.has(LENS)], [1, 0]);
  assert.match(a.say('discard short'), /just "drop"/);
  assert.deepEqual(shortCommand('disc'), []);
  // Then another can be had.
  w.inv.putOnFloor(YARD, { t: LENS });
  a.say('get lens');
  assert.equal(a.has(LENS), 1);
});

test('a worn one isn\'t discarded by accident', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.equipment.main = { t: BLADE };
  assert.match(a.say('discard blade'), /Remove things you're wearing/);
  assert.equal(a.ch.equipment.main.t, BLADE);
});

function knockLoose(w, a) {
  a.ch.equipment.main = { t: BLADE };
  a.say('gm spawn bandit');
  a.say('kill bandit');
  w.fumbles.pcts.push(true, true);
  w.game.combat.criticalMiss(a.player, { name: 'sword', place: 'main' });
  assert.equal(a.ch.equipment.main, undefined);
}

test('knocked from your hand: nobody else can take it, it doesn\'t vanish, and "get" puts it back', () => {
  const w = world();
  const a = w.join('Ana');
  const b = w.join('Bor');
  knockLoose(w, a);
  assert.match(b.say('get blade'), /Only Ana can pick up the captain's storm-blade/);
  b.say('get all');
  assert.equal(b.has(BLADE), 0);
  a.ch.hits = 9999;
  w.game.combat.disengage(a.player);
  w.game.tick(DROPPED_ITEM_SECONDS + 5);
  assert.match(a.say('get blade'), /grip it again/);
  assert.deepEqual(a.ch.equipment.main, { t: BLADE });
  assert.equal(a.ch.loose, undefined);
});

test('lying on the ground it still counts as yours, so a second is refused', () => {
  const w = world();
  const a = w.join('Ana');
  knockLoose(w, a);
  w.game.combat.disengage(a.player);
  w.game.combat.corpses.set(YARD, [{ name: 'the corpse of a captain', rotAt: 9e9, coins: 0, items: [{ t: BLADE }] }]);
  assert.match(a.say('loot'), /You already have/);
});

test('it survives a restart and logging in again, once only', () => {
  const w = world();
  const a = w.join('Ana');
  knockLoose(w, a);
  // A restart: a new server on the same save files, with a bare floor.
  const w2 = world(w.dataDir);
  const a2 = w2.join('Ana');
  assert.match(a2.hello, /The captain's storm-blade \(rare\) is back in your pack\./);
  assert.equal(a2.has(BLADE), 1);
  assert.deepEqual(a2.ch.inventory.find((i) => i.t === BLADE), { t: BLADE });
  // Logging in again without a restart takes it off the floor, too.
  const again = w.join('Ana');
  assert.equal(again.has(BLADE), 1);
  assert.ok(!(w.inv.floor.get(YARD) || []).some((i) => i.t === BLADE));
  assert.equal(w.join('Ana').has(BLADE), 1);
});

test('dying leaves it on your corpse, and you get it back', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.inventory.push({ t: BLADE });
  w.game.death.dies(a.player, { name: 'a bandit' });
  assert.equal(a.has(BLADE), 0);
  const b = w.join('Bor');
  b.say('loot');
  assert.equal(b.has(BLADE), 0);
  a.ch.room = YARD;
  a.say('loot');
  assert.equal(a.has(BLADE), 1);
});

test('someone who already had two keeps both, even through a corpse', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.inventory.push({ t: LENS }, { t: LENS });
  w.game.death.dies(a.player, { name: 'a bandit' });
  a.ch.room = YARD;
  a.say('loot');
  assert.equal(a.has(LENS), 2);
});

test('a quest reward with no room waits on the ground for its owner only', () => {
  const w = world();
  const a = w.join('Ana');
  const b = w.join('Bor');
  const item = { t: LENS };
  w.inv.setUp(a.ch);
  w.inv.leaveFor(a.ch, item, YARD);
  assert.match(b.say('get lens'), /Only Ana/);
  a.say('get lens');
  assert.equal(a.has(LENS), 1);
  assert.deepEqual(a.ch.inventory.find((i) => i.t === LENS), { t: LENS });
});

test('examine says what unique means, and names with an owner read well', () => {
  const w = world();
  const a = w.join('Ana');
  a.ch.inventory.push({ t: 'tribe-lands/bone-amulet' });
  assert.match(a.say('examine amulet'), /Unique: one to a character\./);
  assert.match(a.say('drop amulet'), /^Mirka's bone amulet \(rare\) is yours alone/);
});

test('handing in a quest: full pack, then a second reward', () => {
  const w = world();
  const a = w.join('Ana');
  const RING = 'old-mines/foremans-ring';
  w.inv.setUp(a.ch);
  while (w.inv.fits(a.ch, [{ t: 'common/sword' }])) a.ch.inventory.push({ t: 'common/sword' });
  w.game.quests.handIn(a.player, 'noises-below');
  assert.equal(a.has(RING), 0);
  assert.equal(a.ch.loose.length, 1);
  a.ch.inventory.length = 0;
  a.say('get ring');
  assert.equal(a.has(RING), 1);
  w.game.quests.handIn(a.player, 'noises-below');
  assert.equal(a.has(RING), 1, 'no second one');
});
