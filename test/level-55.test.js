// Levels 50 to 60, half A (design/deep-ice-draft.md, approved 15 December
// 2026): the cap, tiers 55 and 60, and the level 55 skills.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const { CLASSES, SKILLS, PRICES } = require('../server/class-data');
const R = require('../server/combat-rules');

const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';

// As in level-45.test.js: chances under 100% fail and ranges roll low,
// unless a test changes w.rng or w.fumbles. Everyone has 100 or so Hits.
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
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
    Object.assign(acc.characters[0], { room: YARD, level: 55, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, stamina: 40, power: 40, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    if (over.hits === undefined) ch.hits = pools(ch).hits;
    return { player, ch, seen, text: () => seen.join('\n'), max: pools(ch).hits };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (over = {}) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level: 55, hits: 900, maxHits: 900, armourRed: 0, flags: [], ...over });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight };
}

test('a character goes on to 60, and no further', () => {
  assert.equal(R.LEVEL_CAP, 60);
  const w = world(['Ana', 'warrior', [], { level: 50, xp: 0 }]);
  w.game.gainExperience(w.people[0].player, 9000000);
  assert.equal(w.people[0].ch.level, 60);
});

test('each class learns its level 55 skill for 25 gold towers; priests by their god', () => {
  assert.equal(PRICES[55], 2500);
  for (const [cls, god, id] of [
    ['warrior', null, 'second-wind'], ['rogue', null, 'vanish'], ['scout', null, 'steady-hand'], ['mage', null, 'chain-lightning'], ['holy warrior', 'praxas', 'oath-strike'],
    ['priest', 'ilomadar', 'bear-the-wound'], ['priest', 'krakatal', 'forgefire'], ['priest', 'praxas', 'verdict'],
  ]) {
    const w = world(['Ana', cls, [], { coins: 2500, god, level: 54 }]);
    const [a] = w.people;
    a.ch.room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 54`);
    a.ch.level = 55;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
    assert.ok(!CLASSES[cls].skills.some(([lv]) => lv > 55));
  }
});

test('"skills" says what to type', () => {
  const w = world(['Ana', 'priest', ['bear-the-wound'], { god: 'ilomadar' }], ['Bor', 'warrior', ['second-wind']], ['Cat', 'holy warrior', ['oath-strike'], { god: 'praxas' }]);
  const [a, b, c] = w.people;
  assert.match(w.say(a, 'skills'), /Bear the wound \(8 Power\).*Type "cast bear"/);
  assert.match(w.say(b, 'skills'), /Second wind \(none\).*Type "wind"/);
  assert.match(w.say(c, 'skills'), /Oath strike \(6 Power\).*Type "cast oath"/);
});

test('Second wind: a quarter of your Hits, your round, once a fight', () => {
  const w = world(['Ana', 'warrior', ['second-wind']]);
  const [a] = w.people;
  assert.match(w.say(a, 'wind'), /for the middle of a fight/);
  const m = w.foe();
  w.fight(m, a);
  assert.match(w.say(a, 'win'), /aren't hurt/);
  a.ch.hits = 10;
  a.player.fight.atZero = true;
  assert.match(w.say(a, 'win'), /catch your breath/);
  w.rng.pct = (n) => n >= 60; // would hit, if it attacked
  m.attack = -500;
  w.combat.round(a.player);
  assert.equal(a.ch.hits, 10 + Math.floor(a.max / 4));
  assert.equal(a.player.fight.atZero, false);
  assert.equal(m.hits, 900, 'it took the round');
  assert.match(w.say(a, 'wind'), /already used Second wind/);
});

test('Vanish: nothing next to you strikes this round, then a strike from hiding', () => {
  const w = world(['Ana', 'rogue', ['vanish'], { equipment: { main: { t: 'gear/t55-sword' } } }]);
  const [a] = w.people;
  const m = w.foe({ attack: 500 });
  w.fight(m, a);
  w.rng.pct = (n) => n >= 60;
  w.say(a, 'vanish');
  w.combat.round(a.player);
  assert.match(a.text(), /drop out of sight/);
  assert.match(a.text(), /looks around for you/);
  assert.deepEqual([a.ch.hits, a.ch.stamina, m.hits], [a.max, 30, 900]);
  assert.match(w.say(a, 'vanish'), /already used Vanish/);
  w.combat.round(a.player);
  const opened = 900 - m.hits;
  assert.ok(a.ch.hits < a.max, 'it finds you again');
  const before = m.hits;
  w.combat.round(a.player);
  assert.equal(opened, 2 * (before - m.hits));
});

test('Vanish: foes turn on a friend who is fighting them too', () => {
  const w = world(['Ana', 'rogue', ['vanish']], ['Bor', 'warrior', []]);
  const [a, b] = w.people;
  const [m, o] = [w.foe(), w.foe()];
  w.fight(m, a); w.fight(m, b); w.fight(o, a);
  w.say(a, 'vanish');
  w.combat.round(a.player);
  assert.deepEqual([m.target, o.target], [b.player, a.player], 'only the one Bor is fighting');
  assert.match(b.text(), /turns on you!/);
});

test('Vanish with Haste: striking on the second turn gives you away', () => {
  const w = world(['Ana', 'rogue', ['vanish']]);
  const [a] = w.people;
  const m = w.foe({ attack: 500 });
  w.fight(m, a);
  a.player.effects = { haste: 3 };
  w.rng.pct = (n) => n >= 60;
  w.say(a, 'vanish');
  w.combat.round(a.player);
  assert.ok(m.hits < 900 && a.ch.hits < a.max);
});

test('Steady hand: +3 with a bow at 55, +4 at 65, nothing with a sword', () => {
  assert.deepEqual([55, 64, 65, 95].map(R.steadyHand), [3, 3, 4, 7]);
  const took = (skills, place) => {
    const w = world(['Ana', 'scout', skills, { equipment: { main: { t: 'gear/t55-sword' }, ranged: { t: 'gear/t55-bow' } } }]);
    const [a] = w.people;
    const m = w.foe();
    w.fight(m, a, 1);
    w.rng.pct = (n) => n >= 50;
    w.combat.playerAttacks(a.player, m, w.game.inventory.weapon(a.ch, place), 1);
    return 900 - m.hits;
  };
  assert.equal(took(['steady-hand'], 'ranged') - took([], 'ranged'), 3);
  assert.equal(took(['steady-hand'], 'main'), took([], 'main'));
});

test('Chain lightning: the target, half to two others, and lightning weakness', () => {
  const cast = (n, over = {}) => {
    const w = world(['Ana', 'mage', ['chain-lightning']]);
    const [a] = w.people;
    const foes = Array.from({ length: n }, () => w.foe(over));
    for (const m of foes) w.fight(m, a, 2);
    a.player.fight.target = foes[0];
    w.say(a, 'cast chain');
    w.combat.round(a.player);
    assert.equal(a.ch.power, 31);
    return { took: foes.map((m) => 900 - m.hits), w, a, foes };
  };
  const { took } = cast(4);
  assert.ok(took[0] > 10);
  assert.ok(Math.abs(took[1] - took[0] / 2) <= 1 && took[1] === took[2], took.join());
  assert.equal(took[3], 0);
  const real = SKILLS['chain-lightning'];
  assert.equal(real.timing, 'long');
  for (const [key, want] of [['weak', 2], ['resists', 0]]) {
    const w = world(['Ana', 'mage', ['chain-lightning']]);
    const [a] = w.people;
    const m = w.foe();
    w.combat.templates['t/eel'] = { ...w.combat.templates[m.template], weak: [], resists: [], [key]: ['lightning'] };
    m.template = 't/eel';
    w.fight(m, a, 2);
    w.say(a, 'cast chain');
    w.combat.round(a.player);
    assert.ok(Math.abs(900 - m.hits - want * took[0]) <= 1, key);
  }
});

test('Chain lightning goes on when a foe dies, and ends the fight cleanly', () => {
  const w = world(['Ana', 'mage', ['chain-lightning']]);
  const [a] = w.people;
  const foes = [w.foe({ hits: 1 }), w.foe({ hits: 1 })];
  for (const m of foes) w.fight(m, a, 2);
  w.say(a, 'cast chain');
  w.combat.round(a.player);
  assert.equal(w.combat.monstersIn(YARD).length, 0);
  assert.equal(a.player.fight, null);
});

test('Oath strike: waits for a hit; twice the Spirit bonus, half as much again to the undead', () => {
  assert.deepEqual([[20, false], [20, true], [8, false]].map(([s, u]) => R.oathStrike(s, u)), [2 * R.statBonus(20), 3 * R.statBonus(20), 0]);
  const run = (oath, flags = []) => {
    const w = world(['Ana', 'holy warrior', ['oath-strike'], { equipment: { main: { t: 'gear/t55-sword' } } }]);
    const [a] = w.people;
    a.ch.stats.spi = 20;
    const m = w.foe({ flags });
    w.fight(m, a);
    const sword = w.game.inventory.weapon(a.ch, 'main');
    if (oath) assert.match(w.say(a, 'cast oath'), /You ready an oath strike/);
    w.combat.attackRound(a.player, m, sword, 0);
    assert.equal(a.ch.power, 40, 'a miss costs nothing');
    w.rng.pct = (n) => n >= 60;
    w.combat.attackRound(a.player, m, sword, 0);
    assert.equal(a.ch.power, oath ? 34 : 40);
    const first = 900 - m.hits;
    w.combat.attackRound(a.player, m, sword, 0);
    return [first, 900 - m.hits - first];
  };
  const [base] = run(false);
  assert.deepEqual(run(true), [base + 2 * R.statBonus(20), base]);
  assert.equal(run(true, ['undead'])[0], base + 3 * R.statBonus(20));
});

test('Bear the wound: up to 30 off a friend, half of it onto you, once a round', () => {
  const w = world(['Pia', 'priest', ['bear-the-wound']], ['Bor', 'warrior', []]);
  const [p, b] = w.people;
  assert.match(w.say(p, 'cast bear'), /Whose wound/);
  assert.match(w.say(p, 'cast bear pia'), /already bear your own/);
  assert.match(w.say(p, 'cast bear bor'), /isn't hurt/);
  b.ch.hits = 5;
  const m = w.foe();
  w.fight(m, b);
  assert.match(w.say(p, 'cast bear bor'), /They get back 30 Hits; you lose 15/);
  assert.deepEqual([b.ch.hits, p.max - p.ch.hits, p.ch.power], [35, 15, 32]);
  assert.ok(m.healedBy.has('pia'));
  assert.match(w.say(p, 'cast bear bor'), /one wound a round/);
  assert.equal(p.ch.power, 32);
  w.combat.now += 10;
  p.ch.hits = 4;
  w.say(p, 'cast bear bor');
  assert.deepEqual([b.ch.hits, p.ch.hits], [41, 1], 'never below 1');
  w.combat.now += 10;
  assert.match(w.say(p, 'cast bear bor'), /too badly hurt/);
  p.ch.hits = 50;
  b.ch.hits = b.max - 5;
  w.say(p, 'cast bear bor');
  assert.deepEqual([b.ch.hits, p.ch.hits], [b.max, 47], 'only what they had lost');
});

test('Forgefire: what strikes you burns for 3 rounds; a resister doesn\'t; it wears off', () => {
  const w = world(['Pia', 'priest', ['forgefire']]);
  const [p] = w.people;
  const m = w.foe({ attack: 500, min: 10, max: 10 });
  w.fight(m, p);
  assert.match(w.say(p, 'cast forgefire'), /forge wraps itself/);
  assert.equal(p.ch.power, 32);
  w.rng.pct = (n) => n >= 95;
  w.combat.monsterAttacks(m, p.player);
  assert.match(p.text(), /catches fire/);
  for (let i = 0; i < 4; i++) w.combat.elementsTick(p.player);
  assert.equal(m.hits, 897, '3 rounds, rolled low');
  for (let i = 0; i < 5; i++) w.game.skills.tickRound(p.player);
  w.combat.monsterAttacks(m, p.player);
  assert.ok(!m.effects.burn);
  w.combat.templates['t/stone'] = { ...w.combat.templates[m.template], weak: [], resists: ['fire'] };
  m.template = 't/stone';
  w.say(p, 'cast forgefire');
  w.combat.monsterAttacks(m, p.player);
  assert.ok(!m.effects.burn);
});

test('Verdict: a quarter of each blow comes back, for 5 rounds; it can kill', () => {
  const w = world(['Pia', 'priest', ['verdict']]);
  const [p] = w.people;
  const m = w.foe({ attack: 500, min: 41, max: 41 });
  w.fight(m, p);
  w.say(p, 'cast verdict'); // no target chosen yet
  w.say(p, 'cast verdict rat');
  assert.match(p.text(), /pass judgment/);
  w.rng.pct = (n) => n >= 95;
  w.combat.monsterAttacks(m, p.player);
  const lost = p.max - p.ch.hits;
  assert.equal(900 - m.hits, Math.floor(lost / 4));
  for (let i = 0; i < 5; i++) w.game.skills.tickRound(p.player);
  const before = m.hits;
  p.ch.hits = p.max;
  w.combat.monsterAttacks(m, p.player);
  assert.equal(m.hits, before);
  w.say(p, 'cast verdict rat');
  m.hits = 1;
  p.ch.hits = p.max;
  w.combat.monsterAttacks(m, p.player);
  assert.ok(!w.combat.monsters.has(m));
});

test('tiers 55 and 60: drops carry +5 to a stat, and the shops sell the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier, bonus] of [[54, 50, 4], [55, 55, 5], [60, 60, 5], [70, 60, 5]]) {
    const m = w.foe({ level });
    w.rng.pct = (n) => n > 2 && n !== 15;
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [bonus]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  assert.match(w.say(a, 'list'), /basalt-ground sword/);
  const T = w.game.inventory.templates;
  assert.equal(T['gear/t55-sword'].value, 1050);
  const total = (t, wt) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((n, s) => n + T[`gear/t${t}-${wt}-${s}`].armour, 0);
  assert.deepEqual([55, 60].map((t) => ['heavy', 'medium', 'light', 'cloth'].map((x) => total(t, x))), [[59, 45, 31, 14], [64, 49, 34, 16]]);
});
