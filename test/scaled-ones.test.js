// Wandering scaled ones on the Fallen Coast's shore (approved 3 December
// 2026, design/archive/scaled-ones-draft.md; notes 6.5): the "wanders:" room line,
// server/wander.js and combat.spawn taking a level. The wanderers' dice are
// scripted here (createServer's "wanders"), so every roll is known.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const R = require('../server/combat-rules');
const { formatMoney } = require('../server/items');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const SHORE = ['cliff-foot', 'boulder-strand', 'scree-run', 'wreck-rocks'].map(F);

// The wanderers' dice: pct answers and range answers, in order. Once they
// run out, pct says no and range gives its lowest.
function dice() {
  const q = { pct: [], range: [], pctCalls: 0 };
  const rng = {
    pct: () => { q.pctCalls += 1; return q.pct.length ? q.pct.shift() : false; },
    range: (lo) => (q.range.length ? q.range.shift() : lo),
  };
  return { q, rng };
}

function join(made, login, name, room, level = 12) {
  const acc = made.accounts.register(login, 'secret1');
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { acc, player, ch, seen, say };
}

// fight: the fight dice (by default nobody ever hits, so a fight lasts).
function world({ room = F('broken-cliff'), level = 12, fight = { pct: () => false, range: (lo) => lo } } = {}) {
  const d = dice();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: fight, wanders: d.rng });
  // The cliff top's patrols aren't part of these tests.
  for (const m of [...made.game.combat.monsters]) if (m.room.startsWith('fallen-coast/')) made.game.combat.monsters.delete(m);
  return { ...made, q: d.q, ...join(made, 'Tester', 'Ana', room, level) };
}

const scaled = (w, room) => w.game.combat.monstersIn(room).filter((m) => m.wander);

test('the four shore rooms have the wanders line; nowhere else does', () => {
  const w = world();
  const rooms = Object.values(w.game.rooms).filter((r) => r.wanders).map((r) => r.id).sort();
  assert.deepEqual(rooms, [...SHORE].sort());
  for (const id of SHORE) {
    assert.deepEqual(w.game.rooms[id].wanders, {
      monsters: ['scaled-crawler', 'scaled-lurker', 'scaled-spear-bearer', 'scaled-raider'].map(F), min: 10, max: 18,
    });
  }
});

test('the four kinds: the clawed ones attack on sight (the crawler also hunts), the armed ones wait', () => {
  const w = world();
  const t = (id) => w.game.combat.templates[F(id)];
  assert.deepEqual(t('scaled-crawler').flags, ['aggressive', 'hunter']);
  assert.deepEqual(t('scaled-lurker').flags, ['aggressive']);
  assert.deepEqual(t('scaled-spear-bearer').flags, []);
  assert.deepEqual(t('scaled-raider').flags, []);
  for (const id of ['scaled-spear-bearer', 'scaled-raider']) assert.equal(t(id).attacks, 'weapon');
  for (const id of ['scaled-crawler', 'scaled-lurker', 'scaled-spear-bearer', 'scaled-raider']) assert.equal(t(id).kind, 'ordinary');
  // None of them has a spawn place: they only wander (or a GM spawns one).
  assert.equal(w.game.combat.slots.filter((s) => s.template.includes('scaled-') && s.template !== F('scaled-scout')).length, 0);
});

test('walking in rolls 25%: a single one at your level climbs out of the surf', () => {
  const w = world();
  w.q.pct.push(true); // the 25% roll
  w.q.range.push(1, 2, 0); // one (1-60), the third kind (spear-bearer), no change to its level
  const out = w.say('d');
  assert.equal(w.ch.room, F('cliff-foot'));
  assert.match(out, /A scaled spear-bearer drags itself up out of the surf\./);
  const [m] = scaled(w, F('cliff-foot'));
  assert.equal(m.name, 'a scaled spear-bearer');
  assert.equal(m.level, 12);
  // combat.spawn took the level: its numbers are a level-12 monster's.
  const s = R.monsterStats(12, 'ordinary');
  assert.deepEqual([m.maxHits, m.attack, m.defence], [s.maxHits, s.attack, s.defence]);
  assert.equal(m.target, null, 'an armed one waits');
  assert.equal(w.q.pctCalls, 1);
});

test('no luck on the way in, then a roll every 2 minutes while you stay', () => {
  const w = world();
  w.say('d'); // the roll says no
  assert.equal(w.q.pctCalls, 1);
  assert.equal(scaled(w, F('cliff-foot')).length, 0);
  w.game.tick(119);
  assert.equal(w.q.pctCalls, 1, 'nothing before the 2 minutes are up');
  w.game.tick(1);
  assert.equal(w.q.pctCalls, 2);
  w.q.pct.push(true);
  w.q.range.push(60, 3, 1); // still one (60), a raider, a level up
  w.game.tick(120);
  assert.equal(w.q.pctCalls, 3);
  const [m] = scaled(w, F('cliff-foot'));
  assert.equal(m.name, 'a scaled raider');
  assert.equal(m.level, 13);
});

test('group sizes: 1-60 one, 61-90 two, 91-100 three', () => {
  for (const [roll, size] of [[60, 1], [61, 2], [90, 2], [91, 3], [100, 3]]) {
    const w = world();
    w.q.pct.push(true);
    w.q.range.push(roll, 2, 3, 2, 0);
    w.say('d');
    assert.equal(scaled(w, F('cliff-foot')).length, size, `roll ${roll}`);
  }
});

test('at most one clawed kind in a group: after a crawler, the rest are armed; the crawler attacks', () => {
  const w = world();
  w.q.pct.push(true);
  // three; a crawler first; then 0 and 1 from the armed kinds (spear-bearer, raider); no change to the level
  w.q.range.push(95, 0, 0, 1, 0);
  const out = w.say('d');
  assert.match(out, /Three scaled ones climb out of the waves: a scaled crawler, a scaled spear-bearer and a scaled raider\./);
  assert.match(out, /A scaled crawler attacks you!/);
  assert.ok(out.indexOf('climb out of the waves') < out.indexOf('attacks you'), 'the room sees them arrive first');
  const names = scaled(w, F('cliff-foot')).map((m) => [m.name, m.target === w.player]);
  assert.deepEqual(names, [['a scaled crawler', true], ['a scaled spear-bearer', false], ['a scaled raider', false]]);
  // Two picks of the clawed kinds' places (0 and 1) after a clawed one still give armed ones.
  const w2 = world();
  w2.q.pct.push(true);
  w2.q.range.push(70, 1, 0); // two: a lurker, then the first armed kind
  w2.say('d');
  assert.deepEqual(scaled(w2, F('cliff-foot')).map((m) => m.name), ['a scaled lurker', 'a scaled spear-bearer']);
});

test('an armed one first leaves the rest free to be any kind, so a pair can be two armed', () => {
  const w = world();
  w.q.pct.push(true);
  w.q.range.push(70, 3, 2, 0); // two: a raider, a spear-bearer
  const out = w.say('d');
  assert.match(out, /Two scaled ones climb out of the waves: a scaled raider and a scaled spear-bearer\./);
  assert.ok(scaled(w, F('cliff-foot')).every((m) => !m.target));
});

test('levels: the highest player, minus 1 for each extra one, 1 up or down, kept within 10-18', () => {
  const cases = [
    // [player level, size roll, level change roll, expected]
    [14, 1, -1, 13], [14, 1, 1, 15], [14, 70, 0, 13], [14, 95, -1, 11],
    [10, 1, -1, 10], [10, 95, 1, 10], [20, 1, 0, 18], [18, 1, 1, 18],
  ];
  for (const [lvl, sizeRoll, change, want] of cases) {
    const w = world({ level: lvl });
    w.q.pct.push(true);
    const size = sizeRoll <= 60 ? 1 : sizeRoll <= 90 ? 2 : 3;
    w.q.range.push(sizeRoll, ...Array(size).fill(2), change); // spear-bearers only
    w.say('d');
    for (const m of scaled(w, F('cliff-foot'))) assert.equal(m.level, want, `player ${lvl}, roll ${sizeRoll}, ${change}`);
  }
  // With two players there, the higher one counts.
  const w = world({ level: 11 });
  join(w, 'Other', 'Bodo', F('cliff-foot'), 16);
  w.q.pct.push(true);
  w.q.range.push(1, 2, 0);
  w.say('d');
  assert.equal(scaled(w, F('cliff-foot'))[0].level, 16);
});

test('no rolls while scaled ones are there, and none in a room with nobody in it', () => {
  const w = world();
  w.q.pct.push(true);
  w.q.range.push(1, 2, 0);
  w.say('d');
  assert.equal(w.q.pctCalls, 1);
  w.game.tick(600);
  w.say('w');
  w.say('e'); // back in with the spear-bearer still there
  assert.equal(w.q.pctCalls, 2, 'only the Boulder Strand rolled');
  // Nobody on the shore: nothing rolls, however long.
  const v = world();
  v.game.tick(3600);
  assert.equal(v.q.pctCalls, 0);
});

test('each stays 15 minutes, then slips back into the sea, even with nobody there', () => {
  const w = world();
  w.q.pct.push(true);
  w.q.range.push(1, 3, 0);
  w.say('d');
  w.say('w'); // leave them to it; the Boulder Strand's roll says no
  assert.equal(scaled(w, F('cliff-foot')).length, 1, 'it stays when the players leave');
  w.game.tick(899);
  assert.equal(scaled(w, F('cliff-foot')).length, 1);
  w.say('e');
  w.game.tick(1);
  assert.match(w.seen.join('\n'), /The scaled raider slips back into the sea\./);
  assert.equal(w.game.combat.monstersIn(F('cliff-foot')).length, 0);
});

test('if its time runs out in a fight, it fights on and leaves after', () => {
  const w = world();
  w.q.pct.push(true);
  w.q.range.push(1, 0, 0); // a crawler: it attacks
  w.say('d');
  const [m] = scaled(w, F('cliff-foot'));
  assert.equal(m.target, w.player);
  w.game.tick(960); // nobody ever hits with these dice, so the fight goes on
  assert.ok(w.game.combat.monsters.has(m), 'still fighting at 16 minutes');
  assert.ok(w.game.combat.inFight(w.player));
  w.game.combat.disengage(w.player); // the fight ends
  w.game.tick(1);
  assert.ok(!w.game.combat.monsters.has(m));
});

test('invisible GMs roll nothing; hidden players roll, and the clawed ones don\'t see them', () => {
  const w = world();
  w.acc.gm = true;
  w.ch.gmInvisible = true;
  w.say('d');
  w.game.tick(600);
  assert.equal(w.q.pctCalls, 0);

  const h = world();
  h.player.hidden = true;
  h.q.pct.push(true);
  h.q.range.push(1, 0, 0); // a crawler
  h.game.moveTo(h.player, 'down', null, null, null, { quiet: true }); // sneaking down
  const [m] = scaled(h, F('cliff-foot'));
  assert.equal(m.name, 'a scaled crawler');
  assert.equal(m.target, null, 'it doesn\'t see the hidden player');
  assert.equal(h.q.pctCalls, 1);
});

test('what they drop: coins by their level, and trophies worth 2 silver moons', () => {
  const w = world();
  const t = (id) => w.game.combat.templates[F(id)];
  for (const id of ['scaled-crawler', 'scaled-lurker']) assert.deepEqual(t(id).loot, [{ item: F('scaled-hide'), chance: 30 }]);
  for (const id of ['scaled-spear-bearer', 'scaled-raider']) assert.deepEqual(t(id).loot, [{ item: F('bone-fetish'), chance: 30 }]);
  for (const id of ['scaled-hide', 'bone-fetish']) {
    const item = w.game.inventory.templates[F(id)];
    assert.equal(item.kind, 'thing');
    assert.equal(formatMoney(item.value), '2 silver moons');
  }
  // A real kill (dice that always roll yes): the corpse has the fetish.
  const k = world({ fight: { pct: () => true, range: (lo, hi) => hi } });
  k.acc.gm = true;
  k.q.pct.push(true);
  k.q.range.push(1, 3, 0);
  k.say('d');
  k.say('gm kill raider');
  const [corpse] = k.game.combat.corpses.get(F('cliff-foot'));
  assert.ok(corpse.items.some((i) => i.t === F('bone-fetish')));
  assert.ok(corpse.coins >= 12 && corpse.coins <= 36, 'coins for a level-12 monster');
});

test('help travel says the shore has creatures that come and go from the sea', () => {
  const w = world();
  assert.match(w.say('help travel'), /The Fallen Coast[^\n]*Creatures come and go from the sea along its shore/);
});

test('the area reader checks a wanders line', () => {
  const area = (line) => ({
    'x.txt': `area: x\nname: X\n\nroom: a\nname: A\n${line}\ndescription:\n  A room.\n\nmonster: m\nname: a m\nlevel: 3\ndescription:\n  A m.\n`,
  });
  assert.deepEqual(buildWorld(area('wanders: m | levels 3-5')).rooms['x/a'].wanders, { monsters: ['x/m'], min: 3, max: 5 });
  assert.match(buildWorld(area('wanders: nobody | levels 3-5')).errors[0].msg, /"nobody" wanders in "a", but isn't a monster/);
  assert.match(buildWorld(area('wanders: m')).errors[0].msg, /Wanders must be monsters, then their levels/);
  assert.match(buildWorld(area('wanders: m | levels 9-5')).errors[0].msg, /low to high/);
});
