// Levels 70 to 80, half A (design/rampart-draft.md, approved 15 December
// 2026): the cap, tiers 75 and 80, and the level 75 skills.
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
    Object.assign(acc.characters[0], { room: YARD, level: 75, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, stamina: 40, power: 40, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    if (over.hits === undefined) ch.hits = pools(ch).hits;
    return { player, ch, seen, text: () => seen.join('\n'), max: pools(ch).hits };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (over = {}) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level: 75, hits: 900, maxHits: 900, armourRed: 0, flags: [], ...over });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight };
}

const round = (w, p) => { for (const o of w.people) o.seen.length = 0; w.combat.round(p.player); return p.text(); };
const landing = (w) => { w.rng.pct = (n) => n >= 60; }; // likely blows land, crits don't

test('a level 70 character goes on to 80, and no further', () => {
  assert.equal(R.LEVEL_CAP, 80);
  const w = world(['Ana', 'warrior', [], { level: 70, xp: 0 }]);
  w.game.gainExperience(w.people[0].player, 9000000);
  assert.equal(w.people[0].ch.level, 80);
});

test('each class learns its level 75 skill for 42 gold towers', () => {
  assert.equal(PRICES[75], 4200);
  for (const [cls, god, id] of [
    ['warrior', null, 'sunder'], ['rogue', null, 'riposte'], ['scout', null, 'rapid-fire'], ['mage', null, 'deep-frost'], ['priest', 'ilomadar', 'banish'],
    ['holy warrior', 'ilomadar', 'divine-inspiration'], ['holy warrior', 'krakatal', 'divine-inspiration'], ['holy warrior', 'praxas', 'divine-inspiration'],
  ]) {
    const w = world(['Ana', cls, [], { coins: 4200, god, level: 74 }]);
    const [a] = w.people;
    a.ch.room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 74`);
    a.ch.level = 75;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
    assert.ok(!CLASSES[cls].skills.some(([lv]) => lv > 75));
  }
});

test('Sunder: a landed hit halves the armor for 5 rounds, for everyone', () => {
  const w = world(['Ana', 'warrior', ['sunder']], ['Bor', 'rogue', []]);
  const [a, b] = w.people;
  const m = w.foe({ armourRed: 15, hits: 9000, maxHits: 9000 });
  w.fight(m, a); w.fight(m, b);
  m.target = a.player;
  w.say(a, 'sun');
  assert.match(round(w, a), /You miss/);
  assert.equal(a.ch.stamina, 40, 'a miss costs nothing');
  landing(w);
  a.ch.equipment = { main: { t: 'gear/t75-sword' } };
  b.ch.equipment = { main: { t: 'gear/t75-sword' } };
  const does = (p) => { const was = m.hits; round(w, p); return was - m.hits; };
  a.ch.stamina = 20;
  const [mine, theirs] = [does(a), does(b)];
  assert.ok([14, 15].includes(a.ch.stamina), '6 Stamina (one may have come back)');
  assert.equal(w.combat.armourOf(m), 7);
  assert.equal(theirs - 8, mine, 'the blow that splits it meets all of it; a friend gets the good of it');
  w.say(a, 'sunder');
  a.ch.stamina = 20;
  for (let i = 0; i < 5; i++) { assert.equal(does(a), mine + 8, `round ${i + 1}`); a.ch.hits = a.max; }
  assert.ok(a.ch.stamina >= 20, 'the second waits while the first lasts');
  assert.equal(does(a), mine, 'worn off; split again');
  assert.ok(a.ch.stamina < 20);
  assert.equal(w.combat.armourOf(m), 7);
});

test('Sunder helps spells too, and says when there is no Stamina for it', () => {
  const w = world(['Ana', 'warrior', ['sunder'], { stamina: 6 }], ['Bor', 'mage', ['firebolt']]);
  const [a, b] = w.people;
  const m = w.foe({ armourRed: 15 });
  w.fight(m, a); w.fight(m, b);
  const bolt = () => { const was = m.hits; w.say(b, 'cast firebolt'); round(w, b); return was - m.hits; };
  const before = bolt();
  w.say(a, 'sunder');
  a.ch.stamina = 2;
  landing(w);
  assert.match(round(w, a), /haven't the Stamina for Sunder/);
  assert.equal(w.combat.armourOf(m), 15);
  w.rng.pct = (n) => n >= 100;
  m.effects = { sunder: 3 };
  assert.equal(bolt(), before + 8);
});

test('Riposte: a blow that misses may be answered, 20% of the time', () => {
  const w = world(['Ana', 'rogue', ['riposte']]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a);
  const strike = () => { for (const o of w.people) o.seen.length = 0; w.combat.monsterAttacks(m, a.player); return a.text(); };
  assert.doesNotMatch(strike(), /strike back/);
  // Only the 20% roll comes up: the answer is thrown, and misses.
  w.rng.pct = (n) => n === R.RIPOSTE_PCT;
  assert.match(strike(), /misses you.*You strike back!.*You miss the mine rat with your fists/s);
  // It lands, with the main weapon; never with a bow.
  a.ch.equipment = { main: { t: 'gear/t75-dagger' }, ranged: { t: 'gear/t75-bow' } };
  const rolls = [false, true, true, false];
  w.rng.pct = () => rolls.shift() || false;
  assert.match(strike(), /You strike back!.*with your .*dagger/s);
  assert.ok(m.hits < 900);
  // A strike from hiding still waits for your own turn.
  a.player.fight.opening = true;
  w.rng.pct = (n) => n === R.RIPOSTE_PCT;
  strike();
  assert.equal(a.player.fight.opening, true);
  // Not while knocked down or paralyzed, and a hit isn't a miss.
  a.player.fight.stunned = true;
  assert.doesNotMatch(strike(), /strike back/);
  a.player.fight.stunned = false;
  a.ch.paralysis = { rounds: 2 };
  assert.doesNotMatch(strike(), /strike back/);
  a.ch.paralysis = null;
  w.rng.pct = () => true;
  assert.doesNotMatch(strike(), /strike back/);
});

test('Riposte may finish the foe, and the fight ends cleanly', () => {
  const w = world(['Ana', 'rogue', ['riposte'], { equipment: { main: { t: 'gear/t75-dagger' } } }]);
  const [a] = w.people;
  const m = w.foe({ hits: 1 });
  w.fight(m, a);
  const rolls = [false, false, true, true, false]; // you miss; it misses; strike back; it lands; no crit
  w.rng.pct = () => rolls.shift() || false;
  const said = round(w, a);
  assert.match(said, /strike back!.*dies/s);
  assert.match(said, /The fight is over/);
  assert.equal(a.player.fight, null);
});

test('Rapid fire: half the time, a second arrow at the nearest other foe; bows only', () => {
  const w = world(['Ana', 'scout', ['rapid-fire'], { equipment: { ranged: { t: 'gear/t75-bow' } } }]);
  const [a] = w.people;
  const [m, far, near] = [w.foe(), w.foe(), w.foe()];
  w.fight(m, a, 2);
  a.player.fight.target = m;
  const shoot = () => { m.hits = far.hits = near.hits = 900; for (const x of [m, far, near]) if (a.player.fight.foes.has(x)) a.player.fight.foes.set(x, x === near ? 1 : 2); round(w, a); return [m, far, near].map((x) => x.hits < 900); };
  w.rng.pct = (n) => n >= 50;
  assert.deepEqual(shoot(), [true, false, false], 'nobody else to shoot at');
  w.fight(far, a, 2); w.fight(near, a, 1);
  a.player.fight.target = m;
  assert.deepEqual(shoot(), [true, false, true]);
  assert.match(a.text(), /You loose a second arrow!/);
  w.rng.pct = (n) => n >= 51;
  assert.deepEqual(shoot(), [true, false, false], 'the other half');
  w.rng.pct = (n) => n >= 50;
  a.ch.equipment = { ranged: { t: 'gear/t75-arquebus' } };
  a.ch.inventory = [{ t: 'common/shot', n: 30 }];
  shoot();
  assert.doesNotMatch(a.text(), /second arrow/);
});

test('Deep frost: frost on every foe, none can move closer for 2 rounds, even after a friend', () => {
  const w = world(['Ana', 'mage', ['deep-frost']], ['Bor', 'rogue', []]);
  const [a, b] = w.people;
  const [m, o, c] = [w.foe(), w.foe(), w.foe()];
  for (const x of [m, o]) w.fight(x, a, 2);
  w.fight(c, b, 2); w.fight(c, a, 2);
  c.target = b.player;
  for (const x of [m, o, c]) x.speed = 1;
  w.say(a, 'cast deep frost');
  assert.match(round(w, a), /The cold of the deep ice rolls out/);
  assert.equal(a.ch.power, 28);
  const min = Math.floor(R.spellAtLevel(4, 10, 75).min * R.MAGE_SPELL_MULT * 2);
  for (const x of [m, o, c]) assert.ok(900 - x.hits >= min, 'the dice are doubled');
  // (Ana, with no weapon, walks up to the first; the second stays put.)
  for (let i = 0; i < 2; i++) { a.ch.hits = a.max; assert.match(round(w, a), /struggles against the frost/); }
  assert.equal(a.player.fight.foes.get(o), 1);
  assert.doesNotMatch(round(w, a), /struggles against the frost/);
  assert.match(round(w, b), /struggles against the frost/, 'the one after Bor is held too');
});

test('Deep frost: double against the weak, none against those that resist, which are still held', () => {
  const w = world(['Ana', 'mage', ['deep-frost']]);
  const [a] = w.people;
  const T = w.combat.templates;
  for (const k of ['weak', 'resists']) T[`sim/${k}`] = { ...T['proving-ground/rat'], weak: [], resists: [], [k]: ['frost'] };
  const [m, weak, tough] = [w.foe(), w.foe({ template: 'sim/weak' }), w.foe({ template: 'sim/resists' })];
  for (const x of [m, weak, tough]) w.fight(x, a, 2);
  w.say(a, 'cast deep');
  round(w, a);
  assert.ok(Math.abs((900 - weak.hits) - 2 * (900 - m.hits)) <= 1);
  assert.equal(tough.hits, 900);
  assert.ok(tough.effects.frost > 0);
});

test('Banish: double against the undead; a hit can\'t spoil it; reaches close, not far', () => {
  const w = world(['Ana', 'priest', ['banish'], { god: 'praxas' }]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a, 1);
  const cast = () => { m.hits = 900; a.player.fight.foes.set(m, 0); w.say(a, 'cast banish'); round(w, a); return 900 - m.hits; };
  const plainly = cast();
  assert.equal(a.ch.power, 30);
  m.flags = ['undead'];
  assert.equal(cast(), plainly * 2);
  // Struck while casting, with every spoiling roll coming up.
  Object.assign(m, { attack: 500, min: 10, max: 10 });
  w.rng.pct = () => true;
  cast();
  assert.match(a.text(), /rat \w+ you.*Your Banish strikes/s);
  a.ch.power = 20;
  w.rng.pct = (n) => n >= 100;
  a.player.fight.foes.set(m, 2);
  w.say(a, 'cast banish');
  assert.match(round(w, a), /too far away to banish/);
  assert.equal(a.ch.power, 20);
});

test('haste casts Deep frost and Banish again', () => {
  const w = world(['Ana', 'mage', ['deep-frost']], ['Bor', 'priest', ['banish'], { god: 'praxas' }]);
  for (const [p, cmd, name] of [[w.people[0], 'cast deep', 'Deep frost'], [w.people[1], 'cast banish', 'Banish']]) {
    w.fight(w.foe(), p);
    p.player.effects = { haste: 3 };
    w.say(p, cmd);
    assert.equal(round(w, p).split(`Your ${name} strikes`).length, 3, name);
  }
});

test('holy warriors cast Divine Inspiration: one more blow each round', () => {
  const w = world(['Ana', 'holy warrior', ['divine-inspiration'], { god: 'praxas' }]);
  const [a] = w.people;
  w.fight(w.foe(), a);
  landing(w);
  assert.match(w.say(a, 'cast inspiration'), /Divine strength/);
  assert.equal(round(w, a).match(/You (graze|hit|maul)/g).length, 2);
  assert.equal(a.ch.power, 35);
});

test('tiers 75 and 80: drops carry +7 to a stat, and the shops sell the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier, bonus] of [[74, 70, 6], [75, 75, 7], [80, 80, 7], [90, 80, 7]]) {
    const m = w.foe({ level });
    w.rng.pct = (n) => n > 2 && n !== 15;
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [bonus]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  const list = w.say(a, 'list');
  assert.match(list, /wall-hammered sword/);
  a.ch.level = 80;
  assert.match(w.say(a, 'list'), /giant-wrought sword/);
  const T = w.game.inventory.templates;
  for (const t of [75, 80]) assert.deepEqual(['sword', 'greataxe', 'arquebus'].map((k) => T[`gear/t${t}-${k}`].value), [1300, 3250, 12900]);
  const total = (t, wt) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((n, s) => n + T[`gear/t${t}-${wt}-${s}`].armour, 0);
  assert.deepEqual([75, 80].map((t) => ['heavy', 'medium', 'light', 'cloth'].map((x) => total(t, x))), [[79, 60, 41, 19], [84, 64, 44, 21]]);
});
