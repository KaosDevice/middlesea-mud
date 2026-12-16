// Levels 40 to 50, half A (design/northern-sea-draft.md, approved 15
// December 2026): growth past 40, tiers 45 and 50, the level 45 skills and
// "huge" monsters.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const { CLASSES, SKILLS, PRICES } = require('../server/class-data');
const R = require('../server/combat-rules');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';

// Players in one room. Every chance under 100% fails and ranges roll low,
// on both sets of dice, unless a test changes w.rng or w.fumbles.
function world(...who) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const rng = { pct: (n) => n >= 100, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng });
  const { game } = made;
  const { combat } = game;
  const fumbles = { pct: (n) => n >= 100, range: (lo) => lo };
  combat.fumbles = fumbles;
  for (const m of combat.monstersIn(YARD)) combat.monsters.delete(m);
  const people = who.map(([name, className, skills, over = {}]) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: YARD, level: 45, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, hits: 50, stamina: 40, power: 40, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    return { player, ch, text: () => seen.join('\n'), seen };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (level = 45) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level, hits: 900, maxHits: 900, flags: [] });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight };
}

test('growth past 40: weapon skill, kills a level, the cap', () => {
  assert.deepEqual([1, 20, 39, 40, 42, 43, 46, 49, 50, 100].map(R.weaponSkill), [0, 10, 19, 20, 20, 21, 22, 23, 23, 40]);
  assert.deepEqual([39, 40, 41, 49].map((L) => R.experienceToNext(L) / (10 * L)), [83, 85, 85, 85]);
  assert.equal(R.LEVEL_CAP, 100);
});

test('a level 40 character goes on past 40 to the cap, and no further', () => {
  const w = world(['Ana', 'warrior', [], { level: 40, xp: 0 }]);
  const [a] = w.people;
  w.game.gainExperience(a.player, 34000);
  assert.equal(a.ch.level, 41);
  w.game.gainExperience(a.player, 5000000);
  assert.equal(a.ch.level, R.LEVEL_CAP);
});

test('each class learns its level 45 skill from its trainer, for 18 gold towers', () => {
  const want = { warrior: 'challenge', rogue: 'deep-cut', scout: 'pinning-shot', mage: 'arcane-focus', priest: 'renewal', 'holy warrior': 'guard' };
  assert.equal(PRICES[45], 1800);
  for (const [cls, id] of Object.entries(want)) {
    assert.deepEqual(CLASSES[cls].skills.find(([lv]) => lv === 45), [45, id]);
    const w = world(['Ana', cls, [], { coins: 1800, god: CLASSES[cls].god ? 'praxas' : null }]);
    const [a] = w.people;
    const room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    a.ch.room = room;
    a.ch.level = 44;
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 44`);
    a.ch.level = 45;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
  }
});

test('Challenge: foes on a friend turn on you for 2 rounds, then go back', () => {
  const w = world(['Ana', 'warrior', ['challenge']], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  const m = w.foe();
  w.fight(m, b); w.fight(m, a);
  assert.equal(m.target, b.player);
  assert.match(w.say(a, 'challenge'), /The rat turns on you|turns on you!/);
  assert.equal(m.target, a.player);
  assert.equal(a.ch.stamina, 36);
  assert.match(b.text(), /turns away from you, towards Ana/);
  w.combat.round(a.player);
  assert.equal(m.target, a.player, 'one round on');
  w.combat.round(a.player);
  assert.equal(m.target, b.player, 'two rounds on');
  assert.equal(m.challenge, null);
});

test('Challenge: pulls in foes you weren\'t fighting; a save; one try a round', () => {
  const w = world(['Ana', 'warrior', ['challenge']], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  const [m, o] = [w.foe(), w.foe()];
  w.fight(m, b); w.fight(o, b); w.fight(m, a);
  w.fumbles.pct = () => true;
  assert.match(w.say(a, 'challenge'), /ignores you/);
  assert.equal(m.target, b.player);
  assert.match(w.say(a, 'challenge'), /already shouted/);
  assert.equal(a.ch.stamina, 36, 'paid once');
  w.fumbles.pct = (n) => n >= 100;
  a.player.fight.rounds += 1;
  w.say(a, 'challenge');
  assert.deepEqual([m.target, o.target], [a.player, a.player]);
  assert.ok(a.player.fight.foes.has(o));
});

test('Challenge: nothing spent alone, and it stays if the friend has gone', () => {
  const w = world(['Ana', 'warrior', ['challenge']], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  assert.match(w.say(a, 'challenge'), /aren't fighting/);
  const m = w.foe();
  w.fight(m, a);
  assert.match(w.say(a, 'challenge'), /Nothing here is attacking a friend/);
  assert.equal(a.ch.stamina, 40);
  m.target = b.player; w.fight(m, b);
  w.say(a, 'challenge');
  w.combat.disengage(b.player);
  w.combat.round(a.player); w.combat.round(a.player);
  assert.equal(m.target, a.player);
});

test('a challenged foe goes to the friend if the challenger leaves the fight', () => {
  const w = world(['Ana', 'warrior', ['challenge']], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  const m = w.foe();
  w.fight(m, b); w.fight(m, a);
  w.say(a, 'challenge');
  w.combat.disengage(a.player);
  assert.deepEqual([m.target, m.challenge], [b.player, null]);
});

test('Guard: half of each blow, 5 rounds, and only for a friend in the fight', () => {
  const w = world(['Ana', 'holy warrior', ['guard']], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  assert.match(w.say(a, 'guard'), /Guard whom/);
  assert.match(w.say(a, 'guard bor'), /aren't fighting the same foe/);
  const m = w.foe();
  Object.assign(m, { min: 11, max: 11, attack: 500 });
  w.fight(m, b); w.fight(m, a);
  assert.match(w.say(a, 'guard ana'), /can't guard yourself/);
  assert.match(w.say(a, 'guard bor'), /You step in front of Bor/);
  assert.equal(a.ch.stamina, 36);
  w.rng.pct = (n) => n >= 95;
  w.combat.monsterAttacks(m, b.player);
  assert.deepEqual([a.ch.hits, b.ch.hits], [45, 44], '11: 5 to the guard, 6 to the friend');
  w.combat.monsterAttacks(m, a.player);
  assert.equal(a.ch.hits, 34, 'your own blows are all yours');
  for (let i = 0; i < 5; i++) w.game.skills.tickRound(b.player);
  assert.equal(b.player.effects.guard, null);
});

test('Guard: never takes you below 1 Hit, and ends if you leave', () => {
  const w = world(['Ana', 'holy warrior', ['guard'], { hits: 5 }], ['Bor', 'mage', []]);
  const [a, b] = w.people;
  const m = w.foe();
  w.fight(m, b); w.fight(m, a);
  w.say(a, 'guard bor');
  assert.equal(w.game.skills.guarded(b.player, 9), 5);
  assert.equal(a.ch.hits, 1);
  assert.equal(w.game.skills.guarded(b.player, 9), 9);
  assert.match(a.text(), /too badly hurt to guard Bor/);
  a.ch.hits = 40;
  w.say(a, 'guard bor');
  a.ch.room = 'proving-ground/rat-pit';
  assert.equal(w.game.skills.guarded(b.player, 10), 10);
  assert.equal(a.ch.hits, 40);
});

test('Guard: one friend at a time', () => {
  const w = world(['Ana', 'holy warrior', ['guard']], ['Bor', 'mage', []], ['Cat', 'mage', []]);
  const [a, b, c] = w.people;
  const m = w.foe();
  for (const p of w.people) w.fight(m, p);
  w.say(a, 'guard bor'); w.say(a, 'guard cat');
  assert.equal(b.player.effects.guard, null);
  assert.equal(c.player.effects.guard.by, a.player);
});

test('Renewal: 5 rounds of healing, on you or a friend, and the healer shares the kill', () => {
  const w = world(['Pia', 'priest', ['renewal']], ['Bor', 'warrior', []]);
  const [p, b] = w.people;
  const heal = R.renewalHeals(p.ch.stats.spi);
  Object.assign(b.ch, { hits: 10 }); b.ch.stats.hea = 25; b.ch.stats.str = 25;
  assert.ok(pools(b.ch).hits > 10 + 5 * heal);
  const m = w.foe();
  w.fight(m, b);
  assert.match(w.say(p, 'cast renewal bor'), /You cast Renewal on Bor/);
  assert.equal(p.ch.power, 34);
  for (let i = 0; i < 6; i++) w.game.skills.tickRound(b.player);
  assert.equal(b.ch.hits, 10 + 5 * heal);
  assert.ok(m.healedBy.has('pia'));
  p.ch.hits = 10;
  assert.match(w.say(p, 'cast renewal'), /Warmth spreads through you/);
  w.game.skills.tickRound(p.player);
  assert.equal(p.ch.hits, 10 + heal);
  assert.deepEqual([10, 14, 25].map(R.renewalHeals), [4, 5, 7]);
});

test('Pinning shot: waits for a hit, holds it 2 rounds, once a fight', () => {
  const w = world(['Ana', 'scout', ['pinning-shot'], { equipment: { ranged: { t: 'gear/t45-bow' } } }]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a, 2);
  w.say(a, 'pin');
  const bow = w.combat.chooseWeapon(a.player, 2);
  w.combat.attackRound(a.player, m, bow, 2); // misses
  assert.equal(a.ch.stamina, 40);
  assert.ok(a.player.fight.next['pinning-shot'], 'still readied');
  w.rng.pct = (n) => n >= 60;
  w.combat.attackRound(a.player, m, bow, 2);
  assert.equal(a.ch.stamina, 35);
  assert.equal(m.effects.pinned, 2);
  w.rng.pct = () => false;
  w.combat.round(a.player); w.combat.round(a.player);
  assert.equal(a.player.fight.foes.get(m), 2, 'it hasn\'t moved');
  w.combat.round(a.player);
  assert.equal(a.player.fight.foes.get(m), 1);
  assert.match(w.say(a, 'pin'), /already used Pinning shot/);
});

test('Deep cut: three times the damage from hiding, not double', () => {
  const took = (skills) => {
    const w = world(['Ana', 'rogue', skills, { equipment: { main: { t: 'gear/t45-sword' } } }]);
    const [a] = w.people;
    const m = w.foe();
    m.armourRed = 0;
    w.fight(m, a);
    w.rng.pct = (n) => n >= 60;
    a.player.fight.opening = true;
    w.combat.playerAttacks(a.player, m);
    const open = 900 - m.hits;
    const now = m.hits;
    w.combat.playerAttacks(a.player, m);
    return [open, now - m.hits];
  };
  const [open2, plain2] = took([]);
  const [open3, plain3] = took(['deep-cut']);
  assert.equal(plain2, plain3);
  assert.deepEqual([open2, open3], [2 * plain2, 3 * plain2]);
});

test('Arcane focus: +15% at 45, +5% every 10 levels after', () => {
  assert.deepEqual([45, 54, 55, 65, 95].map(R.arcaneFocus), [1.15, 1.15, 1.2, 1.25, 1.4]);
  const took = (skills) => {
    const w = world(['Ana', 'mage', skills]);
    const m = w.foe();
    m.armourRed = 0;
    w.fight(m, w.people[0]);
    w.game.skills.spellDamage(w.people[0].player, m, 100, 100, null, 'Test');
    return 900 - m.hits;
  };
  const base = took([]);
  assert.equal(took(['arcane-focus']), Math.floor(base * 1.15));
});

test('tiers 45 and 50: drops carry +4 to a stat, and the smithy sells the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier] of [[44, 40], [45, 45], [50, 50], [54, 50]]) {
    const m = w.foe(level);
    w.rng.pct = (n) => n > 2 && n !== 15; // it drops; armour, not a weapon; a main stat
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [tier === 40 ? 3 : 4]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  assert.match(w.say(a, 'list'), /ice-tempered sword/);
  const T = w.game.inventory.templates;
  assert.deepEqual([T['gear/t45-heavy-chest'].armour, T['gear/t50-heavy-chest'].armour, T['gear/t45-sword'].value, T['gear/t50-sword'].value], [20, 22, 850, 900]);
});

test('a huge monster has twice the Hits and pays twice as much', () => {
  const n = R.monsterStats(50, 'named');
  const h = R.monsterStats(50, 'named', true);
  assert.deepEqual([n.hits, h.hits, h.maxHits], [648, 1296, 1296]);
  assert.deepEqual([h.min, h.max], [n.min, n.max]);
  const w = world(['Ana', 'warrior', [], { level: 50 }]);
  const m = Object.assign(w.foe(50), { kind: 'named' });
  assert.equal(w.combat.experienceAt(50, m), 2500);
  m.flags = ['huge'];
  assert.equal(w.combat.experienceAt(50, m), 5000);
  w.fight(m, w.people[0]);
  w.combat.monsterDies(m, w.people[0].player);
  assert.equal(w.combat.corpses.get(YARD)[0].coins, 500, 'level 50 coins, rolled low, x5 named, x2 huge');
});
