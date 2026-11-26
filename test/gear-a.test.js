// The gear step, half A: the level limit, shops hiding items above your
// level, stat bonuses from worn gear, and weapon effects (fire, frost,
// lightning) with monster weaknesses and resistances, as approved by the
// user on 25 November 2026 (notes, "The gear step"; combat draft, section
// 22). Uses the practice gear in the GM proving ground.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { effectiveStats, pools } = require('../server/characters');
const R = require('../server/combat-rules');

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

function world({ level = 15, at = 'proving-ground/yard' } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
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
  const give = (id) => ch.inventory.push({ t: `proving-ground/${id}` });
  // One blow at a monster: hit, the weapon's roll, no critical, then the
  // element's roll and whether the special happens.
  const strike = (m, { elementRoll = 2, special = false, weaponRoll = 3 } = {}) => {
    if (!player.fight || !player.fight.foes.has(m)) made.game.combat.engage(player, m, 0);
    dice.pcts.push(true, false, special);
    dice.ranges.push(weaponRoll, elementRoll);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, player, ch, say, give, strike, seen };
}

test('area files: bonus, effect, weak and resists are read, and the rules are checked', () => {
  const area = (lines) => buildWorld({ 'x.txt': `area: x\nroom: r\nname: R\ndescription:\n  R.\n\n${lines}` }, null);
  // (Monsters come before items in an area file, as in every real one.)
  const ok = area('monster: imp\nname: an imp\nlevel: 3\nweak: frost, lightning\nresists: fire\ndescription:\n  An imp.\n\n'
    + 'item: ring\nname: a ring\nkind: armour\nslot: finger\nquality: rare\nlevel: 20\nbonus: str +2, wil +1\nvalue: 1 tower\ndescription:\n  A ring.\n\n'
    + 'item: blade\nname: a blade\nkind: weapon\nweapon: sword\nquality: unique\nlevel: 15\neffect: lightning\nvalue: 1 tower\ndescription:\n  A blade.');
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.items['x/ring'].bonus, { str: 2, wil: 1 });
  assert.equal(ok.items['x/blade'].effect, 'lightning');
  assert.deepEqual(ok.monsters['x/imp'].weak, ['frost', 'lightning']);
  assert.deepEqual(ok.monsters['x/imp'].resists, ['fire']);
  const errs = (lines) => area(lines).errors.map((e) => e.msg).join('\n');
  assert.match(errs('item: a\nname: a\nkind: armour\nslot: finger\nbonus: str +1\nvalue: 1 bit\ndescription:\n  A.'), /Only mastercrafted, rare, unique items may carry a bonus \("a" is good\)/);
  assert.match(errs('item: a\nname: a\nkind: weapon\nweapon: sword\nquality: rare\nlevel: 14\neffect: fire\nvalue: 1 bit\ndescription:\n  A.'), /Effects start at item level 15 \("a" is level 14\)/);
  assert.match(errs('item: a\nname: a\nkind: weapon\nweapon: sword\nquality: mastercrafted\nlevel: 20\neffect: fire\nvalue: 1 bit\ndescription:\n  A.'), /Only rare and unique weapons may carry an effect/);
  assert.match(errs('item: a\nname: a\nkind: armour\nslot: chest\nquality: rare\nlevel: 20\neffect: fire\nvalue: 1 bit\ndescription:\n  A.'), /Only weapons may carry an effect/);
  assert.match(errs('item: a\nname: a\nkind: armour\nslot: finger\nquality: rare\nbonus: luck +1\nvalue: 1 bit\ndescription:\n  A.'), /Can't read bonus "luck \+1"/);
  assert.match(errs('monster: m\nname: m\nlevel: 2\nweak: acid\ndescription:\n  M.'), /Unknown element "acid"/);
});

test('no gear above your level; gear already worn stays on', () => {
  const w = world({ level: 9 });
  w.give('test-ring');
  assert.match(w.say('wear ring'), /You aren't experienced enough to use the test ring of might \(mastercrafted\) yet\. \(It is item level 10; you are level 9\.\)/);
  assert.match(w.say('examine ring'), /You need to be level 10 to use it\./);
  w.ch.level = 10;
  assert.match(w.say('wear ring'), /You wear the test ring of might \(mastercrafted\)\./);
  w.ch.level = 9;
  assert.ok(Object.values(w.ch.equipment).some((i) => i && i.t === 'proving-ground/test-ring'), 'still worn after dropping below its level');
});

test('shops hide items above your level, and won\'t sell them', () => {
  const w = world({ level: 4, at: 'west-square/broznez-smithy' });
  w.ch.coins = 1000;
  assert.doesNotMatch(w.say('list'), /mail shirt/, 'the level 5 mail shirt is out of sight at level 4');
  assert.match(w.say('buy mail'), /doesn't sell "mail"/);
  w.ch.level = 5;
  assert.match(w.say('list'), /a mail shirt: 2 gold towers/);
  assert.match(w.say('buy mail'), /You buy a mail shirt/);
});

test('stat bonuses: counted while worn, shown in score and examine; raises use stats without gear', () => {
  const w = world({ level: 10 });
  const before = { ...w.ch.stats };
  const hitsBefore = pools(w.ch).hits;
  w.give('test-ring');
  assert.match(w.say('examine ring'), /While worn: \+1 Strength, \+1 Health\./);
  w.say('wear ring');
  assert.equal(effectiveStats(w.ch).str, before.str + 1);
  assert.equal(effectiveStats(w.ch).hea, before.hea + 1);
  assert.deepEqual(w.ch.stats, before, 'the stats themselves are unchanged');
  assert.equal(pools(w.ch).hits, hitsBefore + 2, 'Hits = Strength + Health + level');
  assert.match(w.say('score'), new RegExp(`Strength ${before.str + 1} \\(\\+1 from gear\\)`));
  assert.match(w.say('score'), new RegExp(`Health ${before.hea + 1} \\(\\+1 from gear\\)`));
  w.say('remove ring');
  assert.equal(effectiveStats(w.ch).str, before.str);
});

test('fire: extra damage ignoring armour, doubled against a weak foe; a special sets it alight', () => {
  const w = world({ level: 15 });
  w.give('test-firesword');
  assert.match(w.say('examine fire'), /It burns: each hit adds fire damage/);
  w.say('wield fire');
  const wisp = w.game.combat.spawn('proving-ground/frost-wisp', 'proving-ground/yard');
  const start = wisp.hits;
  w.ch.numbers = true;
  const out = w.strike(wisp, { elementRoll: 3, special: true });
  assert.match(out, /Flames lick at the frost wisp\. It is weak to it! \(6\)/);
  assert.match(out, /The frost wisp catches fire!/);
  const blow = start - wisp.hits - 6;
  assert.ok(blow >= 1, 'the weapon blow landed too');
  assert.equal(w.dice.chances[w.dice.chances.length - 1], 10, 'the special is a 10% chance');
  // The element roll is 1 to (2 + item level / 10): 1-3 at level 15.
  w.dice.ranges.push(2);
  w.seen.length = 0;
  const hp = wisp.hits;
  w.game.combat.elementsTick(w.player);
  assert.match(w.seen.join('\n'), /The frost wisp burns\. \(4\)/);
  assert.equal(wisp.hits, hp - 4);
  assert.equal(wisp.effects.burn.rounds, 2);
});

test('frost: resisted by a frost wisp; elsewhere a special chills (-20% to hit you)', () => {
  const w = world({ level: 15 });
  w.give('test-frostmace');
  w.say('wield mace');
  w.ch.numbers = true;
  const wisp = w.game.combat.spawn('proving-ground/frost-wisp', 'proving-ground/yard');
  const out = w.strike(wisp, { special: true });
  assert.match(out, /The frost wisp shrugs off the frost\./);
  assert.ok(!(wisp.effects && wisp.effects.chill), 'no special when resisted');

  const v = world({ level: 15, at: 'proving-ground/rat-pit' });
  v.give('test-frostmace');
  v.say('wield mace');
  const rat = v.game.combat.monstersIn('proving-ground/rat-pit')[0];
  rat.hits = 500; // keep it alive
  assert.match(v.strike(rat, { special: true }), /Frost bites into the mine rat\.[\s\S]*The mine rat is chilled to the bone, and slows\./);
  assert.equal(rat.effects.chill, 3);
  v.dice.chances.length = 0;
  v.dice.pcts.push(false);
  v.game.combat.monsterAttacks(rat, v.player);
  const defence = v.game.combat.defenceValue(v.ch);
  assert.equal(v.dice.chances[0], R.hitChance(rat.attack, defence, -20));
});

test('lightning: a special stuns, and the foe loses its next attack', () => {
  const w = world({ level: 15, at: 'proving-ground/rat-pit' });
  w.give('test-stormspear');
  w.say('wield spear');
  const rat = w.game.combat.monstersIn('proving-ground/rat-pit')[0];
  rat.hits = 500;
  assert.match(w.strike(rat, { special: true }), /Lightning crackles over the mine rat\.[\s\S]*The mine rat is stunned by the shock!/);
  assert.equal(rat.stunned, true);
  w.seen.length = 0;
  w.dice.pcts.push(false, false, false);
  w.game.combat.round(w.player);
  assert.match(w.seen.join('\n'), /The mine rat is still reeling\./);
});

test('no effect, no special: an ordinary weapon rolls no extra dice', () => {
  const w = world({ level: 15, at: 'proving-ground/rat-pit' });
  const rat = w.game.combat.monstersIn('proving-ground/rat-pit')[0];
  rat.hits = 500;
  w.dice.chances.length = 0;
  w.strike(rat);
  assert.equal(w.dice.chances.length, 2, 'only the hit and critical rolls');
});
