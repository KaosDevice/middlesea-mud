// The dungeon bosses' own pieces ("prizes:"; design/archive/dungeon-loot-draft.md,
// approved 23 December 2026): everyone who shared the kill rolls for
// themselves, and only gets a piece for their class that they don't have yet.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { pools, effectiveStats } = require('../server/characters');

const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const WAYS = { 'hill-fort': 'fort-path', ruin: 'ice-track', keep: 'inlet-path' };
const LEVELS = { 'hill-fort': 25, ruin: 50, keep: 75 };
const EVERYONE = ['warrior', 'rogue', 'scout', 'mage', 'priest', 'holy warrior'];
// Who drops what, for whom, as approved.
const PRIZES = {
  'hill-fort/tovik': [35, { 'gate-staff': ['mage'], 'bar-gloves': ['warrior', 'holy warrior'] }],
  'hill-fort/yeva': [35, { 'dog-hair-coat': ['rogue', 'scout'], 'red-scarf': ['priest', 'holy warrior'] }],
  'hill-fort/grell': [50, { 'grells-book': ['mage'], 'grells-ring': EVERYONE }],
  'ruin/slave-master': [35, { 'skorvugs-keys': ['priest', 'holy warrior'] }],
  'ruin/walrus': [35, { 'barrel-strap': ['warrior', 'holy warrior'] }],
  'ruin/gunner': [35, { 'gunners-rammer': ['mage'], 'gunners-gloves': ['rogue', 'scout', 'priest'] }],
  'ruin/captain': [50, { 'krazhuls-loan': ['mage'], 'captains-call': ['warrior', 'rogue', 'scout', 'holy warrior'] }],
  'keep/mugg': [35, { 'goat-bell': EVERYONE }],
  'keep/drosa': [35, { 'drosas-boots': ['warrior', 'holy warrior'] }],
  'keep/radko': [35, { 'climbing-leathers': ['rogue', 'scout'] }],
  'keep/vigmar': [50, { 'vigmars-gate-key': ['mage'], 'chair-blanket': ['priest', 'holy warrior'] }],
};

// luck: what each prize roll gives, in order (then yes). Other rolls fail.
function world() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const dice = { luck: [], asked: [], pct(n) { this.asked.push(n); return this.prize ? (this.luck.length ? this.luck.shift() : true) : false; }, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng: dice });
  const { game } = made;
  const { combat } = game;
  const real = combat.prizesFor.bind(combat);
  combat.prizesFor = (...a) => { dice.prize = true; try { return real(...a); } finally { dice.prize = false; } };
  const join = (name, className, level, god = null) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
    Object.assign(acc.characters[0], { room: 'proving-ground/yard', level, className, god, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const ch = player.character;
    ch.hits = pools(ch).hits;
    return { name, player, ch, seen, say: (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); },
      has: (id) => ch.inventory.filter((i) => i.t === id).length };
  };
  // The team kills this boss, all of them having hurt it.
  const beat = (id, team, hurt = team) => {
    const area = id.split('/')[0];
    const wayIn = `${area}/${WAYS[area]}`;
    if (game.dungeons.claims.size) game.dungeons.reset(wayIn);
    for (const p of team) { p.player.fight = null; p.ch.room = wayIn; }
    game.dungeons.start(wayIn, team.map((p) => p.name));
    const boss = [...combat.monsters].find((m) => m.template === id && m.dungeon);
    for (const p of team) { p.ch.room = boss.room; p.seen.length = 0; }
    for (const p of hurt) combat.sharing.hurt(boss, p.player, 5);
    combat.monsterDies(boss, hurt[0].player);
    return combat.corpses.get(boss.room)[0];
  };
  return { ...made, combat, dice, join, beat };
}

test('every boss of the three dungeons has the approved pieces, and Asta has none', () => {
  const { combat } = world();
  for (const [id, [chance, items]] of Object.entries(PRIZES)) {
    const area = id.split('/')[0];
    const { prizes, loot } = combat.templates[id];
    assert.deepEqual(loot, [], id);
    assert.equal(prizes.chance, chance, id);
    assert.deepEqual(Object.fromEntries(prizes.items.map((g) => [g.item, g.classes || EVERYONE])), Object.fromEntries(Object.entries(items).map(([k, v]) => [`${area}/${k}`, v])), id);
  }
  assert.equal(combat.templates['keep/asta'].prizes, null);
  const bosses = Object.values(combat.templates).filter((t) => WAYS[t.area] && t.kind === 'named').map((t) => t.id).sort();
  assert.deepEqual(bosses, [...Object.keys(PRIZES), 'keep/asta'].sort());
});

test('all are rare, unique, of the dungeon\'s level, and wearable by those they are for; Dexterity never over 2', () => {
  const w = world();
  const I = require('../server/items');
  for (const [id, [, items]] of Object.entries(PRIZES)) {
    const area = id.split('/')[0];
    for (const [item, classes] of Object.entries(items)) {
      const t = w.game.inventory.templates[`${area}/${item}`];
      assert.deepEqual([t.quality, t.unique, t.level], ['rare', true, LEVELS[area]], item);
      for (const c of classes) assert.ok(I.mayWearWeight(c, t.weight), `${c}: ${item}`);
      assert.ok(!(t.bonus.dex > 2), item);
      if (t.kind === 'weapon') assert.ok(t.effect, item);
      else assert.deepEqual(Object.values(t.bonus).sort((a, b) => b - a), { 25: [3, 1], 50: [4, 2], 75: [7, 3] }[t.level].map((n, i) => (i && t.bonus.dex ? t.bonus.dex : n)), item);
    }
  }
  // Every class has two or three in each dungeon.
  for (const area of Object.keys(WAYS)) for (const c of EVERYONE) {
    const n = Object.entries(PRIZES).filter(([id]) => id.startsWith(`${area}/`)).flatMap(([, [, items]]) => Object.values(items)).filter((l) => l.includes(c)).length;
    assert.ok(n === 2 || n === 3, `${area}, ${c}: ${n}`);
  }
});

test('each of a group rolls for themselves, and gets a piece for their class', () => {
  const w = world();
  const team = [w.join('Ana', 'warrior', 25), w.join('Bram', 'mage', 25), w.join('Cyra', 'priest', 25, 'ilomadar'), w.join('Dov', 'rogue', 25)];
  w.dice.asked.length = 0;
  w.beat('hill-fort/tovik', team);
  assert.equal(w.dice.asked.filter((n) => n === 35).length, 4);
  assert.match(team[0].seen.join('\n'), /Yours: .*Tovik's bar gloves/);
  for (const p of team) p.say('loot');
  assert.deepEqual(team.map((p) => [p.has('hill-fort/bar-gloves'), p.has('hill-fort/gate-staff')]), [[1, 0], [0, 1], [0, 0], [0, 0]]);
  // The ring is for anyone: all four win one at once.
  w.beat('hill-fort/grell', team);
  for (const p of team) p.say('loot');
  assert.deepEqual(team.map((p) => p.has('hill-fort/grells-ring') + p.has('hill-fort/grells-book')), [1, 1, 1, 1]);
});

test('one player\'s luck is not another\'s', () => {
  const w = world();
  const team = [w.join('Ana', 'warrior', 75), w.join('Bram', 'mage', 75)];
  w.dice.luck = [false, true];
  w.beat('keep/mugg', team);
  for (const p of team) p.say('loot');
  assert.deepEqual(team.map((p) => p.has('keep/goat-bell')), [0, 1]);
});

test('never one you already have, worn or carried, and then nothing', () => {
  const w = world();
  const ana = w.join('Ana', 'mage', 25);
  for (let i = 1; i <= 4; i++) {
    w.beat('hill-fort/grell', [ana]);
    ana.say('loot');
    if (i === 1) ana.say('wear book');
  }
  const mine = [...ana.ch.inventory, ...Object.values(ana.ch.equipment)].filter((i) => /grells-(ring|book)/.test(i.t)).map((i) => i.t).sort();
  assert.deepEqual(mine, ['hill-fort/grells-book', 'hill-fort/grells-ring']);
});

test('someone who only watched rolls for nothing, and gets nothing', () => {
  const w = world();
  const [ana, bram] = [w.join('Ana', 'warrior', 75), w.join('Bram', 'warrior', 75)];
  const corpse = w.beat('keep/drosa', [ana, bram], [ana]);
  assert.equal(corpse.items.filter((i) => i.t === 'keep/drosas-boots').length, 1);
  ana.say('loot');
  assert.deepEqual([ana.has('keep/drosas-boots'), bram.has('keep/drosas-boots')], [1, 0]);
});

test('the walrus leaves his strap but no coins, and the last bosses still leave something mastercrafted', () => {
  const w = world();
  const ana = w.join('Ana', 'warrior', 50);
  const barrel = w.beat('ruin/walrus', [ana]);
  assert.equal(barrel.coins, 0);
  assert.deepEqual(barrel.items.map((i) => i.t), ['ruin/barrel-strap']);
  const captain = w.beat('ruin/captain', [ana]);
  assert.equal(captain.items.filter((i) => i.q === 'mastercrafted').length, 1);
  assert.equal(captain.items.filter((i) => i.t === 'ruin/captains-call').length, 1);
});

test('a piece worn gives both bonuses, and says so', () => {
  const w = world();
  const ana = w.join('Ana', 'warrior', 50);
  const before = effectiveStats(ana.ch);
  w.beat('ruin/captain', [ana]);
  ana.say('loot');
  assert.match(ana.say('examine call'), /\+4 Strength, \+2 Dexterity/);
  ana.say('wear call');
  const after = effectiveStats(ana.ch);
  assert.deepEqual([after.str - before.str, after.dex - before.dex], [4, 2]);
});

test('the area checker catches mistakes in "prizes:"', () => {
  const area = (line, flags = '') => `area: x
name: X
room: a
name: A
exits: in=b
dungeon: in | level 5 | the hole
description:
  A.
room: b
name: B
exits: out=a
description:
  B.
monster: m
name: M
level: 5
lair: b
${flags}${line}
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
  const said = (...a) => buildWorld({ 'x.txt': area(...a) }, null).errors.map((e) => e.msg).join('\n');
  assert.match(said('prizes: ring'), /Write "prizes: 35% \|/);
  assert.match(said('prizes: 101% | ring'), /Write "prizes: 35% \|/);
  assert.match(said('prizes: 35% | ring = baker'), /Can't read prizes/);
  assert.match(said('prizes: 35% | hat'), /has the prize "hat", which isn't an item/);
  assert.match(said('prizes: 35% | ring'), /must be "unique: yes"/);
  assert.match(said('prizes: 35% | ring', 'flags: yields\n'), /gives up instead of dying/);
});
