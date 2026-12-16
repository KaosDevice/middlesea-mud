// Levels 80 to 90, half A (design/border-draft.md, approved 15 December
// 2026): the cap, tiers 85 and 90, the level 85 skills, and rivals.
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

// As in level-75.test.js: chances under 100% fail and ranges roll low,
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
    Object.assign(acc.characters[0], { room: YARD, level: 85, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, stamina: 40, power: 40, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    if (over.hits === undefined) ch.hits = pools(ch).hits;
    return { player, ch, seen, text: () => seen.join('\n'), max: pools(ch).hits };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (over = {}) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level: 85, hits: 900, maxHits: 900, armourRed: 0, flags: [], ...over });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight };
}

const round = (w, p) => { for (const o of w.people) o.seen.length = 0; w.combat.round(p.player); return p.text(); };
const landing = (w) => { w.rng.pct = (n) => n >= 60; }; // likely blows land, crits don't
const count = (text, re) => (text.match(re) || []).length;

test('a level 80 character goes on to 90, and no further', () => {
  assert.equal(R.LEVEL_CAP, 90);
  const w = world(['Ana', 'warrior', [], { level: 80, xp: 0 }]);
  w.game.gainExperience(w.people[0].player, 9000000);
  assert.equal(w.people[0].ch.level, 90);
});

test('each class learns its level 85 skill for 52 gold towers', () => {
  assert.equal(PRICES[85], 5200);
  for (const [cls, god, id] of [
    ['warrior', null, 'battle-rhythm'], ['rogue', null, 'black-venom'], ['scout', null, 'volley'], ['mage', null, 'quicken'], ['priest', 'ilomadar', 'sanctuary'],
    ['holy warrior', 'ilomadar', 'unshaken'], ['holy warrior', 'krakatal', 'unshaken'], ['holy warrior', 'praxas', 'unshaken'],
  ]) {
    const w = world(['Ana', cls, [], { coins: 5200, god, level: 84 }]);
    const [a] = w.people;
    a.ch.room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 84`);
    a.ch.level = 85;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
    assert.ok(!CLASSES[cls].skills.some(([lv]) => lv > 85));
  }
});

test('Battle rhythm: 20% of the time one more main-hand blow, once a round, in melee', () => {
  const w = world(['Ana', 'warrior', ['battle-rhythm'], { equipment: { main: { t: 'gear/t85-sword' }, ranged: { t: 'gear/t85-bow' } } }]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a);
  assert.doesNotMatch(round(w, a), /rhythm/);
  w.rng.pct = (n) => n === R.RHYTHM_PCT;
  const said = round(w, a);
  assert.match(said, /You find your rhythm, and strike again!/);
  assert.equal(count(said, /You miss/g), 2);
  // Hasted: two turns, still one roll a round.
  a.player.effects = { haste: 3 };
  assert.equal(count(round(w, a), /rhythm/g), 1);
  a.player.effects = {};
  // Not with a bow at a distance.
  a.player.fight.foes.set(m, 2); m.speed = 0;
  assert.doesNotMatch(round(w, a), /rhythm/);
  // Not when the first blow was a critical miss.
  a.player.fight.foes.set(m, 0);
  w.fumbles.pct = (n) => n === R.CRIT_MISS_PCT;
  assert.doesNotMatch(round(w, a), /rhythm/);
});

test('Battle rhythm goes to another foe at hand if the first one falls, and never past the last', () => {
  const w = world(['Ana', 'warrior', ['battle-rhythm'], { equipment: { main: { t: 'gear/t85-sword' } } }]);
  const [a] = w.people;
  const [m, o] = [w.foe({ hits: 1 }), w.foe()];
  w.fight(m, a); w.fight(o, a);
  a.player.fight.target = m;
  w.rng.pct = (n) => n >= 60 || n === R.RHYTHM_PCT;
  round(w, a);
  assert.ok(!w.combat.monsters.has(m));
  assert.ok(o.hits < 900);
  o.hits = 1;
  const said = round(w, a);
  assert.doesNotMatch(said, /rhythm/);
  assert.match(said, /The fight is over/);
  assert.equal(a.player.fight, null);
});

test('Black venom: 8 rounds, double damage, and 10% less often shrugged off', () => {
  const w = world(['Ana', 'rogue', ['use-poison', 'black-venom'], { equipment: { main: { t: 'gear/t85-dagger' } }, weaponPoison: { kind: 'venom' } }]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a);
  landing(w);
  const saves = [];
  w.fumbles.pct = (n) => { if (n === R.PLAYER_VENOM.chance) return true; saves.push(n); return false; };
  assert.match(round(w, a), /Your black venom gets into the mine rat!.*shudders as your venom burns/s);
  assert.ok(saves.includes(15), 'an even monster saves 15%, not 25%');
  assert.equal(m.effects.venom.rounds, 7);
  // The dice come up 1, doubled.
  w.fumbles.pct = () => false;
  const was = m.hits;
  w.game.usePoison.tick(a.player, m);
  assert.equal(was - m.hits, 2);
  // Never under 5%; and without the skill, as before.
  assert.equal(R.blackVenomSave(5), 5);
  a.ch.skills = ['use-poison'];
  m.effects.venom = null;
  saves.length = 0;
  w.fumbles.pct = (n) => { if (n === R.PLAYER_VENOM.chance) return true; saves.push(n); return false; };
  assert.doesNotMatch(round(w, a), /black venom/);
  assert.ok(saves.includes(25));
  assert.equal(m.effects.venom.rounds, 4);
  assert.equal(m.effects.venom.mult, undefined);
});

test('Volley: one arrow at every foe, near or far, for 10 Stamina and your round', () => {
  const w = world(['Ana', 'scout', ['volley', 'rapid-fire'], { equipment: { main: { t: 'gear/t85-dagger' }, ranged: { t: 'gear/t85-bow' } } }]);
  const [a] = w.people;
  const foes = [w.foe(), w.foe(), w.foe()];
  foes.forEach((m, i) => { w.fight(m, a, i); m.speed = 0; });
  const stranger = w.foe();
  landing(w);
  a.ch.stamina = 21;
  w.say(a, 'vol');
  const said = round(w, a);
  assert.match(said, /You loose an arrow at every foe/);
  for (const m of foes) assert.ok(m.hits < 900);
  assert.equal(stranger.hits, 900, 'only those fighting you');
  assert.equal(count(said, /with your .*bow.*\(Volley\)/g), 3);
  assert.doesNotMatch(said, /second arrow|dagger/);
  assert.ok([11, 12].includes(a.ch.stamina));
  w.say(a, 'volley'); round(w, a);
  assert.match(w.say(a, 'volley'), /haven't the Stamina for Volley/);
});

test('Volley needs a bow, not a gun; a dropped bow ends it; it can finish a fight', () => {
  const w = world(['Ana', 'scout', ['volley']]);
  const [a] = w.people;
  const [m, o] = [w.foe(), w.foe()];
  w.fight(m, a); w.fight(o, a);
  for (const eq of [{}, { ranged: { t: 'gear/t85-arquebus' } }]) {
    a.ch.equipment = eq;
    w.say(a, 'volley');
    assert.match(round(w, a), /You need a bow for a volley/);
    assert.ok(a.ch.stamina >= 40, 'nothing spent');
  }
  a.ch.equipment = { ranged: { t: 'gear/t85-bow' } };
  w.fumbles.pct = (n) => n === R.CRIT_MISS_PCT || n === R.FUMBLE_PCT;
  w.say(a, 'volley');
  assert.equal(count(round(w, a), /You miss/g), 1);
  assert.ok(!a.ch.equipment.ranged);
  a.ch.equipment = { ranged: { t: 'gear/t85-bow' } };
  w.fumbles.pct = () => false;
  a.player.fight.lose = 0;
  landing(w);
  m.hits = o.hits = 1;
  w.say(a, 'volley');
  assert.match(round(w, a), /The fight is over/);
  assert.equal(a.player.fight, null);
});

test('Quicken: the next long spell lands before the foes act, and can\'t be spoiled; once a fight', () => {
  const w = world(['Ana', 'mage', ['firebolt', 'quicken', 'frost-grip']]);
  const [a] = w.people;
  assert.match(w.say(a, 'cast quicken'), /for the middle of a fight/);
  const m = w.foe({ attack: 900, min: 10, max: 10 });
  w.fight(m, a);
  assert.match(w.say(a, 'cast quicken'), /next long spell lands at once/);
  assert.equal(a.ch.power, 32);
  // An instant spell doesn't use it up.
  w.say(a, 'cast frost'); round(w, a);
  assert.equal(a.player.fight.quicken, true);
  // Every spoiling roll comes up; the bolt is already gone.
  w.rng.pct = (n) => n >= 10;
  w.say(a, 'cast firebolt');
  const said = round(w, a);
  assert.match(said, /in a single breath! \(Quicken\).*Your Firebolt strikes.*rat \w+ you/s);
  assert.doesNotMatch(said, /spoils|begin to cast/);
  a.ch.hits = a.max;
  w.say(a, 'cast firebolt');
  assert.match(round(w, a), /You begin to cast Firebolt.*spoils your Firebolt/s);
  assert.match(w.say(a, 'cast quicken'), /already used Quicken/);
});

test('Quicken with haste: the first of the two casts lands at once, the second as usual', () => {
  const w = world(['Ana', 'mage', ['firebolt', 'quicken']]);
  const [a] = w.people;
  w.fight(w.foe(), a);
  a.player.effects = { haste: 3 };
  w.say(a, 'cast quicken'); w.say(a, 'cast firebolt');
  assert.match(round(w, a), /single breath!.*Firebolt strikes.*begin to cast Firebolt.*Firebolt strikes/s);
});

test('Sanctuary: nothing strikes for 2 rounds; you hold back, and may heal', () => {
  const w = world(['Ana', 'priest', ['mend', 'sanctuary', 'divine-inspiration'], { god: 'ilomadar', equipment: { main: { t: 'gear/t85-mace' } } }]);
  const [a] = w.people;
  const m = w.foe({ attack: 900, min: 10, max: 10 });
  w.fight(m, a);
  landing(w);
  a.ch.hits = 50;
  w.say(a, 'cast sanctuary');
  assert.match(round(w, a), /A hush falls.*The mine rat can't bring itself to strike you/s);
  assert.equal(a.ch.power, 28);
  assert.equal(a.ch.hits, 50);
  w.say(a, 'cast mend');
  const said = round(w, a);
  assert.match(said, /can't bring itself.*Your Mend heals.*The sanctuary fades/s);
  assert.equal(m.hits, 900);
  assert.match(round(w, a), /rat \w+ you/);
  assert.ok(m.hits < 900, 'back to the usual attack');
  assert.match(w.say(a, 'cast sanctuary'), /already used Sanctuary/);
});

test('Sanctuary: an attack you choose ends it; the usual one waits', () => {
  for (const [cmd, ends] of [[null, false], ['cast inspiration', false], ['kill rat', true], ['heavy', true], ['cast firebolt', true], ['cast blessing', false]]) {
    const w = world(['Ana', 'priest', ['sanctuary', 'divine-inspiration', 'heavy-blow', 'firebolt', 'blessing'], { god: 'ilomadar' }]);
    const [a] = w.people;
    const m = w.foe({ attack: 900, min: 10, max: 10 });
    w.fight(m, a);
    landing(w);
    // A move readied beforehand doesn't end it.
    w.say(a, 'heavy'); w.say(a, 'cast sanctuary');
    a.player.fight.next = { 'heavy-blow': true };
    round(w, a);
    if (cmd) w.say(a, cmd);
    const said = round(w, a);
    if (ends) assert.match(said, /the sanctuary is gone.*rat \w+ you/s, cmd);
    else {
      assert.match(said, /can't bring itself/, String(cmd));
      assert.equal(m.hits, 900, String(cmd));
    }
  }
});

test('Sanctuary on a friend who is fighting; not on one who isn\'t', () => {
  const w = world(['Ana', 'priest', ['sanctuary'], { god: 'ilomadar' }], ['Bor', 'warrior', []]);
  const [a, b] = w.people;
  const m = w.foe({ attack: 900, min: 10, max: 10 });
  w.fight(m, a);
  assert.match(w.say(a, 'cast sanctuary bor'), /Bor isn't fighting anyone/);
  w.fight(m, b);
  m.target = b.player;
  landing(w);
  w.say(a, 'cast sanctuary bor');
  round(w, a);
  assert.match(b.text(), /Ana casts Sanctuary on you.*A hush falls/s);
  assert.equal(a.player.fight.sanct, undefined);
  const full = b.ch.hits;
  assert.match(round(w, b), /You hold back.*can't bring itself/s);
  round(w, b);
  assert.equal(b.ch.hits, full);
  round(w, b);
  assert.ok(b.ch.hits < full);
});

test('Unshaken: +15% on every Will roll, for the holy warrior and friends; two don\'t add up', () => {
  const w = world(['Ana', 'holy warrior', ['unshaken'], { god: 'praxas' }], ['Bor', 'mage', [], { ancestry: 'human' }], ['Cid', 'holy warrior', ['unshaken'], { god: 'praxas' }]);
  const [a, b, c] = w.people;
  const m = w.foe({ attack: 900 });
  w.fight(m, b);
  m.target = b.player;
  const plainly = (mod = 0) => R.willChance(effectiveStats(b.ch).wil, mod);
  const asked = [];
  w.rng.pct = (n) => { asked.push(n); return n >= 90; };
  const strike = (hits, dmg) => { asked.length = 0; b.ch.hits = hits; b.player.fight.zeroUsed = false; b.player.fight.stunned = false; Object.assign(m, { min: dmg, max: dmg }); w.combat.monsterAttacks(m, b.player); return asked; };
  const big = Math.ceil(b.max / 2);
  assert.ok(strike(b.max, big).includes(plainly()), 'alone: knocked down as before');
  w.fight(m, a);
  assert.ok(strike(b.max, big).includes(plainly(15)), 'knocked down');
  w.fight(m, c);
  assert.ok(strike(b.max, big).includes(plainly(15)), 'two holy warriors');
  w.rng.pct = (n) => { asked.push(n); return n >= 90 || n === plainly(5); };
  assert.ok(strike(5, big).includes(plainly(5)), 'staying up at 0');
  // Paralysis and wails roll the other dice.
  b.ch.hits = b.max;
  const T = w.combat.templates;
  T['sim/cold'] = { ...T['proving-ground/rat'], paralyses: true, wails: 1 };
  m.template = 'sim/cold';
  asked.length = 0;
  w.fumbles.pct = (n) => { asked.push(n); return n === R.PARALYSIS.chance; };
  w.game.conditions.hit(b.player, m);
  w.combat.wail(b.player);
  assert.equal(asked.filter((n) => n === plainly(15)).length, 2);
});

test('tiers 85 and 90: drops carry +8 to a stat, and the shops sell the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier, bonus] of [[84, 80, 7], [85, 85, 8], [90, 90, 8], [99, 90, 8]]) {
    const m = w.foe({ level });
    w.rng.pct = (n) => n > 2 && n !== 15;
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [bonus]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  assert.match(w.say(a, 'list'), /watch-tempered sword/);
  a.ch.level = 90;
  assert.match(w.say(a, 'list'), /an oath-lacquered sword/);
  const T = w.game.inventory.templates;
  for (const t of [85, 90]) assert.deepEqual(['sword', 'greataxe', 'arquebus'].map((k) => T[`gear/t${t}-${k}`].value), [1300, 3250, 12900]);
  const total = (t, wt) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((n, s) => n + T[`gear/t${t}-${wt}-${s}`].armour, 0);
  assert.deepEqual([85, 90].map((t) => ['heavy', 'medium', 'light', 'cloth'].map((x) => total(t, x))), [[89, 67, 46, 22], [94, 71, 49, 23]]);
  // The weapons, as the draft's table has them.
  a.ch.equipment = {};
  const dice = (t) => ['dagger', 'sword', 'greataxe', 'staff', 'bow', 'arquebus'].map((k) => {
    a.ch.equipment = { [['bow', 'arquebus'].includes(k) ? 'ranged' : 'main']: { t: `gear/t${t}-${k}` } };
    const x = w.game.inventory.weapon(a.ch, ['bow', 'arquebus'].includes(k) ? 'ranged' : 'main');
    return `${x.min}-${x.max}`;
  });
  assert.deepEqual(dice(85), ['18-38', '19-40', '20-44', '18-39', '19-40', '23-50']);
  assert.deepEqual(dice(90), ['19-40', '20-42', '21-46', '19-41', '20-42', '24-52']);
});

// ---------- Rivals (the warlords' rule, section 5) ----------

const two = (k = 'rival: yaghra | Khorvun is shouting for his guards.') => ({ 'camps.txt': `area: camps
name: Camps

room: hungry
name: Hungry
exits: east=quiet
description:
  Mud.

room: quiet
name: Quiet
exits: west=hungry
description:
  Mud.

monster: khorvun
name: Khorvun Gate-Eater
level: 90
kind: named
flags: huge
spawn: hungry
${k}
description:
  Big.

monster: yaghra
name: Yaghra the Patient
level: 90
kind: named
flags: huge
spawn: quiet
rival: khorvun | There used to be rows behind her.
description:
  Still.
` });

test('rivals: while one is dead the other has a quarter fewer Hits, and it shows; a fight under way doesn\'t change', () => {
  const built = buildWorld(two(), null);
  assert.deepEqual(built.errors, []);
  const w = world(['Ana', 'warrior', [], { level: 90 }]);
  const [a] = w.people;
  const { combat } = w;
  Object.assign(w.game.rooms, built.rooms);
  for (const m of [...combat.monsters]) combat.monsters.delete(m);
  combat.setWorld({ ...combat.templates, ...built.monsters }, built.spawns);
  const get = (id) => [...combat.monsters].find((m) => m.template === `camps/${id}`);
  const enter = (room) => { a.player.fight = null; a.ch.room = `camps/${room}`; };
  enter('hungry');
  assert.doesNotMatch(w.say(a, 'look khorvun'), /shouting/);
  assert.equal(get('khorvun').maxHits, 2256);
  // A fight with Khorvun is going when Yaghra dies: nothing changes in it.
  combat.engage(a.player, get('khorvun'), 2);
  combat.monsterDies(get('yaghra'), a.player);
  assert.doesNotMatch(w.say(a, 'look khorvun'), /shouting/);
  assert.equal(get('khorvun').maxHits, 2256);
  // It ends; the next one starts with a quarter fewer.
  combat.disengage(a.player);
  combat.engage(a.player, get('khorvun'), 2);
  assert.deepEqual([get('khorvun').hits, get('khorvun').maxHits], [1692, 1692]);
  assert.match(w.say(a, 'look khorvun'), /shouting for his guards/);
  assert.equal(combat.experienceFor(a.player, get('khorvun')), 9000, 'it pays the same');
  combat.disengage(a.player);
  // Yaghra comes back an hour later: Khorvun has all his Hits again.
  a.ch.room = YARD;
  for (let i = 0; i < 80; i++) combat.tick(60);
  assert.ok(get('yaghra'));
  enter('hungry');
  assert.doesNotMatch(w.say(a, 'look khorvun'), /shouting/);
  assert.deepEqual([get('khorvun').hits, get('khorvun').maxHits], [2256, 2256]);
});

test('rivals: the area checker', () => {
  const says = (k, re) => assert.match(buildWorld(two(k), null).errors.map((e) => e.msg).join('\n'), re);
  says('rival: yaghra', /Rival must be a monster, then what shows/);
  says('rival: nobody | Gone.', /which isn't a monster/);
  says('rival: khorvun | Gone.', /which is itself/);
  const files = { 'camps.txt': two()['camps.txt'].replace('spawn: quiet\n', '') };
  assert.match(buildWorld(files, null).errors.map((e) => e.msg).join('\n'), /has no spawn line/);
});
