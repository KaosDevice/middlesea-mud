// Levels 60 to 70, half A (design/archive/below-draft.md, approved 15 December
// 2026): the cap, tiers 65 and 70, the level 65 skills, and "look" at a huge
// monster.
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
    Object.assign(acc.characters[0], { room: YARD, level: 65, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    const ch = player.character;
    Object.assign(ch, { className, skills, stamina: 40, power: 40, inventory: [], equipment: {}, caster: className === 'priest' ? 'divine' : className === 'mage' ? 'arcane' : null, ...over });
    if (over.hits === undefined) ch.hits = pools(ch).hits;
    return { player, ch, seen, text: () => seen.join('\n'), max: pools(ch).hits };
  });
  const say = (p, cmd) => { for (const o of people) o.seen.length = 0; game.command(p.player, cmd); return p.text(); };
  const foe = (over = {}) => Object.assign(combat.spawn('proving-ground/rat', YARD), { level: 65, hits: 900, maxHits: 900, armourRed: 0, flags: [], ...over });
  const fight = (m, p, band = 0) => combat.engage(p.player, m, band);
  return { ...made, combat, rng, fumbles, people, say, foe, fight };
}

const SHIELD = { off: { t: 'common/kite-shield' } };
// Foes that always hit, for exactly this much.
const HITS = { attack: 500, min: 40, max: 40 };
const round = (w, p) => { for (const o of w.people) o.seen.length = 0; w.combat.round(p.player); return p.text(); };
const landing = (w) => { w.rng.pct = (n) => n >= 60; }; // likely blows land, crits don't

test('a level 60 character goes on past 70 to the cap', () => {
  assert.equal(R.LEVEL_CAP, 100);
  const w = world(['Ana', 'warrior', [], { level: 60, xp: 0 }]);
  w.game.gainExperience(w.people[0].player, 9000000);
  assert.equal(w.people[0].ch.level, R.LEVEL_CAP);
});

test('each class learns its level 65 skill for 33 gold towers; holy warriors by their god', () => {
  assert.equal(PRICES[65], 3300);
  for (const [cls, god, id] of [
    ['warrior', null, 'shield-wall'], ['rogue', null, 'hamstring'], ['scout', null, 'snare'], ['mage', null, 'ward'], ['priest', 'ilomadar', 'healing-circle'],
    ['holy warrior', 'ilomadar', 'bear-the-wound'], ['holy warrior', 'krakatal', 'forgefire'], ['holy warrior', 'praxas', 'verdict'],
  ]) {
    const w = world(['Ana', cls, [], { coins: 3300, god, level: 64 }]);
    const [a] = w.people;
    a.ch.room = Object.entries(w.game.rooms).find(([, r]) => r.trainer === cls)[0];
    w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(!a.ch.skills.includes(id), `${cls} at 64`);
    a.ch.level = 65;
    const said = w.say(a, `learn ${SKILLS[id].name}`);
    assert.ok(a.ch.skills.includes(id), `${cls}: ${said}`);
    assert.equal(a.ch.coins, 0);
  }
});

test('Shield wall: 3 less from every blow for you and your friends, 4 rounds; needs a shield', () => {
  const w = world(['Ana', 'warrior', ['shield-wall'], { equipment: SHIELD }], ['Bor', 'rogue', []], ['Cat', 'rogue', []]);
  const [a, b, c] = w.people;
  const [m, o] = [w.foe(HITS), w.foe(HITS)];
  w.fight(m, a); w.fight(o, b); w.fight(m, b); w.fight(w.foe(), c);
  landing(w);
  const taken = (p) => { p.ch.hits = p.max; round(w, p); return p.max - p.ch.hits; };
  const bare = [taken(a), taken(b)];
  assert.match(w.say(a, 'wal'), /Shield wall: 3 less from every blow, 4 rounds/);
  assert.match(b.text(), /Ana calls you in behind a shield/);
  assert.equal(c.text(), '', 'not someone fighting something else');
  assert.equal(a.ch.stamina, 32);
  for (let i = 0; i < 4; i++) assert.deepEqual([taken(a), taken(b)], bare.map((n) => n - 3), `round ${i + 1}`);
  assert.deepEqual([taken(a), taken(b)], bare);
  a.ch.equipment = {};
  const before = a.ch.stamina;
  assert.match(w.say(a, 'wall'), /need a shield/);
  assert.equal(a.ch.stamina, before);
});

test('Hamstring: a landed blow slows for 4 rounds; one try on each foe', () => {
  const w = world(['Ana', 'rogue', ['hamstring']]);
  const [a] = w.people;
  const [m, o] = [w.foe(HITS), w.foe(HITS)];
  o.target = a.player;
  w.fight(m, a);
  w.say(a, 'ham');
  assert.match(round(w, a), /You miss/);
  assert.equal(a.ch.stamina, 40, 'a miss costs nothing');
  landing(w);
  assert.match(round(w, a), /staggers.*Hamstring/s);
  const lost = [a.text()];
  for (let i = 0; i < 3; i++) { a.ch.hits = a.max; lost.push(round(w, a)); }
  assert.deepEqual(lost.map((t) => /moves sluggishly/.test(t)), [true, false, true, false]);
  assert.match(lost[3], /finds its feet again/);
  a.ch.hits = a.max;
  assert.doesNotMatch(round(w, a), /sluggishly/);
  assert.match(w.say(a, 'hamstring'), /already tried/);
  // Another foe may be tried, and may shrug it off.
  w.fight(o, a);
  a.player.fight.target = o;
  w.say(a, 'hamstring');
  w.fumbles.pct = (n) => n === R.monsterSave(65, 65, false);
  a.ch.hits = a.max;
  assert.match(round(w, a), /keeps its feet/);
  assert.ok(!(o.effects && o.effects.slowed));
  assert.match(w.say(a, 'hamstring'), /already tried/);
});

test('Hamstring leaves a mage free to cast Slow for the rest of the fight', () => {
  const w = world(['Ana', 'mage', ['slow']]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a);
  m.effects = { slowed: { acts: false, rounds: 4 } };
  w.say(a, 'cast slow');
  assert.match(round(w, a), /slows to a crawl/);
  assert.equal(m.effects.slowed.rounds, undefined);
  w.say(a, 'cast slow');
  assert.match(round(w, a), /already slowed/);
});

test('Snare: set before a fight, holds each foe that reaches you, once, for 3 rounds', () => {
  const w = world(['Ana', 'scout', ['snare']]);
  const [a] = w.people;
  assert.match(w.say(a, 'snare'), /knot a snare/);
  assert.equal(a.ch.stamina, 34);
  assert.match(w.say(a, 'snare'), /already have a snare/);
  const [m, o] = [w.foe(HITS), w.foe(HITS)];
  w.combat.ambush(a.player, m); // on sight, from close
  w.fight(o, a, 2);
  o.target = a.player;
  a.player.fight.target = o;
  a.ch.equipment = { ranged: { t: 'gear/t65-bow' } };
  assert.match(round(w, a), /Your snare catches/);
  assert.ok(!a.ch.snareSet, 'sprung');
  const texts = [1, 2, 3].map(() => round(w, a));
  assert.match(texts[0], /Your snare catches/, 'the second foe, when it gets there');
  for (const t of texts) assert.match(t, /strains against the snare/);
  assert.match(texts[2], /breaks free of the snare/);
  assert.equal(a.ch.hits, a.max);
  landing(w);
  round(w, a);
  assert.ok(a.ch.hits < a.max, 'they are loose');
  assert.match(w.say(a, 'snare'), /no time/);
});

test('Snare: a foe may tear through it; unused, it waits for the next fight', () => {
  const w = world(['Ana', 'scout', ['snare']]);
  const [a] = w.people;
  w.say(a, 'snare');
  w.fight(w.foe(), a, 2);
  w.combat.disengage(a.player);
  assert.ok(a.ch.snareSet);
  for (const m of [...w.combat.monsters]) if (m.room === YARD) w.combat.monsters.delete(m);
  const m = w.foe(HITS);
  w.fight(m, a, 1);
  w.fumbles.pct = (n) => n === R.monsterSave(65, 65, false);
  a.ch.equipment = { ranged: { t: 'gear/t65-bow' } };
  assert.match(round(w, a), /tears through your snare/);
  assert.ok(!a.ch.snareSet);
  w.fumbles.pct = () => false;
  landing(w);
  round(w, a);
  assert.ok(a.ch.hits < a.max);
});

test('Ward: soaks half your level from blows, on you or a friend, and takes your round', () => {
  const w = world(['Ana', 'mage', ['ward']], ['Bor', 'rogue', []]);
  const [a, b] = w.people;
  assert.match(w.say(a, 'cast ward'), /middle of a fight/);
  const m = w.foe({ attack: 500, min: 20, max: 20 });
  w.fight(m, a);
  assert.match(w.say(a, 'cast ward bor'), /Bor isn't fighting anyone/);
  landing(w);
  w.say(a, 'cast ward me');
  assert.match(round(w, a), /soaks the next 32 damage.*breaks on your ward/s);
  assert.deepEqual([a.ch.hits, a.ch.power, m.hits], [a.max, 30, 900]);
  assert.match(round(w, a), /takes part of the mine rat's blow.*ward is gone/s);
  assert.equal(a.ch.hits, a.max - 8);
  // On a friend: whoever warded them shares the kill.
  m.target = b.player;
  w.fight(m, b);
  w.say(a, 'cast ward bor');
  round(w, a);
  assert.match(b.text(), /Ana casts Ward on you/);
  round(w, b);
  assert.equal(b.ch.hits, b.max);
  assert.ok(m.healedBy.has('ana'));
  w.combat.disengage(b.player);
  assert.equal(b.player.fight, null, 'and the ward with it');
});

test('a blow soaked whole spoils no spell', () => {
  const w = world(['Ana', 'mage', ['ward', 'firebolt']]);
  const [a] = w.people;
  const m = w.foe({ attack: 500, min: 10, max: 10 });
  w.fight(m, a);
  w.say(a, 'cast ward');
  round(w, a);
  w.rng.pct = () => true;
  w.say(a, 'cast firebolt');
  assert.match(round(w, a), /Your Firebolt strikes/);
});

test('Healing circle: a Mend for everyone fighting beside you, even if the foe falls first', () => {
  const w = world(['Ana', 'priest', ['healing-circle'], { god: 'ilomadar' }], ['Bor', 'warrior', []], ['Cat', 'warrior', []]);
  const [a, b, c] = w.people;
  assert.match(w.say(a, 'cast circle'), /middle of a fight/);
  const m = w.foe({ target: null });
  w.fight(m, b); w.fight(m, a);
  for (const p of [a, b, c]) p.ch.hits = 10;
  w.say(a, 'cast circle');
  const said = round(w, a);
  assert.match(said, /heals you for \d+ Hits.*heals Bor for \d+ Hits/s);
  assert.match(b.text(), /Ana's Healing circle heals you/);
  assert.ok(a.ch.hits > 10 && b.ch.hits === a.ch.hits);
  assert.equal(c.ch.hits, 10, 'Cat isn\'t in this fight');
  assert.equal(a.ch.power, 26);
  assert.ok(m.healedBy.has('ana'));
  // It burns to death before the spell lands.
  m.hits = 1;
  m.target = a.player;
  m.effects = { burn: { rounds: 3, w: { itemLevel: 65 }, by: a.player } };
  b.ch.hits = 10;
  w.say(a, 'cast circle');
  assert.match(round(w, a), /dies.*heals Bor/s);
  assert.ok(b.ch.hits > 10);
});

test('holy warriors cast their god\'s second gift without losing their round', () => {
  const w = world(['Ana', 'holy warrior', ['verdict'], { god: 'praxas' }]);
  const [a] = w.people;
  const m = w.foe();
  w.fight(m, a);
  landing(w);
  assert.match(w.say(a, 'cast verdict'), /pass judgment/);
  round(w, a);
  assert.ok(m.hits < 900, 'the blow still comes');
});

test('tiers 65 and 70: drops carry +6 to a stat, and the shops sell the gear', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  for (const [level, tier, bonus] of [[64, 60, 5], [65, 65, 6], [70, 70, 6], [74, 70, 6]]) {
    const m = w.foe({ level });
    w.rng.pct = (n) => n > 2 && n !== 15;
    const d = w.combat.mastercraftedDrop(m, a.player);
    assert.ok(d.t.startsWith(`gear/t${tier}-`), d.t);
    assert.deepEqual(Object.values(d.b), [bonus]);
  }
  a.ch.room = Object.keys(w.game.rooms).find((id) => id.endsWith('/broznez-smithy'));
  assert.match(w.say(a, 'list'), /warden-cut sword/);
  const T = w.game.inventory.templates;
  assert.deepEqual(['sword', 'greataxe', 'arquebus'].map((k) => T[`gear/t65-${k}`].value), [1150, 2900, 11600]);
  const total = (t, wt) => ['chest', 'legs', 'head', 'hands', 'feet'].reduce((n, s) => n + T[`gear/t${t}-${wt}-${s}`].armour, 0);
  assert.deepEqual([65, 70].map((t) => ['heavy', 'medium', 'light', 'cloth'].map((x) => total(t, x))), [[69, 52, 36, 17], [74, 56, 39, 18]]);
});

test('"look" at a huge monster says it takes a whole party, unless it\'s far above or below you', () => {
  const w = world(['Ana', 'warrior', []]);
  const [a] = w.people;
  const m = w.foe({ flags: ['huge'] });
  for (const level of [53, 60, 65, 69]) { m.level = level; assert.match(w.say(a, 'look rat'), /would be a fight for a whole party/, String(level)); }
  m.level = 75; assert.match(w.say(a, 'look rat'), /madness to fight/);
  m.level = 52; assert.match(w.say(a, 'look rat'), /not worth your time/);
  m.level = 65; m.flags = []; assert.match(w.say(a, 'look rat'), /fair fight/);
});

// The user's picks, "6 rounds, once a fight" for teams (design/archive/boss-slow-draft.md).
test('Slow on a boss: all fight for one, 6 rounds for two or more, and then never again', () => {
  const w = world(['Ana', 'mage', ['slow']], ['Bob', 'warrior', []]);
  const [a, b] = w.people;
  const m = w.foe();
  m.kind = 'named';
  w.fight(m, a);
  w.say(a, 'cast slow');
  assert.match(round(w, a), /every other round for the rest of the fight/);
  for (let i = 0; i < 9; i++) round(w, a);
  assert.ok(m.effects.slowed, 'one on one it lasts');
  w.fight(m, b);
  m.target = a.player;
  for (let i = 0; i < 5; i++) round(w, a);
  assert.ok(m.effects.slowed, 'five rounds with two of them');
  b.seen.length = 0;
  assert.match(round(w, a), /shakes off the Slow\./);
  assert.match(b.seen.join('\n'), /shakes off the Slow\./, 'both are told');
  assert.equal(m.effects.slowed, null);
  const { power } = a.ch;
  w.say(a, 'cast slow');
  assert.match(round(w, a), /won't work again in this fight/);
  assert.equal(a.ch.power, power, 'and it costs nothing');
  for (const p of [a, b]) w.combat.disengage(p.player);
  assert.equal(m.effects.slowOver, false, 'a new fight starts again');
});

test('Slow on anything but a boss lasts the whole fight, however many are fighting it', () => {
  const w = world(['Ana', 'mage', ['slow']], ['Bob', 'warrior', []]);
  const [a, b] = w.people;
  const m = w.foe();
  w.fight(m, a);
  w.fight(m, b);
  m.target = a.player;
  w.say(a, 'cast slow');
  assert.match(round(w, a), /for the rest of the fight/);
  for (let i = 0; i < 12; i++) round(w, a);
  assert.ok(m.effects.slowed);
});

// design/archive/keep-no-priest-draft.md: it carried on before, and the next fight
// began with everything once-a-fight already used.
test('when a friend lands the killing blow your fight ends too, and once-a-fight skills are ready again', () => {
  const w = world(['Ana', 'warrior', ['second-wind']], ['Bea', 'warrior', []]);
  const [a, b] = w.people;
  const first = w.foe();
  w.fight(first, a); w.fight(first, b);
  a.ch.hits = 5;
  w.say(a, 'wind');
  round(w, a);
  assert.ok(a.player.fight.windUsed);
  w.combat.monsterDies(first, b.player);
  a.seen.length = 0;
  w.combat.tick(1);
  assert.equal(a.player.fight, null);
  assert.equal(a.seen.filter((t) => t.includes('The fight is over.')).length, 1);
  w.combat.tick(1);
  assert.equal(a.seen.filter((t) => t.includes('The fight is over.')).length, 1, 'said once');
  w.fight(w.foe(), a);
  a.ch.hits = 5;
  assert.match(w.say(a, 'wind'), /get ready to catch your breath/);
});
