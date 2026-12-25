// The north pass and the white dragon's lair (design/archive/dragon-draft.md,
// approved 22 December 2026): the short cut for level 100, up to ten in the
// lair, her breath, and what she leaves when she gives up.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const P = (id) => `north-pass/${id}`;
const NAMES = ['Ana', 'Bram', 'Cyra', 'Dov', 'Edda', 'Falk', 'Greta', 'Hanno', 'Ilse', 'Jory', 'Katya'];
const ITEMS = ['winters-edge', 'hatchlings-tooth', 'white-bow', 'icicle-staff', 'dragonscale-breastplate', 'dragonscale-coat', 'dragonscale-jerkin', 'frost-white-robe', 'shed-claw', 'road-ring'].map(P);

function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const { game } = made;
  const join = (name, { level = 100, room = P('saddle'), className = 'warrior', god = null } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level, className, god });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    say('prompt off');
    return { player, ch: player.character, seen, say, has: (id) => player.character.inventory.filter((i) => i.t === id).length };
  };
  const kethis = () => [...game.combat.monsters].find((m) => m.template === P('kethis'));
  // Go in together, and stand in front of her.
  const climb = (team) => {
    team[0].say('enter');
    for (const p of team) { game.combat.disengage(p.player); p.ch.room = P('high-shelf'); p.ch.hits = 5000; p.seen.length = 0; }
    return kethis();
  };
  const beat = (team) => { const m = kethis(); for (const p of team) game.combat.sharing.hurt(m, p.player, 1); game.combat.gmKill(team[0].player, m); };
  return { ...made, join, kethis, climb, beat };
}

test('the road joins the Sled Landing to the Frozen Flats, and every way has a way back', () => {
  const { game } = world();
  const { rooms } = game;
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up', in: 'out', out: 'in' };
  const ids = Object.keys(rooms).filter((id) => id.startsWith('north-pass/'));
  assert.equal(ids.length, 9);
  for (const id of ids) for (const [dir, to] of Object.entries(rooms[id].exits)) assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
  assert.equal(rooms['northern-sea/sled-landing'].exits.east, P('lee-shore'));
  assert.equal(rooms['beast-wastes/frozen-flats'].exits.west, P('cracked-edge'));
  assert.equal(game.dungeons.inside(P('saddle')).size, 4);
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('north-pass/')), 'nothing lives on the road');
});

test('level 100 walks through, both ways, while others fight her', () => {
  const w = world();
  w.join('Bram').say('enter alone');
  const ana = w.join('Ana', { room: 'northern-sea/sled-landing' });
  for (let i = 0; i < 6; i++) ana.say('east');
  assert.equal(ana.ch.room, 'beast-wastes/frozen-flats');
  w.game.combat.disengage(ana.player);
  for (let i = 0; i < 6; i++) ana.say('west');
  assert.equal(ana.ch.room, 'northern-sea/sled-landing');
});

test('below level 100 you are turned back at both ends, on foot, sneaking or fleeing', () => {
  const w = world();
  const ana = w.join('Ana', { level: 99, room: P('lee-shore') });
  assert.match(ana.say('east'), /A white shape lifts its head.*\(Only those of level 100 get through here\.\)/s);
  assert.equal(ana.ch.room, P('lee-shore'));
  const rogue = w.join('Bram', { level: 99, room: P('cracked-edge'), className: 'rogue' });
  rogue.ch.skills = ['hide', 'sneak'];
  rogue.player.hidden = true;
  assert.match(rogue.say('sneak west'), /A white shape lifts its head/);
  assert.equal(rogue.ch.room, P('cracked-edge'));
  // Fleeing only ever goes the open way.
  w.game.combat.rng = { pct: () => true, range: (lo) => lo };
  const rat = w.game.combat.spawn('proving-ground/rat', P('cracked-edge'));
  w.game.combat.engage(rogue.player, rat, 0);
  rogue.say('flee');
  assert.equal(rogue.ch.room, 'beast-wastes/frozen-flats');
});

test('ten can go in together, and not eleven; she is made to fit', () => {
  const w = world();
  const team = NAMES.map((n) => w.join(n));
  assert.match(team[0].say('look'), /This is the way into Kethis's lair, for 1 to 10 players of level 100 or more/);
  assert.match(team[0].say('enter'), /There are more than 10 of you here, and at most 10 can go in/);
  team[10].ch.room = P('green-road');
  team[0].say('enter');
  assert.ok(team.slice(0, 10).every((p) => p.ch.room === P('ice-stair')));
  assert.equal(w.kethis().maxHits, Math.round(1248 * 16.55));
  const PCT = [63, 182, 283, 485, 628, 876, 1043, 1300, 1426, 1655];
  const { fits } = w.game.combat.templates[P('kethis')];
  assert.deepEqual(fits.hits, PCT);
  assert.equal(fits.damage.length, 10);
  const solo = world();
  solo.join('Ana').say('enter alone');
  assert.equal(solo.kethis().maxHits, Math.round(1248 * 0.63));
});

test('the other dungeons still take four', () => {
  const w = world();
  const team = NAMES.slice(0, 5).map((n) => w.join(n, { room: 'keep/inlet-path' }));
  assert.match(team[0].say('enter'), /There are more than 4 of you here/);
});

test('her breath hits everyone fighting her every fourth round, whoever she is after', () => {
  const w = world();
  const team = [w.join('Ana'), w.join('Bram')];
  const m = w.climb(team);
  for (const p of team) { w.game.combat.engage(p.player, m, 0); p.player.fight.foes.set(m, 0); }
  m.target = team[0].player;
  w.game.combat.fumbles = { pct: () => false, range: (lo) => lo }; // no Health roll made, the least damage
  const { combat } = w.game;
  const bram = team[1];
  const before = bram.ch.hits;
  for (const n of [1, 2, 3]) { bram.player.fight.rounds = n; combat.breath(bram.player); }
  assert.equal(bram.ch.hits, before);
  bram.player.fight.rounds = 4;
  combat.breath(bram.player);
  assert.equal(before - bram.ch.hits, 38, 'half of 76');
  assert.match(bram.seen.join('\n'), /Kethis breathes out, and the frost goes over everyone/);
  // A Health roll halves it; Sanctuary keeps it off.
  combat.fumbles = { pct: () => true, range: (lo) => lo };
  combat.breath(bram.player);
  assert.equal(before - bram.ch.hits, 38 + 19);
  bram.player.fight.sanct = {};
  combat.breath(bram.player);
  assert.equal(before - bram.ch.hits, 38 + 19);
  // It can kill, and you wake at the way in.
  bram.player.fight.sanct = null;
  bram.ch.hits = 5;
  combat.breath(bram.player);
  assert.equal(bram.ch.room, P('saddle'));
});

test('frostbite: each breath lowers what any healing can reach, until the fight ends', () => {
  const w = world();
  const ana = w.join('Ana', { className: 'warrior' });
  const bram = w.join('Bram', { className: 'priest' });
  const m = w.climb([ana, bram]);
  for (const p of [ana, bram]) { w.game.combat.engage(p.player, m, 0); p.player.fight.foes.set(m, 0); }
  const { combat, skills } = w.game;
  combat.fumbles = { pct: () => false, range: (lo) => lo };
  const full = skills.mostHits(ana.player);
  const cap = (n) => Math.floor((full * (100 - 15 * n)) / 100);
  ana.ch.hits = full;
  ana.player.fight.rounds = 4;
  combat.breath(ana.player);
  assert.equal(ana.ch.hits, full - 38);
  assert.match(ana.seen.join('\n'), new RegExp(`you can't be healed above ${cap(1)} Hits`));
  ana.ch.hits = 60; // so that dying isn't in question
  combat.breath(ana.player);
  assert.equal(skills.mostHits(ana.player), cap(2));
  assert.equal(skills.mostHits(bram.player), skills.mostHits({ character: bram.ch }), 'only whoever was hit');
  // Mend, Renewal, a potion, Second wind and Bear the wound all stop there.
  const [POTION, draught] = Object.entries(w.game.inventory.templates).find(([, i]) => i.kind === 'potion' && i.heals > 5);
  draught.keywords = ['healing'];
  const healers = {
    mend: () => skills.heal(ana.player, bram.ch),
    renewal: () => { ana.player.effects = { renew: { by: bram.player, heal: 9, rounds: 5 } }; skills.renew(ana.player); },
    potion: () => { ana.player.fight.skipNext = false; ana.ch.inventory = [{ t: POTION }]; ana.say('drink healing'); },
    wind: () => skills.takeTurn(ana.player, { id: 'second-wind' }),
    bear: () => { bram.ch.skills = ['bear-the-wound']; bram.ch.power = 50; bram.player.bearAgain = 0; combat.rng = { pct: () => true, range: (lo) => lo }; skills.bear(bram.player, 'ana'); },
  };
  ana.ch.stamina = 100;
  for (const [name, heal] of Object.entries(healers)) {
    ana.ch.hits = cap(2) - 2;
    heal();
    assert.equal(ana.ch.hits, cap(2), name);
  }
  // Healing never takes Hits away, and a potion isn't wasted.
  ana.ch.hits = cap(2) + 5;
  skills.heal(ana.player, bram.ch);
  assert.equal(ana.ch.hits, cap(2) + 5);
  ana.player.fight.skipNext = false;
  healers.potion();
  assert.equal(ana.ch.inventory.length, 1);
  assert.match(ana.seen.at(-1), /You are frostbitten, and can't be healed any higher until this fight ends/);
  // Over when the fight is.
  combat.disengage(ana.player);
  assert.equal(skills.mostHits(ana.player), full);
});

test('fall or flee, and she keeps you out until that fight is over', () => {
  const w = world();
  const team = [w.join('Ana'), w.join('Bram')];
  const [ana, bram] = team;
  const m = w.climb(team);
  const { combat } = w.game;
  const fight = (p) => { combat.engage(p.player, m, 0); p.player.fight.foes.set(m, 0); };
  team.forEach(fight);
  m.hits -= 100;
  bram.ch.hits = 0;
  combat.falls(bram.player, m);
  assert.equal(bram.ch.room, P('saddle'));
  bram.ch.room = P('shedding-floor');
  assert.match(bram.say('up'), /You've had your turn/);
  assert.equal(bram.ch.room, P('shedding-floor'));
  // Ana leaves the fight too: it's over, she heals, and both may go back.
  combat.leftFight(ana.player);
  combat.disengage(ana.player);
  assert.equal(m.hits, m.maxHits);
  bram.say('up');
  assert.equal(bram.ch.room, P('high-shelf'));
  // Fleeing counts, and once she's beaten the way is open for your share.
  team.forEach(fight);
  combat.rng = { pct: () => true, range: (lo) => lo };
  bram.player.fight.stunned = false;
  bram.say('flee');
  assert.equal(bram.ch.room, P('shedding-floor'));
  assert.match(bram.say('up'), /You've had your turn/);
  combat.gmKill(ana.player, m);
  bram.say('up');
  assert.equal(bram.ch.room, P('high-shelf'));
});

test('every named foe in the three dungeons keeps you out the same way', () => {
  const w = world();
  const shut = Object.values(w.game.combat.templates).filter((t) => t.kind === 'named' && /^(hill-fort|ruin|keep|north-pass)\//.test(t.id) && t.lair);
  assert.equal(shut.length, 13);
  for (const t of shut) assert.ok(t.shuts, t.id);
  // Grell: Bram falls while Ana fights on.
  const team = ['Ana', 'Bram'].map((n) => w.join(n, { room: 'hill-fort/fort-path' }));
  const [ana, bram] = team;
  ana.say('enter');
  const grell = [...w.game.combat.monsters].find((m) => m.template === 'hill-fort/grell');
  for (const p of team) { p.ch.room = 'hill-fort/grells-hall'; w.game.combat.engage(p.player, grell, 0); }
  bram.ch.hits = 0;
  w.game.combat.falls(bram.player, grell);
  assert.equal(bram.ch.room, 'hill-fort/fort-path');
  bram.ch.room = 'hill-fort/upper-yard';
  assert.match(bram.say('north'), /"You've been," says Grell.*\(You can't go back in until this fight is over\.\)/s);
  assert.equal(bram.ch.room, 'hill-fort/upper-yard');
  assert.ok(ana.player.fight);
});

test('beaten, she gives up: a heap instead of a corpse, and one thing each, for your class first', () => {
  const w = world();
  const team = [w.join('Ana'), w.join('Bram', { className: 'mage' }), w.join('Cyra', { className: 'priest', god: 'ilomadar' })];
  w.climb(team);
  w.beat(team);
  assert.match(team[1].seen.join('\n'), /Kethis is beaten\.[\s\S]*Take something and go home[\s\S]*Yours, from the heap of green gold: /);
  assert.doesNotMatch(team[1].seen.join('\n'), /dies/);
  assert.match(team[0].say('look'), /The heap of green gold lies here\./);
  const FOR = [['winters-edge', 'dragonscale-breastplate', 'shed-claw', 'road-ring'], ['icicle-staff', 'frost-white-robe', 'shed-claw', 'road-ring'], ['dragonscale-coat', 'shed-claw', 'road-ring']];
  team.forEach((p, i) => {
    assert.match(p.say(i ? 'loot' : 'loot heap'), /You take .* from the heap of green gold\./);
    const got = ITEMS.filter((id) => p.has(id));
    assert.equal(got.length, 1);
    assert.ok(FOR[i].map(P).includes(got[0]), `${p.ch.className}: ${got[0]}`);
    assert.ok(p.ch.coins > 0);
  });
});

test('never the same thing twice: ten wins make a full set, then only coins', () => {
  const w = world();
  const ana = w.join('Ana');
  for (let i = 1; i <= 11; i++) {
    w.climb([ana]);
    w.beat([ana]);
    ana.say('loot');
    assert.equal(ITEMS.filter((id) => ana.has(id) === 1).length, Math.min(i, 10));
    if (i === 4) for (const id of ['winters-edge', 'dragonscale-breastplate', 'shed-claw', 'road-ring']) assert.equal(ana.has(P(id)), 1, `a warrior has ${id} after four wins`);
    ana.ch.room = P('saddle');
    w.game.dungeons.reset(P('saddle'));
    w.game.dungeons.visits.clear();
  }
});

test('a holy warrior whose god forbids swords is not given one first', () => {
  const w = world();
  const ana = w.join('Ana', { className: 'holy warrior', god: 'ilomadar' });
  w.climb([ana]);
  w.beat([ana]);
  ana.say('loot');
  assert.equal(ana.has(P('winters-edge')), 0);
});

test('someone who fell in the fight has theirs kept for them, and nobody else can take it', () => {
  const w = world();
  const [ana, bram] = [w.join('Ana'), w.join('Bram', { className: 'scout' })];
  const m = w.climb([ana, bram]);
  w.game.combat.sharing.hurt(m, bram.player, 5);
  bram.ch.room = P('saddle'); // fallen
  w.beat([ana]);
  assert.match(bram.seen.join('\n'), /Kethis is beaten\. Yours, from the heap of green gold: .*\(Go back up and "loot" within 5 minutes\.\)/);
  assert.match(ana.say('loot'), /What's left is set aside for Bram/);
  bram.ch.room = P('high-shelf');
  bram.say('loot');
  assert.equal(ITEMS.filter((id) => bram.has(id)).length, 1);
});

test('all ten items are level 100, rare and unique', () => {
  const { game } = world();
  const { templates } = game.inventory;
  assert.deepEqual(game.combat.templates[P('kethis')].gives.map((g) => g.item), ITEMS);
  for (const id of ITEMS) {
    const t = templates[id];
    assert.deepEqual([t.level, t.quality, t.unique], [100, 'rare', true], id);
    if (t.kind === 'weapon') assert.equal(t.effect, 'frost', id);
    else assert.deepEqual(Object.values(t.bonus), [9], id);
  }
});

test('no quest leads there', () => {
  assert.ok(!JSON.stringify(require('../server/quest-script').quests).includes('north-pass/'));
});

test('mistakes in the new lines are caught', () => {
  const area = (room, monster) => `area: x
room: a
name: A
${room}
exits: in=b
description:
  A.
room: b
name: B
exits: out=a
description:
  B.
monster: m
name: a thing
level: 5
${monster}
description:
  M.
item: ring
name: a ring
kind: armour
slot: finger
armour: 0
description:
  A ring.
`;
  const said = (room, monster) => buildWorld({ 'x.txt': area(room, monster) }, null).errors.map((e) => e.msg).join('\n');
  const TEN = 'dungeon: in | level 5 | the hole | up to 10';
  assert.match(said(TEN, 'lair: b\nfits: hits 1% 2% 3% 4%'), /has 4 values in "fits:", but its dungeon takes up to 10/);
  assert.match(said('pass: north | level 5 | No.', 'lair: b'), /there is no exit that way/);
  assert.match(said('pass: in | No.', ''), /Write a pass like/);
  assert.match(said(TEN, 'lair: b\nbreathes: often'), /Write "breathes:/);
  assert.match(said(TEN, 'lair: b\nhoard: the heap'), /needs the flag "yields"/);
  assert.match(said(TEN, 'lair: b\nflags: yields\ngives: ring'), /must be "unique: yes"/);
  assert.match(said(TEN, 'lair: b\nflags: yields\nhoard: the heap\ngives: ring = baker'), /Can't read gives/);
});
