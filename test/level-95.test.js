// Levels 90 to 100, half A (design/archive/last-door-draft.md, approved 15 December
// 2026): the cap, tiers 95 and 100, the level 95 skills, the Warden title,
// and a monster's own Hits.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools, effectiveStats } = require('../server/characters');
const { CLASSES, SKILLS, PRICES } = require('../server/class-data');
const { buildWorld } = require('../server/areas');
const R = require('../server/combat-rules');

const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const PIT = 'proving-ground/rat-pit';

// As in level-85.test.js: chances under 100% fail and ranges roll low,
// unless a test changes w.rng or w.fumbles.
function world(...who) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const rng = { pct: (n) => n >= 100, range: (lo) => lo };
  let now = Date.UTC(2026, 11, 15);
  const made = createServer({ dataDir, log: () => {}, rng });
  const { game } = made;
  game.clock = () => new Date(now);
  const { combat } = game;
  const fumbles = { pct: (n) => n >= 100, range: (lo) => lo };
  combat.fumbles = fumbles;
  for (const room of [YARD, PIT]) for (const m of combat.monstersIn(room)) combat.monsters.delete(m);
  const people = who.map(([name, className, skills, over = {}]) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
    Object.assign(acc.characters[0], { room: YARD, level: 95, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, stamina: 60, power: 60, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    if (over.hits === undefined) ch.hits = pools(ch).hits;
    return { player, ch, seen, text: () => seen.join('\n'), max: pools(ch).hits };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (over = {}) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level: 95, hits: 2000, maxHits: 2000, armourRed: 0, flags: [], ...over });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight, later: (minutes) => { now += minutes * 60000; } };
}

const round = (w, p) => { for (const o of w.people) o.seen.length = 0; w.combat.round(p.player); return p.text(); };
const landing = (w) => { w.rng.pct = (n) => n >= 60; }; // likely blows land, crits don't

// ---------- The cap and the title ----------

test('a level 90 character goes on to 100, and no further', () => {
  assert.equal(R.LEVEL_CAP, 100);
  const w = world(['Ana', 'warrior', [], { level: 90, xp: 0 }]);
  w.game.gainExperience(w.people[0].player, 9000000);
  assert.equal(w.people[0].ch.level, 100);
  assert.match(w.say(w.people[0], 'score'), /the highest level/);
});

test('level 100: the letter, the line to everybody else, and the title; once', () => {
  const w = world(['Ana', 'warrior', [], { level: 99, xp: 0 }], ['Bor', 'mage', [], { room: PIT }]);
  const [a, b] = w.people;
  assert.doesNotMatch(w.say(b, 'who') + w.say(a, 'score'), /Warden/);
  w.game.gainExperience(a.player, 9000000);
  assert.match(a.text(), /reached level 100!.*A letter catches up with you.*You are a Warden of Iron Torvah/s);
  assert.doesNotMatch(a.text(), /has a new Warden/);
  assert.match(b.text(), /Iron Torvah has a new Warden: Ana\./);
  for (const p of w.people) p.seen.length = 0;
  w.game.gainExperience(a.player, 9000000);
  assert.doesNotMatch(a.text() + b.text(), /Warden/);
  assert.match(w.say(b, 'who'), /\(2\): Ana \(Warden of Iron Torvah\), Bor\./);
  assert.match(w.say(a, 'score'), /Title: Warden of Iron Torvah/);
});

test('looking at a player says who they are, and their title', () => {
  const w = world(['Ana', 'warrior', [], { level: 100 }], ['Bor', 'holy warrior', [], { ancestry: 'half-orc' }]);
  const [a, b] = w.people;
  assert.match(w.say(b, 'look ana'), /Ana, Warden of Iron Torvah: a dwarf warrior\./);
  assert.match(w.say(a, 'examine bor'), /Bor: a half-orc holy warrior\./);
  assert.match(w.say(b, 'look me'), /Bor: a half-orc/);
  a.player.hidden = true;
  assert.match(w.say(b, 'look ana'), /You don't see "ana" here/);
  a.player.hidden = false;
  a.ch.room = PIT;
  assert.match(w.say(b, 'look ana'), /You don't see "ana" here/);
});

// ---------- The skills ----------

test('each class learns its level 95 skill for 63 gold towers, and it is the last', () => {
  assert.equal(PRICES[95], 6300);
  for (const [cls, god, id] of [
    ['warrior', null, 'last-stand'], ['rogue', null, 'finishing-blow'], ['scout', null, 'heartseeker'], ['mage', null, 'skyfall'],
    ['priest', 'ilomadar', 'call-back'], ['priest', 'krakatal', 'call-back'], ['priest', 'praxas', 'call-back'], ['holy warrior', 'praxas', 'judgment'],
  ]) {
    const w = world(['Ana', cls, [], { coins: 6300, god, level: 94 }]);
    const [a] = w.people;
    a.ch.room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 94`);
    a.ch.level = 95;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
    assert.ok(!CLASSES[cls].skills.some(([lv]) => lv > 95));
  }
});

test('Last stand: three rounds at 1 Hit or more, then blows count again; once a fight', () => {
  const w = world(['Ana', 'warrior', ['last-stand']]);
  const [a] = w.people;
  assert.match(w.say(a, 'last'), /for the middle of a fight/);
  const m = w.foe({ attack: 900, min: 5000, max: 5000 });
  w.fight(m, a);
  w.rng.pct = (n) => n >= 90;
  assert.match(w.say(a, 'last'), /not going down.*3 rounds/);
  assert.equal(a.ch.stamina, 48);
  for (let i = 1; i <= 3; i++) {
    const said = round(w, a);
    assert.match(said, /rat \w+ you.*You don't go down/s, `round ${i}`);
    assert.equal(a.ch.hits, 1);
    if (i < 3) assert.doesNotMatch(said, /last stand is over/);
    else assert.match(said, /last stand is over/);
  }
  assert.match(w.say(a, 'last'), /already used Last stand/);
  assert.equal(a.ch.room, YARD);
  a.ch.hits = 5;
  assert.match(round(w, a) + round(w, a), /You have died/);
});

test('Last stand gets you off 0 Hits, and venom and fire can\'t finish you either', () => {
  for (const ill of [{ poison: { kind: 'venom', rounds: 5, from: 'a rat' } }, { burning: { level: 95, rounds: 5, from: 'a rat' } }]) {
    const w = world(['Ana', 'warrior', ['last-stand']]);
    const [a] = w.people;
    w.fight(w.foe({ attack: -900 }), a);
    a.ch.hits = 0;
    a.player.fight.atZero = true;
    w.say(a, 'last');
    assert.equal(a.ch.hits, 1);
    assert.equal(a.player.fight.atZero, false);
    Object.assign(a.ch, ill);
    for (let i = 0; i < 3; i++) { round(w, a); assert.equal(a.ch.hits, 1); }
    assert.match(round(w, a), /You have died/, 'the fourth round is like any other');
  }
});

test('Finishing blow waits for a foe under a quarter of its Hits, then doubles the blow', () => {
  const w = world(['Ana', 'rogue', ['finishing-blow'], { equipment: { main: { t: 'gear/t95-dagger' } } }]);
  const [a] = w.people;
  const m = w.foe({ hits: 500 });
  w.fight(m, a);
  landing(w);
  w.say(a, 'finish');
  assert.doesNotMatch(round(w, a), /Finishing/); // exactly a quarter isn't under it
  const usual = 500 - m.hits;
  assert.equal(a.ch.stamina, 60);
  const was = m.hits;
  assert.match(round(w, a), /\(Finishing blow\)/);
  assert.equal(was - m.hits, 2 * usual);
  assert.ok(a.ch.stamina <= 51);
  // It has to be readied again.
  assert.doesNotMatch(round(w, a), /Finishing/);
  w.say(a, 'finish'); a.ch.stamina = 5;
  assert.match(round(w, a), /haven't the Stamina for Finishing blow/);
});

test('Heartseeker: one shot that can\'t miss and is critical, not the arrow after it; once a fight', () => {
  const w = world(['Ana', 'scout', ['heartseeker', 'quick-shot'], { equipment: { main: { t: 'gear/t95-dagger' }, ranged: { t: 'gear/t95-bow' } } }]);
  const [a] = w.people;
  const m = w.foe({ defence: 9000 });
  m.speed = 0;
  w.fight(m, a, 0);
  w.say(a, 'heartseeker'); w.say(a, 'quickshot');
  assert.doesNotMatch(round(w, a), /Heartseeker/); // a dagger at close quarters: it waits
  assert.equal(a.ch.stamina, 60);
  a.player.fight.foes.set(m, 2);
  const said = round(w, a);
  assert.match(said, /A critical blow! You \w+.*Heartseeker.*You miss/s);
  assert.equal(m.hits < 2000, true);
  assert.match(w.say(a, 'heartseeker'), /already used Heartseeker/);
});

test('Heartseeker works with a gun', () => {
  const w = world(['Ana', 'scout', ['heartseeker'], { equipment: { ranged: { t: 'gear/t95-arquebus' } }, inventory: [{ t: 'common/shot', n: 5 }] }]);
  const [a] = w.people;
  const m = w.foe({ defence: 9000 });
  m.speed = 0;
  w.fight(m, a, 2);
  w.say(a, 'heartseeker');
  assert.match(round(w, a), /A critical blow! Your shot.*Heartseeker/s);
});

test('Skyfall: full fire damage to every foe, near or far, weak and proof alike; once a fight', () => {
  const w = world(['Ana', 'mage', ['skyfall']]);
  const [a] = w.people;
  const T = w.combat.templates;
  T['sim/dry'] = { ...T['proving-ground/rat'], weak: ['fire'], resists: [] };
  T['sim/wet'] = { ...T['proving-ground/rat'], weak: [], resists: ['fire'] };
  T['sim/plain'] = { ...T['proving-ground/rat'], weak: [], resists: [] };
  const [p1, p2, dry, wet] = ['sim/plain', 'sim/plain', 'sim/dry', 'sim/wet'].map((template) => w.foe({ template, attack: -900 }));
  [p1, p2, dry, wet].forEach((m, i) => { m.speed = 0; w.fight(m, a, i % 3); });
  const stranger = w.foe();
  w.say(a, 'cast skyfall');
  const said = round(w, a);
  assert.match(said, /begin to cast Skyfall.*Fire comes down on everything around you/s);
  const took = (m) => 2000 - m.hits;
  assert.ok(took(p1) > 0);
  assert.equal(took(p1), took(p2), 'the others take as much as the first');
  assert.ok(took(dry) >= 2 * took(p1));
  const roll = R.spellAtLevel(12, 30, a.ch.level).min + R.statBonus(effectiveStats(a.ch).int);
  assert.equal(took(p1), Math.floor(roll * R.MAGE_SPELL_MULT * 1.5) - w.combat.armourOf(p1), 'half as much again, before the armor');
  assert.equal(took(wet), 0);
  assert.equal(took(stranger), 0);
  assert.ok(a.ch.power <= 41);
  assert.match(w.say(a, 'cast skyfall'), /already used Skyfall/);
});

test('Skyfall: spoiled, it\'s still used up; with Quicken it lands at once', () => {
  const w = world(['Ana', 'mage', ['skyfall', 'quicken']]);
  const [a] = w.people;
  const m = w.foe({ attack: 900, min: 10, max: 10 });
  w.fight(m, a);
  w.rng.pct = (n) => n >= 10;
  w.say(a, 'cast skyfall');
  assert.match(round(w, a), /spoils your Skyfall/);
  assert.equal(m.hits, 2000);
  assert.match(w.say(a, 'cast skyfall'), /already used Skyfall/);
  a.player.fight.skyUsed = false;
  w.say(a, 'cast quicken'); w.say(a, 'cast skyfall');
  assert.match(round(w, a), /single breath!.*Skyfall strikes/s);
  assert.ok(m.hits < 2000);
});

test('Judgment: can\'t miss, half as much damage again, and the foe loses its next attack; once a fight', () => {
  const w = world(['Ana', 'holy warrior', ['judgment'], { god: 'praxas', equipment: { main: { t: 'gear/t95-sword' } } }]);
  const [a] = w.people;
  const m = w.foe({ attack: 900, min: 10, max: 10 });
  w.fight(m, a);
  landing(w);
  round(w, a);
  const usual = 2000 - m.hits;
  m.defence = 9000;
  const was = m.hits;
  a.ch.hits = a.max;
  w.say(a, 'cast judgment');
  const said = round(w, a);
  assert.match(said, /\(Judgment\).*reels from the judgment.*still reeling/s);
  assert.equal(was - m.hits, 1.5 * usual);
  assert.equal(a.ch.hits, a.max);
  assert.equal(a.ch.power, 45);
  assert.match(round(w, a), /You miss.*rat \w+ you/s);
  assert.match(w.say(a, 'cast judgment'), /already used Judgment/);
});

test('Judgment is a spell: a misfire uses it up, and the blow is an ordinary one', () => {
  const w = world(['Ana', 'holy warrior', ['judgment'], { god: 'praxas' }]);
  const [a] = w.people;
  const m = w.foe({ defence: 9000, attack: -900 });
  w.fight(m, a);
  w.fumbles.pct = (n) => n === R.MISFIRE_PCT;
  w.say(a, 'cast judgment');
  const said = round(w, a);
  assert.match(said, /Your Judgment fizzles out.*You miss/s);
  assert.doesNotMatch(said, /\(Judgment\)|reels/);
  assert.equal(a.ch.power, 45);
  assert.match(w.say(a, 'cast judgment'), /already used Judgment/);
});

// ---------- Call back ----------

const PRIEST = ['Ana', 'priest', ['call-back'], { god: 'ilomadar' }];
const killed = (w, p) => {
  p.ch.room = YARD;
  const m = w.foe();
  w.fight(m, p);
  w.combat.falls(p.player, m);
  w.combat.monsters.delete(m);
};

test('Call back: a friend who died returns where they fell, if they say yes', () => {
  const w = world(PRIEST, ['Bor', 'warrior', [], { coins: 70 }]);
  const [a, b] = w.people;
  killed(w, b);
  assert.notEqual(b.ch.room, YARD);
  assert.ok(b.ch.penaltyUntil);
  assert.match(w.say(a, 'cast call back bor'), /You call Bor back/);
  assert.match(b.text(), /Ana is calling you back.*Type "return"/);
  assert.equal(a.ch.power, 30);
  assert.notEqual(b.ch.room, YARD, 'not until they agree');
  assert.match(w.say(a, 'cast call bor'), /still waiting for Bor/);
  assert.match(w.say(b, 'return'), /You follow Ana's voice/);
  assert.match(a.text(), /Bor sits up, alive/);
  assert.equal(b.ch.room, YARD);
  assert.equal(b.ch.hits, Math.ceil(b.max / 2));
  assert.equal(w.game.death.penaltyLeft(b.ch), 0);
  assert.match(w.say(b, 'loot'), /70|coins|moons/);
  assert.match(w.say(b, 'return'), /Nobody is calling you/);
  a.ch.power = 60;
  killed(w, b);
  assert.match(w.say(a, 'cast call back bor'), /once an hour.*60 minutes/);
  w.later(61);
  killed(w, b);
  assert.match(w.say(a, 'cast call back bor'), /You call Bor back/);
});

test('Call back: who, where and when it can\'t', () => {
  const w = world(PRIEST, ['Bor', 'warrior', []]);
  const [a, b] = w.people;
  const can = (re, name = 'bor') => { assert.match(w.say(a, `cast call back ${name}`), re); assert.equal(a.ch.power, 60); };
  can(/Nobody called "zed" is in the world/, 'zed');
  can(/Bor hasn't died/);
  killed(w, b);
  a.ch.room = PIT;
  can(/stand where Bor fell/);
  a.ch.room = YARD;
  const m = w.foe();
  w.fight(m, a);
  can(/after the fight/);
  w.combat.disengage(a.player); w.combat.monsters.delete(m);
  w.later(10);
  can(/hasn't died in the last 10 minutes/);
  a.ch.power = 10;
  killed(w, b);
  assert.match(w.say(a, 'cast call back bor'), /haven't the Power/);
  assert.match(w.say(a, 'cast call back'), /Call back whom/);
});

test('Call back: an unanswered call, or a priest who has left, costs the Power but not the hour', () => {
  const w = world(PRIEST, ['Bor', 'warrior', []]);
  const [a, b] = w.people;
  killed(w, b);
  w.say(a, 'cast call back bor');
  w.later(1);
  assert.match(w.say(b, 'return'), /Ana has stopped calling/);
  w.say(a, 'cast call back bor');
  assert.equal(a.ch.power, 0);
  a.ch.room = PIT;
  assert.match(w.say(b, 'return'), /Ana has stopped calling/);
  a.ch.room = YARD; a.ch.power = 30;
  assert.match(w.say(a, 'cast call back bor'), /You call Bor back/);
  // Not out of a fight, but the call still stands after it.
  const m = w.combat.spawn('proving-ground/rat', b.ch.room);
  w.fight(m, b);
  assert.match(w.say(b, 'return'), /You're fighting/);
  w.combat.disengage(b.player); w.combat.monsters.delete(m);
  assert.match(w.say(b, 'return'), /You follow Ana's voice/);
});

test('Call back on your own corpse: it comes to you, and shares its hour with "recover"', () => {
  const w = world([...PRIEST.slice(0, 3), { god: 'ilomadar', coins: 70 }]);
  const [a] = w.people;
  assert.match(w.say(a, 'cast call back me'), /no corpse to call/);
  killed(w, a);
  const woke = a.ch.room;
  a.ch.power = 60;
  assert.match(w.say(a, 'cast call back'), /your own corpse lies at your feet/);
  assert.equal(a.ch.corpses[0].room, woke);
  assert.ok(w.game.death.penaltyLeft(a.ch) > 0, 'the penalty stays: nobody called you back');
  assert.match(w.say(a, 'recover'), /once an hour/);
  // And the other way round.
  w.later(61);
  w.say(a, 'recover');
  a.ch.power = 60; a.ch.room = PIT;
  assert.match(w.say(a, 'cast call back'), /recovered your corpse less than an hour ago/);
  assert.equal(a.ch.power, 60);
});

test('Call back: a misfire costs the Power, and not the hour', () => {
  const w = world(PRIEST, ['Bor', 'warrior', []]);
  const [a, b] = w.people;
  killed(w, b);
  w.fumbles.pct = () => true;
  assert.match(w.say(a, 'cast call back bor'), /fizzles out/);
  assert.equal(a.ch.power, 30);
  assert.match(w.say(b, 'return'), /Nobody is calling you/);
  w.fumbles.pct = () => false;
  assert.match(w.say(a, 'cast call back bor'), /You call Bor back/);
});

// ---------- Gear ----------

test('tiers 95 and 100: drops carry +9 to a stat, and the shops sell the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier, bonus] of [[94, 90, 8], [95, 95, 9], [100, 100, 9]]) {
    const m = w.foe({ level });
    w.rng.pct = (n) => n > 2 && n !== 15;
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [bonus]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  assert.match(w.say(a, 'list'), /a true-cast sword/);
  a.ch.level = 100;
  assert.match(w.say(a, 'list'), /a Torvah-made sword/);
  const T = w.game.inventory.templates;
  for (const t of [95, 100]) assert.deepEqual(['sword', 'greataxe', 'arquebus'].map((k) => T[`gear/t${t}-${k}`].value), [1550, 3850, 15300]);
  const total = (t, wt) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((n, s) => n + T[`gear/t${t}-${wt}-${s}`].armour, 0);
  assert.deepEqual([95, 100].map((t) => ['heavy', 'medium', 'light', 'cloth'].map((x) => total(t, x))), [[99, 75, 51, 24], [104, 79, 54, 26]]);
  // The weapons, as the draft's table has them.
  const dice = (t) => ['dagger', 'sword', 'greataxe', 'staff', 'bow', 'arquebus'].map((k) => {
    const slot = ['bow', 'arquebus'].includes(k) ? 'ranged' : 'main';
    a.ch.equipment = { [slot]: { t: `gear/t${t}-${k}` } };
    const x = w.game.inventory.weapon(a.ch, slot);
    return `${x.min}-${x.max}`;
  });
  assert.deepEqual(dice(95), ['20-42', '21-44', '22-48', '20-43', '21-44', '25-54']);
  assert.deepEqual(dice(100), ['21-44', '22-46', '23-50', '21-45', '22-46', '26-56']);
});

// ---------- A monster's own Hits (the two group bosses, section 5) ----------

const hall = (hits) => ({ 'songs.txt': `area: songs
name: Songs

room: hall
name: Hall
description:
  Big.

monster: king
name: the King from the Songs
level: 100
kind: named
flags: huge
${hits}spawn: hall
description:
  Tall.
` });

test('"hits:" gives a monster its own Hits; its blows and pay stay the same', () => {
  const built = buildWorld(hall('hits: 2912\n'), null);
  assert.deepEqual(built.errors, []);
  const w = world(['Ana', 'warrior', [], { level: 100 }]);
  const [a] = w.people;
  Object.assign(w.game.rooms, built.rooms);
  Object.assign(w.combat.templates, built.monsters);
  const m = w.combat.spawn('songs/king', 'songs/hall');
  assert.deepEqual([m.hits, m.maxHits, m.min, m.max], [2912, 2912, 76, 118]);
  assert.equal(w.combat.experienceFor(a.player, m), 10000);
  // Without the line, what its level and kind give.
  Object.assign(w.combat.templates, buildWorld(hall(''), null).monsters);
  assert.equal(w.combat.spawn('songs/king', 'songs/hall').maxHits, 2496);
  for (const bad of ['0', 'lots', '1.5']) assert.match(buildWorld(hall(`hits: ${bad}\n`), null).errors[0].msg, /Hits must be a whole number/);
});

test('the monster reference shows a monster\'s own Hits', () => {
  const { buildMonsterDoc } = require('../scripts/monsters');
  const doc = buildMonsterDoc(hall('hits: 2912\n'));
  assert.match(typeof doc === 'string' ? doc : doc.text, /\| 100 \| named \| 2912 \| 76-118 \|/);
});
