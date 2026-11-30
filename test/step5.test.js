// Build step 5 (half A) tests: items, the starting kit, carrying, wearing,
// gear in fights, firearms, loot, and money. Uses scripted dice.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const I = require('../server/items');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// Scripted dice that also record the chance asked for on each roll.
function scripted() {
  const s = { pcts: [], ranges: [], chances: [] };
  return Object.assign(s, {
    pct: (c) => { s.chances.push(c); return s.pcts.length ? s.pcts.shift() : true; },
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

// A dwarf (Strength 10, Dexterity 9, Health 11: 22 Hits) with the kit.
function arena(room = 'proving-ground/yard') {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  const join = (name, where = room) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    acc.characters.find((c) => c.name === name).room = where;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    return { player, ch: player.character, seen, text: () => seen.join('\n'), last: () => seen[seen.length - 1], clear: () => { seen.length = 0; } };
  };
  const give = (ch, id, n) => { const it = { t: `common/${id}` }; if (n) it.n = n; ch.inventory.push(it); return it; };
  return { ...made, dice, join, give, inv: made.game.inventory, combat: made.game.combat };
}

test('money: written and read the natural way', () => {
  assert.equal(I.formatMoney(0), 'nothing');
  assert.equal(I.formatMoney(5), '5 copper bits');
  assert.equal(I.formatMoney(50), '5 silver moons');
  assert.equal(I.formatMoney(253), '2 gold towers, 5 silver moons, 3 copper bits');
  assert.equal(I.parseMoney('2 moons 5 bits'), 25);
  assert.equal(I.parseMoney('1 tower 8 moons'), 180);
  assert.equal(I.parseMoney('15'), 15);
  assert.equal(I.parseMoney('lots'), null);
});

test('the starting kit: club in hand, clothes on, a small bag and 5 moons, once', () => {
  const a = arena();
  const you = a.join('Ana');
  assert.equal(you.ch.equipment.main.t, 'common/club-shoddy');
  assert.equal(you.ch.equipment.chest.t, 'common/worn-clothes');
  assert.deepEqual(you.ch.inventory, [{ t: 'common/small-bag' }]);
  assert.equal(you.ch.coins, 50);
  a.game.leave(you.player);
  a.game.enter(a.accounts.load('tester'), 'Ana', () => {}, () => {});
  assert.equal(you.ch.coins, 50, 'only once');
  assert.equal(you.ch.inventory.length, 1);
});

test('carrying: 10 items plus bags; firearms 2 or 4 slots; 1 slot per 10 shots', () => {
  const a = arena();
  const you = a.join('Ana');
  assert.equal(a.inv.capacity(you.ch), 14, '10 + small bag 4');
  a.give(you.ch, 'pack');
  assert.equal(a.inv.capacity(you.ch), 22, '+ pack 8');
  assert.equal(I.carrySlots({ kind: 'weapon', weapon: 'pistol' }), 2);
  assert.equal(I.carrySlots({ kind: 'weapon', weapon: 'arquebus' }), 4);
  assert.equal(I.carrySlots({ kind: 'ammo' }, 25), 3);
  assert.equal(I.carrySlots({ kind: 'bag' }), 0, 'bags take no room');

  const b = arena();
  const me = b.join('Bor'); // 14 slots
  for (let i = 0; i < 12; i++) b.give(me.ch, 'dagger');
  b.give(me.ch, 'pistol'); // 12 + 2 = 14: full
  assert.equal(b.inv.used(me.ch), 14);
  b.inv.putOnFloor('proving-ground/yard', { t: 'common/dagger' });
  b.game.command(me.player, 'get dagger');
  assert.match(me.last(), /no room/);
  b.game.command(me.player, 'drop bag');
  assert.match(me.last(), /can't drop that bag/);
});

test('hands: two-handed weapons, bows and long guns rule out a shield; a pistol does not', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'kite-shield'); a.give(you.ch, 'greataxe'); a.give(you.ch, 'bow'); a.give(you.ch, 'pistol');
  a.game.command(you.player, 'wear shield');
  assert.equal(you.ch.equipment.off.t, 'common/kite-shield');
  a.game.command(you.player, 'wield greataxe');
  assert.match(you.last(), /needs both hands/);
  a.game.command(you.player, 'wield bow');
  assert.match(you.last(), /needs both hands/);
  a.game.command(you.player, 'wield pistol');
  assert.equal(you.ch.equipment.ranged.t, 'common/pistol', 'a pistol goes with a shield');
  a.game.command(you.player, 'remove shield');
  a.game.command(you.player, 'wield greataxe');
  assert.equal(you.ch.equipment.main.t, 'common/greataxe');
  assert.ok(you.ch.inventory.some((i) => i.t === 'common/club-shoddy'), 'the club was put away');
  a.game.command(you.player, 'wear shield');
  assert.match(you.last(), /need a free hand/);
});

test('wearing: rings go on either finger; equipment lists it all', () => {
  const t = { kind: 'armour', slot: 'finger' };
  assert.deepEqual(I.slotsFor(t), ['finger1', 'finger2']);
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'leather-cap'); a.give(you.ch, 'leather-jerkin');
  a.game.command(you.player, 'wear cap');
  a.game.command(you.player, 'wear jerkin'); // replaces the worn clothes
  assert.equal(you.ch.equipment.chest.t, 'common/leather-jerkin');
  a.game.command(you.player, 'equipment');
  assert.match(you.last(), /head +a leather cap/);
  assert.match(you.last(), /Armour 3 \(blows reduced by 0\)/);
});

test('quality and item level change damage and armour', () => {
  assert.deepEqual([I.weaponStats({ weapon: 'club', quality: 'shoddy' }).min, I.weaponStats({ weapon: 'club', quality: 'shoddy' }).max], [1, 5]);
  const sword = I.weaponStats({ weapon: 'sword', level: 10, quality: 'mastercrafted' });
  assert.deepEqual([sword.min, sword.max], [5, 11], '2-6, +2/+4 for level 10, +1 mastercrafted');
  assert.equal(I.armourValue({ armour: 4, quality: 'rare' }), 6);
  assert.equal(I.armourValue({ armour: 0, quality: 'shoddy' }), 0, 'never below 0');
});

test('fights: your weapon, Strength, armour and shield all count', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'sword');
  a.game.command(you.player, 'wield sword');
  // Armour: a mail shirt (4) and a leather cap (1) make 5: blows lose 1.
  // (Put on before the beastman appears: no changing armour mid-fight.)
  a.give(you.ch, 'mail-shirt'); a.give(you.ch, 'leather-cap'); a.give(you.ch, 'buckler');
  you.ch.level = 5; // the mail shirt is item level 5 (no gear above your level, since the gear step)
  a.game.command(you.player, 'wear mail'); a.game.command(you.player, 'wear cap'); a.game.command(you.player, 'wear buckler');
  you.ch.level = 1; // back to level 1: gear already worn stays on
  assert.equal(a.inv.armourTotal(you.ch), 5);
  const beast = a.combat.spawn('proving-ground/beastman', 'proving-ground/yard');
  const start = beast.hits;
  a.dice.pcts.push(true, false); a.dice.ranges.push(6); // hit; sword rolls 6; Strength 10 adds 0
  a.combat.playerAttacks(you.player, beast);
  assert.equal(beast.hits, start - (6 - beast.armourRed));

  you.ch.hits = 22;
  a.dice.chances.length = 0;
  a.dice.pcts.push(true, true); a.dice.ranges.push(5); // the beastman hits for 5
  a.combat.monsterAttacks(beast, you.player);
  assert.equal(you.ch.hits, 22 - 4, '5 less 1 for armour');
  // Defence: Dexterity 9 + buckler 3 = 12 against the beastman's Attack 14,
  // plus the level gap (3% a level it is above you; the class balance).
  assert.equal(a.dice.chances[0], R.hitChance(14, 12, R.levelGap(beast.level, 1)));
});

test('bows shoot at range (+10% at far), and you switch to your hand weapon in melee', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'bow');
  a.game.command(you.player, 'remove club'); a.give(you.ch, 'sword'); a.game.command(you.player, 'wield sword');
  a.game.command(you.player, 'wield bow');
  assert.equal(you.ch.equipment.ranged.t, 'common/bow');
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.combat.engage(you.player, wolf, 2);
  you.player.fight.target = wolf;
  a.dice.chances.length = 0;
  a.dice.pcts.push(false, false); // your arrow misses; the wolf closes (no roll), nothing else
  a.combat.round(you.player);
  assert.equal(a.dice.chances[0], R.hitChance(9, wolf.defence, 10 - R.levelGap(wolf.level, 1)), 'shooting at far: +10% (less the level gap)');
  assert.match(you.text(), /You miss the tundra wolf/);
  assert.equal(you.player.fight.foes.get(wolf), 0, 'the wolf closed to melee (fast)');
  assert.equal(a.combat.chooseWeapon(you.player, 0).type, 'sword', 'in melee: the sword');
  assert.equal(a.combat.chooseWeapon(you.player, 2).type, 'bow');
});

test('firearms: use shot and powder, reload next round, a hit spoils the reload', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'pistol');
  a.game.command(you.player, 'wield pistol');
  a.game.command(you.player, 'remove club'); // so the pistol is used in melee too
  const bandit = a.combat.spawn('proving-ground/bandit', 'proving-ground/yard');
  a.combat.disengage(you.player); bandit.target = null; you.player.fight = null;
  a.combat.engage(you.player, bandit, 2);
  you.player.fight.target = bandit;
  assert.equal(a.combat.chooseWeapon(you.player, 2), null, 'no shot and powder: you move in instead');

  a.give(you.ch, 'shot', 3);
  you.clear();
  a.dice.pcts.push(false); // round 1: the shot misses; the bandit closes in
  a.combat.round(you.player);
  assert.match(you.text(), /Your shot from your pistol misses the bandit/);
  assert.equal(a.inv.shots(you.ch), 2, 'one shot used');
  assert.equal(you.player.fight.reloading, true);

  you.clear();
  a.dice.pcts.push(true); a.dice.ranges.push(1); // round 2: you reload; the bandit hits you
  you.player.fight.foes.set(bandit, 0);
  a.combat.round(you.player);
  assert.match(you.text(), /You reload\.[\s\S]*The blow spoils your reload!/);
  assert.equal(you.player.fight.reloading, true, 'still reloading');

  you.clear();
  a.dice.pcts.push(false); // round 3: you reload again; the bandit misses
  a.combat.round(you.player);
  assert.equal(you.player.fight.reloading, false, 'loaded');
  assert.equal(a.inv.shots(you.ch), 2, 'reloading uses no shot');
});

test('firearm hits can send gun-shy monsters running', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'arquebus');
  a.game.command(you.player, 'remove club');
  a.game.command(you.player, 'wield arquebus');
  a.give(you.ch, 'shot', 5);
  const wolf = a.combat.spawn('proving-ground/wolf', 'proving-ground/yard');
  a.combat.engage(you.player, wolf, 2);
  you.player.fight.target = wolf;
  // Hit, no critical, 6 damage of the wolf's 28 Hits (under a third): 30% to run.
  a.dice.pcts.push(true, false, true); a.dice.ranges.push(6);
  a.dice.chances.length = 0;
  a.combat.playerAttacks(you.player, wolf, a.combat.chooseWeapon(you.player, 2), 2);
  assert.equal(a.dice.chances[2], 30);
  assert.equal(wolf.room, null, 'it ran');
});

test('loot: coins (none from animals) and items, then "loot" takes them', () => {
  const a = arena();
  const you = a.join('Ana');
  const bandit = a.combat.spawn('proving-ground/bandit', 'proving-ground/yard');
  a.combat.disengage(you.player); you.player.fight = null; bandit.target = null;
  a.combat.engage(you.player, bandit, 0);
  bandit.hits = 1;
  // Your hit kills it; coins roll 9 (4 to 12 for level 4); dagger drops, cap doesn't.
  a.dice.pcts.push(true, false); a.dice.ranges.push(3, 9);
  a.dice.pcts.push(true, false);
  a.combat.playerAttacks(you.player, bandit);
  const corpse = a.combat.corpses.get('proving-ground/yard')[0];
  assert.equal(corpse.coins, 9);
  assert.deepEqual(corpse.items, [{ t: 'common/dagger' }]);
  you.clear();
  a.game.command(you.player, 'loot');
  assert.match(you.text(), /You take 9 copper bits from the corpse of a bandit\.\nYou take a dagger from the corpse of a bandit\./);
  assert.equal(you.ch.coins, 59);
  a.game.command(you.player, 'loot');
  assert.match(you.last(), /nothing left/);

  const b = arena('proving-ground/rat-pit');
  const me = b.join('Bor');
  const [rat] = b.combat.monstersIn('proving-ground/rat-pit');
  b.combat.engage(me.player, rat, 0);
  rat.hits = 1;
  b.dice.pcts.push(true, false); b.dice.ranges.push(3);
  b.combat.playerAttacks(me.player, rat);
  assert.equal(b.combat.corpses.get('proving-ground/rat-pit')[0].coins, 0, 'rats carry no coins');
});

test('get, drop and examine', () => {
  const a = arena();
  const you = a.join('Ana');
  a.give(you.ch, 'sword');
  a.game.command(you.player, 'drop sword');
  a.game.command(you.player, 'look');
  assert.match(you.last(), /A short sword lies on the ground\./);
  a.game.command(you.player, 'get sword');
  assert.ok(you.ch.inventory.some((i) => i.t === 'common/sword'));
  a.game.command(you.player, 'examine sword');
  assert.match(you.last(), /A one-handed sword: 2-6 damage\./);
  assert.match(you.last(), /Worth about 8 silver moons/);
  a.game.command(you.player, 'examine club');
  assert.match(you.last(), /\(shoddy\)[\s\S]*1-5 damage/);
});

test('item mistakes in area files are caught with their line', () => {
  const file = (body) => buildWorld({ 'x.txt': `area: x\n${body}` }, null).errors;
  assert.match(file('item: a\nname: A\nkind: weapon\ndescription:\n  A.')[0].msg, /needs a "weapon:"/);
  assert.equal(file('item: a\nname: A\nkind: armour\nslot: elbow\ndescription:\n  A.')[0].line, 5);
  assert.match(file('item: a\nname: A\nkind: thing\nvalue: lots\ndescription:\n  A.')[0].msg, /Value must be money/);
  const loot = buildWorld({ 'x.txt': 'area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: M\nlevel: 1\nloot: nothing 50%\ndescription:\n  M.' }, null).errors;
  assert.match(loot[0].msg, /drops "nothing", which isn't an item/);
});
