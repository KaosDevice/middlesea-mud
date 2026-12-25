// Sharing a kill between the players who hurt the monster
// (design/archive/sharing-draft.md, section 4; approved 15 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const BLADE = 'fallen-coast/storm-blade';
const SWORD = 'common/sword';

// One character for each [name, level], each on their own account, in one
// room with no monsters of its own. Dice: every chance under 100% fails, every range
// rolls low (tests change these).
function world(...who) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const rng = { pct: (n) => n >= 100, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng });
  const { game } = made;
  const { combat } = game;
  for (const m of combat.monstersIn(YARD)) combat.monsters.delete(m);
  const people = who.map(([name, level, className]) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: YARD, level, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { coins: 0, inventory: [], equipment: {}, xp: 0, hits: 30, className: className || ch.className });
    return { player, ch, seen, text: () => seen.join('\n') };
  });
  // A level 10 ordinary monster with chosen loot, which everyone fights.
  const template = { ...combat.templates['proving-ground/mine-rat'], loot: [] };
  const monster = (over = {}, loot = []) => {
    combat.templates['test/beast'] = { ...template, ...(over.template || {}), id: 'test/beast', loot: loot.map((item) => ({ item, chance: 100 })) };
    const m = combat.spawn(Object.keys(combat.templates).find((id) => id.endsWith('rat')), YARD, null, {});
    Object.assign(m, { template: 'test/beast', name: 'a beast', level: 10, kind: 'ordinary', flags: [], hits: 50, maxHits: 50, hurtBy: null }, over.m || {});
    return m;
  };
  const fight = (m, ...ps) => { for (const p of ps) { combat.engage(p.player, m, 0); m.target = m.target || p.player; } };
  const hurt = (m, ...ps) => { for (const p of ps) combat.sharing.hurt(m, p.player, 5); };
  const say = (p, cmd) => { p.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const corpse = () => (combat.corpses.get(YARD) || []).at(-1);
  return { ...made, combat, rng, people, monster, fight, hurt, say, corpse, inv: game.inventory };
}
const gained = (p) => { const m = /You gain (\d+) experience/.exec(p.text()); return m ? Number(m[1]) : 0; };
const ids = (p) => p.ch.inventory.map((i) => i.t);

// Everyone fights and hurts it; the first strikes the last blow.
function killTogether(w, m, ps = w.people) {
  w.fight(m, ...ps); w.hurt(m, ...ps);
  for (const p of ps) p.seen.length = 0;
  w.combat.monsterDies(m, ps[0].player);
}

test('experience: the draft\'s table of levels', () => {
  for (const [levels, want] of [
    [[10], [100]], [[7], [130]], [[10, 10], [75, 75]], [[8, 10], [75, 75]], [[7, 10], [75, 75]], [[5, 15], [4, 4]],
    [[10, 10, 10], [60, 60, 60]], [[10, 10, 10, 10], [50, 50, 50, 50]], [[10, 10, 10, 10, 10], [50, 50, 50, 50, 50]],
  ]) {
    const w = world(...levels.map((l, i) => [['Ana', 'Bor', 'Cat', 'Dov', 'Eva'][i], l]));
    killTogether(w, w.monster());
    assert.deepEqual(w.people.map(gained), want, `levels ${levels}`);
  }
});

test('"experience: up to level N" still applies, to each player', () => {
  const w = world(['Ana', 9], ['Bor', 11]);
  killTogether(w, w.monster({ template: { xpUpTo: 10 } }));
  assert.deepEqual(w.people.map(gained), [75, 0]);
});

test('a player who levels up from the kill doesn\'t change the others\' shares', () => {
  const w = world(['Ana', 1], ['Bor', 1], ['Cat', 1]);
  killTogether(w, w.monster({ m: { level: 6 } }));
  assert.ok(w.people.every((p) => p.ch.level > 1));
  assert.deepEqual(w.people.map(gained), [58, 58, 58], '96, and 60% of that');
});

test('a war band: shares of each member\'s smaller amount', () => {
  const w = world(['Ana', 12], ['Bor', 12]);
  const band = { level: 12, size: 3, group: { slots: [] } };
  killTogether(w, w.monster({ m: { band } }));
  assert.deepEqual(w.people.map(gained), [30, 30], '120 / 3 = 40, and 75% of that');
});

test('one player alone: nothing is shared, and the corpse is free to anyone', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a, b] = w.people;
  const m = w.monster({}, [SWORD]);
  w.fight(m, a, b); // Bor fights but never lands a blow
  w.hurt(m, a);
  w.combat.monsterDies(m, a.player);
  assert.deepEqual([gained(a), gained(b)], [100, 0]);
  assert.equal(b.player.fight && b.player.fight.foes.has(m) || false, false, 'Bor\'s fight with it is over');
  assert.equal(w.corpse().shares, undefined);
  w.say(b, 'loot');
  assert.deepEqual(ids(b), [SWORD]);
});

test('a monster that finishes itself off counts for whoever it fought', () => {
  const w = world(['Ana', 10]);
  const [a] = w.people;
  const m = w.monster();
  w.fight(m, a);
  w.combat.monsterDies(m, a.player);
  assert.equal(gained(a), 100);
});

test('who counts: not someone who left, died or logged out; yes if they came back', () => {
  const w = world(['Ana', 10], ['Bor', 10], ['Cat', 10], ['Dov', 10], ['Eva', 10]);
  const [a, b, c, d, e] = w.people;
  const m = w.monster();
  w.fight(m, a, b, c, d, e); w.hurt(m, a, b, c, d, e);
  b.ch.room = 'proving-ground/rat-pit'; // left
  c.ch.hits = 0; // down
  w.game.players.delete('dov'); // logged out
  e.player.fight = null; // fled, and is back in the room
  w.combat.monsterDies(m, a.player);
  assert.deepEqual(w.people.map(gained), [75, 0, 0, 0, 75]);
});

test('if it gets its Hits back, the list starts again', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a, b] = w.people;
  const m = w.monster();
  w.fight(m, a, b); w.hurt(m, a, b);
  w.combat.disengage(a.player);
  assert.equal(m.hurtBy.size, 2, 'Bor is still fighting it');
  w.combat.disengage(b.player);
  assert.ok(!m.hurtBy);
  w.fight(m, b); w.hurt(m, b);
  w.combat.monsterDies(m, b.player);
  assert.deepEqual([gained(a), gained(b)], [0, 100]);
});

test('real blows are counted: weapon, spell, venom and burning', () => {
  const w = world(['Ana', 10]);
  const [a] = w.people;
  const fresh = () => { const m = w.monster(); w.fight(m, a); m.target = a.player; a.player.fight.target = m; return m; };
  let m = fresh();
  w.rng.pct = (n) => n > 50;
  a.ch.equipment.main = { t: SWORD };
  w.combat.playerAttacks(a.player, m);
  assert.ok(m.hits < 50 && m.hurtBy.has('ana'), 'a weapon');
  w.rng.pct = () => false;
  m = fresh();
  w.game.skills.spellDamage(a.player, m, 3, 8, 'int', 'Firebolt');
  assert.ok(m.hurtBy.has('ana'), 'a spell');
  m = fresh();
  m.effects = { venom: { by: a.player, rounds: 2, level: 10 } };
  w.game.usePoison.tick(a.player, m);
  assert.ok(m.hurtBy.has('ana'), 'venom');
  m = fresh();
  m.effects = { burn: { by: a.player, rounds: 2, w: { itemLevel: 20 } } };
  w.combat.elementsTick(a.player);
  assert.ok(m.hurtBy.has('ana'), 'burning');
});

test('a whole fight with real commands: both are paid a share', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a, b] = w.people;
  const m = w.monster({ m: { hits: 12, maxHits: 12, armourRed: 0, defence: 1, keywords: ['beast'] } });
  for (const p of w.people) p.ch.equipment.main = { t: SWORD };
  w.rng.pct = (n) => n > 50; // ordinary blows land; nothing unlikely happens
  w.game.command(a.player, 'kill beast');
  w.game.command(b.player, 'kill beast');
  for (let i = 0; i < 60 && w.combat.monsters.has(m); i++) w.combat.tick(1);
  assert.ok(!w.combat.monsters.has(m), 'it died');
  assert.deepEqual([gained(a), gained(b)], [75, 75]);
});

test('coins: split evenly, the odd bits to the last blow, none made or lost', () => {
  const w = world(['Ana', 10], ['Bor', 10], ['Cat', 10]);
  killTogether(w, w.monster());
  const total = w.corpse().coins; // 10: range rolls low
  assert.equal(total, 10);
  for (const p of w.people) w.say(p, 'loot');
  assert.deepEqual(w.people.map((p) => p.ch.coins), [4, 3, 3]);
  assert.equal(w.corpse().coins, 0);
  w.say(w.people[1], 'loot');
  assert.equal(w.people[1].ch.coins, 3, 'only once');
});

test('items take turns, and "loot" says whose the rest are', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a, b] = w.people;
  killTogether(w, w.monster({}, [SWORD, 'common/axe', SWORD, 'common/axe']));
  assert.match(a.text(), /The kill is shared between 2 of you\. Yours: 5 copper bits/);
  const text = w.say(a, 'loot');
  assert.equal(a.ch.inventory.length, 2);
  assert.match(text, /What's left is set aside for Bor\. \(120 seconds more/);
  w.say(a, 'loot');
  assert.deepEqual([a.ch.inventory.length, a.ch.coins], [2, 5], 'nothing more for Ana');
  assert.doesNotMatch(w.say(b, 'loot'), /set aside/);
  assert.deepEqual([b.ch.inventory.length, b.ch.coins], [2, 5]);
});

test('asking for someone else\'s item by name is refused; after 2 minutes it isn\'t', () => {
  const w = world(['Ana', 10], ['Bor', 10], ['Cat', 10]);
  const [a, b, c] = w.people;
  const m = w.monster({}, [SWORD]);
  w.fight(m, a, b); w.hurt(m, a, b);
  w.combat.monsterDies(m, a.player); // the sword is Ana's (low roll)
  assert.match(w.say(b, 'get sword from corpse'), /set aside for Ana/);
  assert.match(w.say(c, 'loot'), /set aside for Ana and Bor/);
  assert.deepEqual([ids(b), ids(c), c.ch.coins], [[], [], 0]);
  w.combat.now += 119;
  assert.match(w.say(c, 'loot'), /1 second more/);
  w.combat.now += 1;
  w.say(c, 'loot');
  assert.deepEqual([ids(c), c.ch.coins], [[SWORD], 10]);
  assert.equal(w.corpse().coins, 0);
});

test('"loot" passes over a corpse that holds only others\' shares', () => {
  const w = world(['Ana', 10], ['Bor', 10], ['Cat', 10]);
  const [a, b, c] = w.people;
  killTogether(w, w.monster({}, [SWORD]), [a, b]);
  killTogether(w, w.monster({}, ['common/axe']), [c]);
  w.say(c, 'loot');
  assert.deepEqual([ids(c), c.ch.coins], [['common/axe'], 10]);
});

test('a unique item is never set aside for someone who has one', () => {
  for (const owner of [0, 1]) {
    const w = world(['Ana', 20], ['Bor', 20]);
    w.people[owner].ch.inventory.push({ t: BLADE });
    killTogether(w, w.monster({ m: { level: 20 } }, [SWORD, BLADE]));
    const other = w.people[1 - owner];
    w.say(other, 'loot');
    assert.ok(ids(other).includes(BLADE));
    w.say(w.people[owner], 'loot');
    assert.deepEqual(ids(w.people[owner]).sort(), [SWORD, BLADE].sort(), 'and the sword went to the owner');
  }
});

test('gray to a helper: coins but no items, unless it is gray to all of them', () => {
  const w = world(['Ana', 10], ['Bor', 15]);
  const [a, b] = w.people;
  killTogether(w, w.monster({}, [SWORD, SWORD]));
  w.say(b, 'loot');
  assert.deepEqual([ids(b), b.ch.coins], [[], 5]);
  w.say(a, 'loot');
  assert.equal(ids(a).length, 2);
  const v = world(['Ana', 20], ['Bor', 15]);
  killTogether(v, v.monster({}, [SWORD, SWORD]));
  for (const p of v.people) v.say(p, 'loot');
  assert.deepEqual(v.people.map((p) => ids(p).length), [1, 1]);
});

test('a mastercrafted drop\'s bonus suits the player it is for', () => {
  const w = world(['Ana', 10, 'mage'], ['Bor', 10, 'warrior']);
  const [, b] = w.people;
  const m = w.monster({ template: { sureMastercrafted: true } });
  w.fight(m, ...w.people); w.hurt(m, ...w.people);
  w.rng.pct = (n) => n === 75; // armour, with a main-stat bonus
  w.rng.range = (lo, hi) => (hi === 1 ? 1 : lo); // the turn falls to Bor
  w.combat.monsterDies(m, w.people[0].player);
  const c = w.corpse();
  const item = c.items.find((i) => i.q === 'mastercrafted');
  assert.equal(c.shares.items.get(item), 'bor');
  assert.ok(!['int', 'wil'].includes(Object.keys(item.b)[0]));
  w.say(b, 'loot');
  assert.ok(b.ch.inventory.some((i) => i.q === 'mastercrafted'));
});

test('every helper gets the kill for a quest', () => {
  const w = world(['Ana', 10], ['Bor', 10], ['Cat', 10]);
  const [a, b, c] = w.people;
  const got = [];
  w.game.quests.onKill = (p) => got.push(p.character.name);
  const m = w.monster();
  w.fight(m, a, b, c); w.hurt(m, a, b);
  w.combat.monsterDies(m, a.player);
  assert.deepEqual(got, ['Ana', 'Bor']);
});

test('a full pack leaves your item on the corpse, still yours', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a] = w.people;
  while (w.inv.fits(a.ch, [{ t: SWORD }])) a.ch.inventory.push({ t: SWORD });
  const n = a.ch.inventory.length;
  killTogether(w, w.monster({}, ['common/axe']));
  assert.match(w.say(a, 'loot'), /no room/);
  assert.equal(w.corpse().shares.items.size, 1);
  a.ch.inventory.pop();
  w.say(a, 'loot');
  assert.equal(a.ch.inventory.length, n);
  assert.ok(ids(a).includes('common/axe'));
});

// Burning from a fire weapon used to wait, neither hurting nor wearing off,
// while the monster attacked somebody else, as venom did (the user: "fix the
// fire and frost weapons like venom", 15 December 2026).
test('a monster you set alight burns and burns out while it attacks a friend, and its kill is yours', () => {
  const w = world(['Ana', 10], ['Bor', 10]);
  const [a, b] = w.people;
  const m = w.monster();
  w.fight(m, b, a);
  assert.equal(m.target, b.player);
  m.effects = { burn: { by: a.player, rounds: 2, w: { itemLevel: 20 } } };
  w.combat.elementsTick(b.player);
  assert.equal(m.hits, 50, "it isn't Bor's fire, so it doesn't burn twice a round");
  w.combat.elementsTick(a.player);
  assert.equal(m.hits, 49);
  assert.equal(m.effects.burn.rounds, 1);
  assert.match(a.text(), /The beast burns\./);
  w.combat.elementsTick(a.player);
  assert.equal(m.hits, 48);
  assert.equal(m.effects.burn, null, 'it burns out');
  m.effects.burn = { by: a.player, rounds: 2, w: { itemLevel: 20 } };
  m.hits = 1;
  w.combat.elementsTick(a.player);
  assert.ok(!w.combat.monsters.has(m), 'the fire killed it');
  assert.ok(gained(a) > 0);
  assert.equal(b.player.fight ? b.player.fight.foes.size : 0, 0, "it's gone from Bor's fight too");
});

// Chill never had that bug: it's one count, and goes down when the monster
// strikes, so it covers three strikes whoever it's after.
test('a chill covers three of the monster\'s strikes, alone or while it attacks a friend', () => {
  for (const names of [['Ana'], ['Ana', 'Bor'], ['Ana', 'Bor', 'Cat']]) {
    const w = world(...names.map((n) => [n, 10]));
    const m = w.monster({ m: { hits: 500, maxHits: 500 } });
    w.fight(m, ...[...w.people].reverse()); // it attacks the last of them
    const target = w.people.at(-1).player;
    assert.equal(m.target, target);
    m.effects = { chill: 3 }; // Ana's frost weapon
    const strikes = [];
    const real = w.combat.monsterAttacks.bind(w.combat);
    w.combat.monsterAttacks = (x, p) => { strikes.push(x.effects.chill > 0); return real(x, p); };
    for (let i = 0; i < 5; i++) for (const p of w.people) w.combat.round(p.player);
    assert.deepEqual(strikes, [true, true, true, false, false], `${names.length} fighting`);
  }
});
