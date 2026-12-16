// The gear step, half B: the gear list (approved by the user on 26
// November 2026, design/gear-draft.md). Tiers 5 to 40, armour weights by
// class, shops selling their tiers with short stock, one-of-a-kind
// mastercrafted items with stat bonuses, and the drop roll.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const I = require('../server/items');
const { effectiveStats } = require('../server/characters');
const gear = require('../scripts/make-gear');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [], chances: [] };
  return Object.assign(s, {
    pct: (c) => { s.chances.push(c); return s.pcts.length ? s.pcts.shift() : false; },
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 20, at = 'west-square/broznez-smithy', className = null } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
  if (className) ch.className = className;
  ch.coins = 100000;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const T = (id) => made.game.inventory.templates[id];
  return { ...made, dice, player, ch, say, T };
}

test('the gear file and shop lists are up to date (if not: npm run make-gear)', () => {
  assert.equal(gear.upToDate(), true, 'Run: npm run make-gear');
  assert.equal(gear.items().length, 20 * (12 + 20 + 3));
});

test('the approved numbers: armour totals by weight, weapon damage, prices', () => {
  const w = world();
  const set = (T, weight) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((s, p) => s + w.T(`gear/t${T}-${weight}-${p}`).armour, 0);
  for (const T of gear.TIERS) {
    assert.equal(set(T, 'heavy'), 4 + T, `heavy at ${T}`);
    assert.equal(set(T, 'medium'), 4 + Math.floor((3 * T) / 4), `medium at ${T}`);
    assert.equal(set(T, 'light'), 4 + Math.floor(T / 2), `light at ${T}`);
    assert.equal(set(T, 'cloth'), 1 + Math.floor(T / 4), `cloth at ${T}`);
  }
  assert.equal(w.T('gear/t40-heavy-chest').armour, 18);
  const s20 = I.weaponStats(w.T('gear/t20-sword'));
  assert.deepEqual([s20.min, s20.max], [6, 14]);
  assert.equal(w.T('gear/t5-medium-chest').value, 200, 'a level 5 mail shirt: 2 gold towers, as today');
  assert.equal(w.T('gear/t10-sword').value, 400, 'a tier 10 sword: about an hour of hunting (4 towers)');
  assert.equal(w.T('gear/t40-heavy-chest').value, 800);
  assert.equal(w.T('gear/t15-heavy-chest').weight, 'heavy');
  assert.equal(w.T('gear/t15-ring').weight, null, 'jewellery has no weight');
  assert.equal(w.T('common/mail-shirt').weight, 'medium');
  assert.equal(w.T('common/leather-jerkin').weight, 'light');
  assert.equal(w.T('common/worn-clothes').weight, 'cloth');
});

test('armour by class: your own weight and lighter; no class yet, anything', () => {
  const tryWear = (className, id, level = 10) => {
    const w = world({ level, className });
    w.ch.inventory.push({ t: id });
    return w.say(`wear ${w.T(id).keywords[0]}`);
  };
  assert.match(tryWear('warrior', 'gear/t10-heavy-chest'), /wear the fine breastplate/);
  assert.match(tryWear('priest', 'gear/t10-medium-chest'), /wear the fine mail shirt/);
  assert.match(tryWear('priest', 'gear/t10-heavy-chest'), /The fine breastplate is heavy armour; priests wear medium armour or lighter\./);
  assert.match(tryWear('rogue', 'gear/t10-medium-chest'), /is medium armour; rogues wear light armour or lighter\./);
  assert.match(tryWear('mage', 'gear/t10-light-chest'), /is light armour; mages wear cloth armour or lighter\./);
  assert.match(tryWear('mage', 'gear/t10-cloth-chest'), /wear the fine robe/);
  assert.match(tryWear('warrior', 'gear/t10-cloth-chest'), /wear the fine robe/, 'lighter is fine');
  assert.match(tryWear(null, 'gear/t10-heavy-chest'), /wear the fine breastplate/, 'no class yet: any weight');
  assert.match(tryWear('mage', 'gear/t10-ring'), /wear the fine ring/, 'jewellery: anyone');
});

test('shops: their tiers up to your level, short stock from tier 15, no jewellery; buy by several words', () => {
  const w = world({ level: 20 });
  const list = w.say('list');
  assert.match(list, /a guild-marked sword: 5 gold towers, 5 silver moons {2}\(2 left today\)/);
  assert.match(list, /a dwarf-made sword/, 'the tier below yours is listed');
  assert.match(list, /a short sword: 8 silver moons/, 'level 1 items are listed');
  assert.doesNotMatch(list, /a fine sword|a sturdy sword/, '"list" leaves out tiers further down');
  // 34 tier 5 and 10 items, and today's level 5 mail shirt (tier 5 too).
  assert.match(list, /\(35 older items not shown\. Type "list all" to see them\.\)/);
  const all = w.say('list all');
  assert.match(all, /a fine breastplate: 4 gold towers\n/, 'tier 10 never runs out');
  assert.match(all, /a sturdy sword/);
  assert.doesNotMatch(all, /older items not shown/);
  assert.doesNotMatch(list, /Hammerfall/, 'tier 25 is out of sight at level 20');
  assert.doesNotMatch(list, /ring|amulet|charm/);
  assert.doesNotMatch(list, /(sturdy|fine|dwarf-made|guild-marked) (leather|robe)/, 'tier light and cloth armour are at the tailor\'s');
  assert.match(w.say('buy guild-marked sword'), /You buy a guild-marked sword/);
  assert.match(w.say('list'), /a guild-marked sword: 5 gold towers, 5 silver moons {2}\(1 left today\)/);
  assert.match(w.say('buy fine breastplate'), /You buy a fine breastplate/);
  assert.match(w.say('buy sword'), /You buy a short sword for 8 silver moons/, 'one word still finds the first match');
  const t = world({ level: 20, at: 'west-square/pell-tailor' });
  const tl = t.say('list');
  assert.match(tl, /a guild-marked leather jerkin/);
  assert.match(tl, /a guild-marked robe/);
  assert.doesNotMatch(tl, /breastplate|mail/);
  const ivas = world({ level: 10, at: 'west-square/ivas-goods' });
  assert.match(ivas.say('list'), /a fine bow: 5 gold towers/);
  const powder = world({ level: 30, at: 'west-square/icebreak-powder' });
  assert.match(powder.say('list'), /a deep-forged arquebus: 67 gold towers, 5 silver moons {2}\(1 left today\)/);
});

test('a mastercrafted item of one kind: its name, armour, value, and bonus', () => {
  const w = world({ level: 20, className: 'priest' });
  w.ch.inventory.push({ t: 'gear/t20-medium-chest', q: 'mastercrafted', b: { spi: 2 } });
  const ex = w.say('examine mail of spirit');
  assert.match(ex, /A guild-marked mail shirt of Spirit \(mastercrafted\)/);
  assert.match(ex, /Armour 8, worn on the chest \(medium armour\)\./, '7 + 1 for mastercrafted');
  assert.match(ex, /While worn: \+2 Spirit\./);
  assert.match(ex, /Worth about 8 gold towers/, 'twice the good version (4 towers)');
  const spi = effectiveStats(w.ch).spi;
  w.say('wear mail of spirit');
  assert.equal(effectiveStats(w.ch).spi, spi + 2);
  assert.equal(w.game.inventory.armourTotal(w.ch), 8);
});

test('drops: the chance per tier, nothing below level 5, and what a drop is', () => {
  const w = world({ level: 10, className: 'warrior', at: 'proving-ground/yard' });
  const c = w.game.combat;
  assert.equal(c.dropChance(10, 'ordinary').toFixed(1), '8.3');
  assert.equal(c.dropChance(20, 'ordinary').toFixed(1), '4.9');
  assert.equal(c.dropChance(30, 'ordinary').toFixed(1), '3.5');
  assert.equal(c.dropChance(40, 'ordinary').toFixed(1), '2.8', '85 kills a level from 40');
  assert.equal(c.dropChance(50, 'ordinary').toFixed(1), '2.8');
  assert.equal(c.dropChance(20, 'tough').toFixed(1), (3 * c.dropChance(20, 'ordinary')).toFixed(1));
  const rat = c.spawn('proving-ground/rat', 'proving-ground/yard');
  w.dice.chances.length = 0;
  assert.equal(c.mastercraftedDrop(rat, w.player), null);
  assert.equal(w.dice.chances.length, 0, 'a level 1 monster rolls nothing');
  const wisp = c.spawn('proving-ground/frost-wisp', 'proving-ground/yard'); // level 10: tier 10
  // Drop: yes; a weapon: no; the first piece; a main stat: yes; the first (str).
  w.dice.pcts.push(true, false, true);
  w.dice.ranges.push(0, 0);
  const item = c.mastercraftedDrop(wisp, w.player);
  assert.equal(item.q, 'mastercrafted');
  assert.match(item.t, /^gear\/t10-/);
  assert.equal(w.T(item.t).kind, 'armour');
  assert.deepEqual(item.b, { str: 1 }, 'tier 10: +1 to a warrior main stat');
  // A weapon drop carries no bonus.
  w.dice.pcts.push(true, true);
  w.dice.ranges.push(0);
  const weapon = c.mastercraftedDrop(wisp, w.player);
  assert.equal(w.T(weapon.t).kind, 'weapon');
  assert.equal(weapon.b, undefined);
  // The drop lands on the corpse when the monster dies.
  w.dice.pcts.length = 0;
  c.engage(w.player, wisp, 0);
  wisp.hits = 1;
  w.dice.pcts.push(true, false, true, false, true); // hit, no crit, drop, armour, main stat
  w.dice.ranges.push(9, 0, 0);
  c.playerAttacks(w.player, wisp);
  const corpse = c.corpses.get('proving-ground/yard').slice(-1)[0];
  assert.ok(corpse.items.some((i) => i.q === 'mastercrafted'), 'on the corpse');
});
