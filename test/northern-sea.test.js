// Levels 40 to 50, half B: the northern sea (approved by the user on 15
// December 2026, design/archive/northern-sea-draft.md): 25 rooms reached by Halka
// Long-Track's dog sled; 18 monsters, with five bands and Grandmother Maw;
// salvage in the Frozen Cog; and Sanna Seal-Caller's and Dov Marrek's
// dailies and stories.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const NS = (id) => `northern-sea/${id}`;
const SLEDGE = 'tribe-lands/sledge-camp';

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 46, at = NS('sled-landing'), empty = false, fumbles } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, ...(fumbles ? { fumbles } : {}) });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level });
  const combat = made.game.combat;
  if (empty) combat.setWorld(combat.templates, []);
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const killOne = (template) => {
    const m = combat.monstersIn(ch.room).find((x) => x.template === template);
    assert.ok(m, `a ${template} in ${ch.room}`);
    if (!player.fight || !player.fight.foes.has(m)) combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false, false); dice.ranges.push(40);
    seen.length = 0;
    combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, player, ch, say, killOne, seen, combat };
}

test('the map: 27 rooms (two for The Good Tent), and every way has a way back', () => {
  const rooms = world().game.rooms;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('northern-sea/'));
  assert.equal(ids.length, 27);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of ids) for (const [dir, to] of Object.entries(rooms[id].exits)) assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
});

test('the sled: "travel sea" from the Sledge Camp and "travel tundra" back; Halka says how', () => {
  const w = world({ at: SLEDGE, level: 25 });
  const look = w.say('look');
  assert.match(look, /a long dog sled is being loaded for the sea/);
  assert.match(look, /Halka Long-Track is here, checking her dogs' harness\./);
  assert.match(look, /From here you can travel: sea\./);
  assert.match(w.say('talk halka'), /Say 'travel sea' when you're ready[\s\S]*the bears are the easy part/);
  assert.match(w.say('travel sea'), /Halka whistles[\s\S]*The Sled Landing/, 'nobody is turned away for their level');
  assert.equal(w.ch.room, NS('sled-landing'));
  assert.match(w.say('travel tundra'), /The Sledge Camp/);
  assert.equal(w.ch.room, SLEDGE);
});

test('one campsite and one menhir, four rooms apart; no attackers in or next to the safe rooms', () => {
  const w = world();
  const rooms = w.game.rooms;
  assert.equal(rooms[NS('hunters-camp')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith('northern-sea/') && rooms[id].menhir), [NS('black-skerry')]);
  assert.equal(w.combat.monstersIn(NS('black-skerry')).length, 0);
  const dist = { [NS('hunters-camp')]: 0 };
  const queue = [NS('hunters-camp')];
  while (queue.length) {
    const r = queue.shift();
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  assert.equal(dist[NS('black-skerry')], 4);
  assert.equal(Object.keys(dist).filter((id) => id.startsWith('northern-sea/')).length, 27, 'every room can be walked to');
  for (const room of [NS('hunters-camp'), NS('sled-landing')]) {
    for (const r of [room, ...Object.values(rooms[room].exits)]) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
});

test('the 20 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const w = world();
  const T = w.combat.templates;
  const want = {
    'long-toothed-seal': [41, 'ordinary', '', '', 'frost'], 'ice-bear': [42, 'ordinary', '', '', 'frost'], orca: [43, 'ordinary', '', '', 'frost'],
    raider: [36, 'ordinary', 'sight', '', ''], 'drowned-sailor': [44, 'ordinary', 'sight', 'fire', 'frost'], 'drowned-boatswain': [39, 'tough', '', 'fire', 'frost'],
    slaver: [33, 'ordinary', 'sight', '', ''], 'ice-spider': [45, 'ordinary', '', 'fire', ''], overseer: [40, 'ordinary', 'sight', '', ''],
    'brass-sentinel': [47, 'ordinary', '', 'lightning', 'fire'], 'ice-worm': [43, 'tough', '', 'fire', 'frost'], sentry: [41, 'ordinary', 'sight', '', ''],
    'black-keep-sailor': [37, 'ordinary', 'sight', '', ''], 'hold-warden': [48, 'ordinary', 'sight', '', ''], hexer: [49, 'ordinary', 'sight', '', ''],
    vane: [45, 'named', '', '', ''], 'woolly-rhinoceros': [49, 'ordinary', '', '', 'frost'], 'grandmother-maw': [50, 'named', '', '', 'frost'],
    'great-wolverine': [42, 'ordinary', '', '', 'frost'], // The Good Tent (design/archive/side-stories-draft.md)
    'red-tracker': [47, 'ordinary', '', '', ''], // Washed Hands (design/archive/washed-hands-draft.md)
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('northern-sea/')).length, 20);
  for (const [id, row] of Object.entries(want)) {
    const t = T[NS(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  for (const id of ['drowned-sailor', 'drowned-boatswain']) assert.ok(T[NS(id)].flags.includes('undead'), id);
});

test('five bands: pairs 7 below the room, threes 12 below', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('northern-sea/')) bands[s.room.split('/')[1]] = [s.group.slots.length, s.group.band, s.group.band - w.combat.templates[s.template].level];
  assert.deepEqual(bands, { 'empty-camp': [2, 43, 7], 'slaver-picket': [3, 45, 12], 'slave-diggings': [2, 47, 7], 'ships-shadow': [2, 48, 7], 'sorrow-deck': [3, 49, 12] });
});

test('Grandmother Maw is huge and waits; Vukh and Maw may drop their weapons', () => {
  const w = world({ level: 50, at: NS('breaking-place') });
  const [maw] = w.combat.monstersIn(NS('breaking-place'));
  assert.equal(R.monsterStats(50, 'named', true).hits, 1296);
  assert.equal(maw.maxHits, 285, 'for one player: 22%, and more as others join (test/boss-odds.test.js)');
  assert.equal(w.player.fight || null, null, 'she never attacks first');
  const T = w.combat.templates;
  assert.ok(T[NS('grandmother-maw')].loot.some((l) => l.item === NS('maws-tooth') && l.chance === 50));
  assert.ok(T[NS('vane')].loot.some((l) => l.item === NS('vanes-cutlass') && l.chance === 50));
});

test('the four rare items', () => {
  const I = world().game.inventory.templates;
  const row = (id) => { const t = I[NS(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('vanes-cutlass'), ['sword', 50, 'rare', 'lightning', true]);
  assert.deepEqual(row('maws-tooth'), ['spear', 50, 'rare', 'frost', true]);
  assert.deepEqual(row('seal-callers-charm'), ['trinket', 45, 'rare', { wil: 4 }, true]);
  assert.deepEqual(row('carpenters-ring'), ['finger', 50, 'rare', { hea: 4 }, true]);
});

test('salvage: gear of tier 40 in the Frozen Cog, 45 in her hold, and still 30 in the beast wastes', () => {
  for (const [room, tier] of [[NS('frozen-cog'), 40], [NS('cogs-hold'), 45], ['beast-wastes/gray-strand', 30]]) {
    const w = world({ at: room, empty: true, fumbles: { pct: () => true, range: (lo) => lo } });
    assert.match(w.say('search'), /You search the wreckage and find [\s\S]*Under the timbers you find /, room);
    assert.ok(w.ch.inventory.some((i) => i.t.startsWith(`gear/t${tier}-`)), `${room}: tier ${tier}`);
  }
});

test('Sanna and Dov each offer a daily and a story; Sanna warns about the bay', () => {
  const w = world({ at: NS('hunters-camp') });
  assert.match(w.say('talk sanna'), /Nine of ours are gone[\s\S]*1\. Break the Raid \(a daily patrol, suggested level 43\)\n {2}2\. The Taken \(a story quest, suggested level 46\)/);
  w.ch.quests = { active: {}, done: { 'the-taken': Date.now(), 'break-the-raid': Date.now() } };
  assert.match(w.say('talk sanna'), /She's older than our songs\. Don't go to the bay alone\./);
  w.ch.room = NS('echo-gallery');
  assert.match(w.say('look'), /Dov Marrek is here, sitting with his back to the ice/);
  assert.match(w.say('talk dov'), /1\. The Overseers \(a daily patrol, suggested level 47\)\n {2}2\. The Singing \(a story quest, suggested level 49\)/);
});

test('both dailies, played through', () => {
  const w = world({ at: NS('hunters-camp') });
  w.say('talk sanna'); w.say('accept 1');
  w.ch.room = NS('empty-camp');
  w.killOne(NS('raider'));
  assert.match(w.killOne(NS('raider')), /Break the Raid: done/);
  w.ch.room = NS('hunters-camp');
  assert.match(w.say('talk sanna'), /Then tonight we can hunt[\s\S]*You are paid 3 silver moons\.[\s\S]*You gain 1850 experience\./);
  w.ch.room = NS('echo-gallery');
  w.say('talk dov'); w.say('accept 1');
  w.ch.room = NS('slave-diggings');
  w.killOne(NS('overseer'));
  assert.match(w.killOne(NS('overseer')), /The Overseers: done/);
  w.ch.room = NS('echo-gallery');
  assert.match(w.say('talk dov'), /a whole loaf[\s\S]*You are paid 1 silver moon, 5 copper bits\.[\s\S]*You gain 1957 experience\./); // a little under 2000: below its level
});

// Each story step, every way that isn't a fight.
const WAYS = [
  ['the-taken', 0, 'empty-camp', 'read drag marks', /west into the blue caves/, /They don't last long in the diggings/, /Snow blows up in a sheet/],
  ['the-taken', 1, 'slave-diggings', 'read work tally', /Gruzh! Vashk!/, /cut the rope/, /Every lamp in the pit goes out/],
  ['the-singing', 0, 'green-stair', 'read carvings', /every carved head faces the same way/, /only when it ticks/, /only a statue/],
  ['the-singing', 1, 'black-chapel', 'read orders', /The Wrack's people have gone ahead/, /lift the orders/, /holding his throat/],
  ['the-singing', 2, 'captains-cabin', 'read sea chart', /only a small empty circle/, /through the stern window/, /groans from end to end/],
];
for (const [quest, step, room, read, study, sneak, pray] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 50, at: NS(room), empty });
      w.ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} };
      return w;
    };
    const s = S.quests[quest].steps[step];
    const done = s.done.slice(1, 30);
    for (const [cmd, want] of [[read, study], ['sneak', sneak], ['pray', pray]]) {
      const out = at().say(cmd);
      assert.match(out, want, cmd);
      assert.ok(out.includes(done), `${cmd} finishes the step: ${out}`);
    }
    const f = at(false);
    assert.ok(f.killOne(s.fight.monster).includes(done), 'the fight finishes it too');
  });
}

test('handing in the stories pays the approved rewards', () => {
  const w = world({ level: 47, at: NS('hunters-camp'), empty: true });
  assert.match(w.say('look'), /Two of them are dark\./);
  w.ch.quests = { active: { 'the-taken': { step: 2, n: 0 } }, done: {} };
  assert.match(w.say('talk sanna'), /She gets to nine, and sits down[\s\S]*You are paid 21 gold towers\.\nYou receive the seal-caller's charm \(rare\)\.[\s\S]*You gain 11700 experience\./);
  w.ch.room = NS('echo-gallery');
  w.ch.quests.active['the-singing'] = { step: 3, n: 0 };
  assert.match(w.say('talk dov'), /That's worse, isn't it\?[\s\S]*You are paid 23 gold towers\.\nYou receive the carpenter's ring \(rare\)\.[\s\S]*You gain 12500 experience\./);
});

test('once the nine are home, the camp, the diggings and Sanna say so', () => {
  const w = world({ at: NS('hunters-camp'), empty: true });
  assert.match(w.say('look sanna'), /two dark snow houses/);
  w.ch.quests = { active: {}, done: { 'the-taken': Date.now() } };
  assert.match(w.say('look'), /All of them are lit\./);
  assert.match(w.say('look sanna'), /All five snow houses are lit now/);
  const talk = w.say('talk sanna');
  assert.match(talk, /There's always a place for you/);
  assert.doesNotMatch(talk, /Nine of ours are gone/);
  w.ch.room = NS('slave-diggings');
  assert.match(w.say('look'), /A few ragged sailors are digging now, in the hunters' place\./);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /The northern sea\*?\*? \(levels 40 to 50\): "travel sea" from the Sledge Camp/);
  assert.match(w.say('help commands'), /the tribe lands' Sledge Camp to the northern sea/);
});
