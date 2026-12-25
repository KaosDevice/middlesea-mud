// The shared dungeon rules (design/archive/hill-fort-draft.md, section 4, approved 22
// December 2026; server/dungeon.js), on a small made-up dungeon: who goes in,
// monsters that fit the number of players, the reset, idling, the hour
// between visits, death, and what a boss pays.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld } = require('../server/areas');
const R = require('../server/combat-rules');
const { EMPTY, IDLE_MS, BETWEEN_MS } = require('../server/dungeon');

const REAL_AREAS = path.join(__dirname, '..', 'areas');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const NOBODY_HITS = { pct: () => false, range: (lo) => lo };

const AREA = `area: dun
name: The Test Dungeon

room: path
name: The Path
light: sunlit
dungeon: in | level 23 | the test fort
exits: in=gate, south=field
description:
  A path.

room: field
name: The Field
light: sunlit
exits: north=path
description:
  A field.

room: gate
name: The Gate
light: sunlit
exits: out=path, north=yard
description:
  A gate.

room: yard
name: The Yard
light: sunlit
each: thug | levels 22-24
exits: south=gate, north=hall
description:
  A yard.

room: hall
name: The Hall
light: sunlit
exits: south=yard
description:
  A hall.

monster: thug
name: a thug
level: 23
description:
  A thug.

monster: chief
name: the chief
level: 25
kind: named
lair: hall
fits: hits 45% 100% 170% 300% | damage 70% 90% 100% 100%
description:
  The chief.

monster: bear
name: a bear
level: 24
flags: animal
lair: hall
fits: levels 18 22 24 24 | kinds ordinary ordinary ordinary tough
description:
  A bear.
`;

// One folder with the real areas and the test dungeon in it.
function areasWith(text) {
  const dir = tempDir();
  for (const f of fs.readdirSync(REAL_AREAS)) fs.copyFileSync(path.join(REAL_AREAS, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'dun.txt'), text);
  return dir;
}
const AREAS = areasWith(AREA);
const D = (id) => `dun/${id}`;

function world({ areasDir = AREAS } = {}) {
  const time = { ms: Date.parse('2026-12-22T12:00:00Z') };
  const made = createServer({ dataDir: tempDir(), areasDir, log: () => {}, rng: NOBODY_HITS, clock: () => new Date(time.ms) });
  const { game } = made;
  const join = (name, { level = 25, room = D('path'), gm = false } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    if (gm) acc.gm = true;
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level });
    const seen = [];
    const enter = () => game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const p = { ch: acc.characters[0], seen, player: enter(), heard: () => seen.join('\n') };
    p.say = (cmd) => { seen.length = 0; game.command(p.player, cmd); return seen.join('\n'); };
    p.back = () => { p.player = enter(); };
    p.say('prompt off');
    seen.length = 0;
    return p;
  };
  // Time passes for the game's seconds and the clock together.
  const pass = (seconds) => { for (let i = 0; i < seconds; i += 5) { time.ms += 5000; game.tick(5); } };
  const inside = () => [...game.combat.monsters].filter((m) => m.dungeon === D('path'));
  const one = (word) => inside().find((m) => m.name.includes(word));
  return { ...made, time, join, pass, inside, one };
}
const names = ['Ana', 'Bram', 'Cyra', 'Dov', 'Edda'];

test('nothing is inside until someone goes in; the way in says how', () => {
  const w = world();
  assert.equal(w.inside().length, 0);
  const ana = w.join('Ana');
  assert.match(ana.say('look'), /way into the test fort, for 1 to 4 players of level 23 or more\. Type "enter"/);
  assert.deepEqual([...w.game.dungeons.inside(D('path'))].sort(), ['gate', 'hall', 'yard'].map(D));
});

test('too low a level stays out, alone or with friends', () => {
  const w = world();
  const low = w.join('Ana', { level: 22 });
  const bram = w.join('Bram');
  assert.match(low.say('enter'), /The test fort is too dangerous for you yet\. Come back at level 23\./);
  assert.match(bram.say('enter Ana'), /Ana can't go in yet\./);
  bram.say('enter');
  assert.equal(bram.ch.room, D('gate'));
  assert.equal(low.ch.room, D('path'));
  assert.match(low.say('enter'), /Others are in the test fort now/);
  assert.match(low.say('look'), /Others are in the test fort now\./);
});

test('"enter" takes everyone, up to 4; the monsters fit how many went in', () => {
  const base = R.monsterStats(25, 'named');
  const want = { 1: [45, 70, 18, 'ordinary'], 2: [100, 90, 22, 'ordinary'], 3: [170, 100, 24, 'ordinary'], 4: [300, 100, 24, 'tough'] };
  for (const n of [1, 2, 3, 4]) {
    const w = world();
    const team = names.slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    for (const p of team) assert.equal(p.ch.room, D('gate'), `${n} go in`);
    const [hits, damage, bearLevel, bearKind] = want[n];
    const chief = w.one('chief');
    assert.equal(chief.maxHits, Math.round((base.maxHits * hits) / 100));
    assert.equal(chief.hits, chief.maxHits);
    assert.deepEqual([chief.min, chief.max], [base.min, base.max].map((x) => Math.floor((x * damage) / 100)));
    const bear = w.one('bear');
    assert.deepEqual([bear.level, bear.kind], [bearLevel, bearKind]);
    assert.equal(bear.maxHits, R.monsterStats(bearLevel, bearKind).maxHits);
    const thugs = w.inside().filter((m) => m.name === 'a thug');
    assert.equal(thugs.length, n);
    assert.ok(thugs.every((m) => m.room === D('yard') && m.level >= 22 && m.level <= 24));
  }
});

test('five at the way in: you choose who; "alone"; a name that isn\'t there', () => {
  const w = world();
  const [ana, bram, cyra, dov, edda] = names.map((x) => w.join(x));
  assert.match(ana.say('enter'), /more than 4 of you here/);
  assert.match(ana.say('enter Bram, Cyra, Dov, Edda'), /At most 4 of you can go in, you included\./);
  assert.match(ana.say('enter Zed'), /You don't see "Zed" here\./);
  assert.equal(w.game.dungeons.claims.size, 0);
  assert.match(ana.say('enter bram and Cyra'), /You lead the way into the test fort, with Bram and Cyra\./);
  assert.deepEqual([ana, bram, cyra, dov, edda].map((p) => p.ch.room), ['gate', 'gate', 'gate', 'path', 'path'].map(D));
  assert.match(dov.heard(), /Ana goes into the test fort with Bram and Cyra\./);

  const w2 = world();
  const [a, b] = names.map((x) => w2.join(x));
  a.say('enter alone');
  assert.deepEqual([a.ch.room, b.ch.room], [D('gate'), D('path')]);
  assert.equal(w2.inside().filter((m) => m.name === 'a thug').length, 1);
});

test('the group walks in and out; nobody else does; the size stays; the dead stay dead', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  ana.say('enter');
  const cyra = w.join('Cyra');
  assert.match(cyra.say('enter'), /Others are in the test fort now/);
  assert.match(cyra.say('in'), /Others are in/);
  assert.equal(cyra.ch.room, D('path'));
  w.game.combat.monsters.delete(w.one('bear'));
  bram.say('out');
  assert.equal(bram.ch.room, D('path'));
  assert.match(bram.say('look'), /You can still go back into the test fort/);
  bram.say('enter');
  assert.equal(bram.ch.room, D('gate'));
  assert.equal(w.one('bear'), undefined);
  assert.equal(w.one('chief').maxHits, R.monsterStats(25, 'named').maxHits);
});

test('it resets 5 minutes after the last one leaves, and not before; things left inside are put out', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.pass(EMPTY * 2); // somebody is inside
  ana.say('look'); // still awake
  assert.equal(w.game.dungeons.claims.size, 1);
  w.game.inventory.floor.set(D('gate'), [{ t: 'common/sword' }]);
  ana.say('out');
  w.pass(EMPTY - 10);
  assert.equal(w.game.dungeons.claims.size, 1);
  w.pass(15);
  assert.equal(w.game.dungeons.claims.size, 0);
  assert.equal(w.inside().length, 0);
  assert.ok(!w.game.inventory.floor.has(D('gate')));
  assert.ok(w.game.inventory.floor.get(D('path')).some((i) => i.t === 'common/sword'));
});

test('an hour between fresh visits, for each character; not for GMs', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.say('out');
  w.pass(EMPTY + 5);
  assert.match(ana.say('enter'), /less than an hour ago\. You can go in again in 55 minutes\./);
  const bram = w.join('Bram');
  assert.match(bram.say('enter Ana'), /Ana can't go in yet\./);
  bram.say('enter'); // Ana is left outside
  assert.deepEqual([bram.ch.room, ana.ch.room], [D('gate'), D('path')]);
  bram.say('out');
  w.time.ms += BETWEEN_MS;
  w.pass(EMPTY + 5);
  ana.say('enter');
  assert.equal(ana.ch.room, D('gate'));

  const w2 = world();
  const gm = w2.join('Ana', { gm: true, level: 1 });
  gm.say('enter');
  gm.say('out');
  w2.pass(EMPTY + 5);
  gm.say('enter');
  assert.equal(gm.ch.room, D('gate'));
});

test('a group that types nothing for 15 minutes is put out, but not while one is awake or fighting', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  ana.say('enter');
  w.pass(IDLE_MS / 1000 - 60);
  bram.say('look');
  w.pass(120);
  assert.equal(ana.ch.room, D('gate'), 'Bram is awake');
  ana.say('north');
  ana.say('kill thug');
  w.pass(IDLE_MS / 1000 + 60);
  assert.equal(ana.ch.room, D('yard'), 'Ana is fighting');
  w.game.combat.disengage(ana.player);
  w.game.combat.disengage(bram.player);
  w.pass(10);
  assert.deepEqual([ana.ch.room, bram.ch.room], [D('path'), D('path')]);
  assert.match(ana.heard(), /After standing about for so long, you go back outside\./);
  w.pass(EMPTY + 5);
  assert.equal(w.game.dungeons.claims.size, 0);
});

test('dying inside: back at the way in with everything you carried, half experience, and in again', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.say('north');
  Object.assign(ana.ch, { coins: 77, inventory: [{ t: 'common/sword' }] });
  w.game.death.dies(ana.player, w.one('thug'));
  assert.equal(ana.ch.room, D('path'));
  assert.equal(ana.ch.coins, 77);
  assert.deepEqual(ana.ch.inventory, [{ t: 'common/sword' }]);
  assert.equal((ana.ch.corpses || []).length, 0);
  assert.ok(w.game.death.penaltyLeft(ana.ch) > 0);
  assert.match(ana.heard(), /You wake outside the test fort/);
  ana.say('enter');
  assert.equal(ana.ch.room, D('gate'));
});

test('logging out: back in the same place while the visit lasts, at the way in after it', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.leave(ana.player);
  w.pass(60);
  ana.back();
  assert.equal(ana.ch.room, D('gate'));
  w.game.leave(ana.player);
  w.pass(EMPTY + 5);
  assert.equal(w.game.dungeons.claims.size, 0);
  ana.back();
  assert.equal(ana.ch.room, D('path'));
});

test('the monsters of a room fight together, spread over the players there', () => {
  const w = world();
  const team = names.slice(0, 4).map((x) => w.join(x));
  team[0].say('enter');
  for (const p of team) p.say('north');
  assert.ok(team.every((p) => !p.player.fight), 'they wait');
  team[0].say('kill thug');
  const thugs = w.inside().filter((m) => m.name === 'a thug');
  assert.equal(new Set(thugs.map((m) => m.target)).size, 4, 'one each');
  assert.ok(team.every((p) => p.player.fight && p.player.fight.foes.size));
});

test('nothing follows you out, and you can flee out and back but not flee in first', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(w.game.dungeons.blocked(ana.player, 'in'), /Not on the run/);
  ana.say('enter');
  assert.equal(w.game.dungeons.blocked(ana.player, 'in'), null);
  ana.say('out');
  assert.equal(w.game.dungeons.blocked(ana.player, 'in'), null);
  assert.equal(w.game.dungeons.blocked(ana.player, 'south'), null);
  const thug = w.one('thug');
  assert.ok(w.game.dungeons.staysIn(thug, D('gate'), D('path')));
  assert.ok(!w.game.dungeons.staysIn(thug, D('yard'), D('gate')));
});

test('a boss pays experience by its Hits; and coins the same; what comes with it pays as usual', () => {
  const full = R.experienceFor(25, { level: 25, kind: 'named' });
  for (const [n, share] of [[1, 0.45], [2, 1], [3, 1.7], [4, 3]]) {
    const w = world();
    const team = names.slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    assert.equal(w.game.combat.experienceAt(25, w.one('chief')), Math.round(full * share));
    const bear = w.one('bear');
    assert.equal(w.game.combat.experienceAt(25, bear), R.experienceFor(25, bear));
    // Coins too: these dice roll the lowest, 25 bits, five times over for a named monster.
    team[0].ch.room = D('hall');
    w.game.combat.gmKill(team[0].player, w.one('chief'));
    assert.equal(w.game.combat.corpses.get(D('hall'))[0].coins, Math.round(125 * share));
  }
});

test('a reload of the area files keeps the visit and its monsters', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  const before = w.inside().length;
  assert.ok(w.reloadAreas().ok);
  assert.equal(w.inside().length, before);
  w.pass(10);
  assert.equal(w.game.dungeons.claims.size, 1);
  assert.equal(ana.ch.room, D('gate'));
});

test('Call back can\'t bring in someone who isn\'t on this visit', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram', { room: D('field') });
  ana.say('enter');
  assert.ok(w.game.dungeons.mayBeIn(ana.player, D('gate')));
  assert.ok(!w.game.dungeons.mayBeIn(bram.player, D('gate')));
  assert.ok(w.game.dungeons.mayBeIn(bram.player, D('field')));
});

test('the area checker catches mistakes in a dungeon', () => {
  const problems = (from, to) => {
    assert.ok(AREA.includes(from));
    return loadWorld(areasWith(AREA.replace(from, to))).errors.map((e) => e.msg).join('\n');
  };
  assert.match(problems('exits: south=yard\n', 'exits: south=yard, east=field\n'), /no other way in or out/);
  assert.match(problems('exits: north=path\n', 'exits: north=path, east=hall\n'), /no other way in or out/);
  assert.match(problems('in | level 23', 'west | level 23'), /there is no exit that way/);
  assert.match(problems('each: thug |', 'each: nobody |'), /"nobody" in "yard" isn't a monster/);
  assert.match(problems('lair: hall\nfits: hits', 'lair: field\nfits: hits'), /isn't a room inside a dungeon/);
  assert.match(problems('lair: hall\nfits: levels', 'fits: levels'), /has no "lair:", so its "fits:" takes only hits and damage/);
  assert.match(problems('hits 45% 100% 170% 300%', 'hits 45% 100% 170%'), /four values/);
  assert.match(problems('name: a thug\nlevel: 23\n', 'name: a thug\nlevel: 23\nspawn: yard\n'), /inside a dungeon\. Use "lair:"/);
});
