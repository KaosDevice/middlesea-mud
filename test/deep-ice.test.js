// Levels 50 to 60, half B: the deep ice (approved by the user on 15
// December 2026, design/deep-ice-draft.md): 25 rooms on the ice and in the
// Serpent city under it; 19 monsters, with five bands and the First
// Overseer; and Runa Seal-Caller's and Grusha Icebreak's dailies and
// stories.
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
const DI = (id) => `deep-ice/${id}`;
const LANDING = 'northern-sea/sled-landing';

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 56, at = DI('white-plain'), empty = false, fumbles } = {}) {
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

test('the map: 27 rooms (two for The Trial Run), and every way has a way back', () => {
  const rooms = world().game.rooms;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('deep-ice/'));
  assert.equal(ids.length, 27);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of ids) for (const [dir, to] of Object.entries(rooms[id].exits)) assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
});

test('getting there: on foot from the Last Cairn, or "travel ice", and "travel sea" back', () => {
  const w = world({ at: 'northern-sea/last-cairn', level: 45 });
  w.say('north');
  assert.equal(w.ch.room, DI('white-plain'));
  assert.match(w.say('travel sea'), /The Sled Landing/);
  assert.equal(w.ch.room, LANDING);
  assert.match(w.say('look'), /its driver keeps his back to the north[\s\S]*From here you can travel: .*ice/);
  assert.match(w.say('travel ice'), /shakes his head, but he goes[\s\S]*The White Plain/);
  assert.equal(w.ch.room, DI('white-plain'));
});

// Rooms that can be walked to from one, without entering any of the others.
function reach(rooms, from, avoid = []) {
  const dist = { [from]: 0 };
  const queue = [from];
  while (queue.length) {
    const r = queue.shift();
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist) && to.startsWith('deep-ice/') && !avoid.includes(to)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  return dist;
}

test('campsite and menhir four rooms apart; no attackers in or next to the safe rooms; the quiet way down', () => {
  const w = world();
  const rooms = w.game.rooms;
  assert.equal(rooms[DI('windbreak')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith('deep-ice/') && rooms[id].menhir), [DI('black-tooth')]);
  assert.equal(w.combat.monstersIn(DI('black-tooth')).length, 0);
  const dist = reach(rooms, DI('windbreak'));
  assert.equal(dist[DI('black-tooth')], 4);
  assert.equal(Object.keys(dist).length, 27, 'every room can be walked to');
  for (const room of [DI('windbreak'), DI('white-plain')]) {
    for (const r of [room, ...Object.values(rooms[room].exits)]) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
  const bands = w.combat.slots.filter((s) => s.group && s.group.band && s.room !== DI('hall-of-collars')).map((s) => s.room);
  assert.ok(DI('hall-of-collars') in reach(rooms, DI('white-plain'), bands));
  assert.ok(DI('tally-house') in reach(rooms, DI('white-plain'), [...bands, DI('hall-of-collars')]), 'Grusha too');
});

test('the 19 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const w = world();
  const T = w.combat.templates;
  const want = {
    'musk-ox': [52, 'ordinary', '', '', 'frost'], // The Trial Run (design/side-stories-draft.md)
    'snow-lion': [51, 'ordinary', '', '', 'frost'], 'rime-troll': [52, 'ordinary', '', 'fire', 'frost'], 'white-wyrm': [48, 'tough', '', 'fire', 'frost'],
    sledger: [45, 'ordinary', 'sight', '', ''], soldier: [42, 'ordinary', 'sight', '', ''], 'brass-scuttler': [54, 'ordinary', 'sight', 'lightning', 'fire'],
    'pale-eel': [55, 'ordinary', '', '', ''], 'glass-serpent': [56, 'ordinary', '', '', 'fire,frost'], 'basalt-guardian': [56, 'ordinary', '', '', 'fire'],
    'collar-wright': [48, 'ordinary', 'sight', '', ''], 'cistern-serpent': [52, 'tough', '', 'lightning', ''], 'song-hexer': [57, 'ordinary', 'sight', '', ''],
    'black-guard': [45, 'ordinary', 'sight', '', ''], 'brass-gatekeeper': [58, 'ordinary', '', 'lightning', 'fire'], 'varn-thole': [54, 'named', '', '', ''],
    'engine-tender': [59, 'ordinary', 'sight', 'lightning', 'fire'], driver: [51, 'ordinary', 'sight', '', ''], 'first-overseer': [60, 'named', '', '', 'fire'],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('deep-ice/')).length, 19);
  for (const [id, row] of Object.entries(want)) {
    const t = T[DI(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  assert.deepEqual(Object.keys(want).filter((id) => T[DI(id)].flags.includes('animal')), ['musk-ox', 'snow-lion', 'white-wyrm', 'pale-eel']);
});

test('five bands: pairs 8 below the room, threes 13 below', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('deep-ice/')) bands[s.room.split('/')[1]] = [s.group.slots.length, s.group.band, s.group.band - w.combat.templates[s.template].level];
  assert.deepEqual(bands, { 'sledge-park': [2, 53, 8], 'melted-dome': [3, 55, 13], 'hall-of-collars': [2, 56, 8], 'long-march': [3, 58, 13], 'work-pens': [2, 59, 8] });
});

test('the First Overseer is huge and waits; it and Dhol may drop their weapons', () => {
  const w = world({ level: 60, at: DI('first-court') });
  const [m] = w.combat.monstersIn(DI('first-court'));
  assert.equal(R.monsterStats(60, 'named', true).hits, 1536);
  assert.deepEqual([m.maxHits, m.min, m.max], [384, 52, 83], 'for one player: 25% of its Hits, 115% of 46-73');
  assert.equal(w.player.fight || null, null, 'it never attacks first');
  const T = w.combat.templates;
  assert.ok(T[DI('first-overseer')].loot.some((l) => l.item === DI('overseers-rod') && l.chance === 50));
  assert.ok(T[DI('varn-thole')].loot.some((l) => l.item === DI('tholes-black-staff') && l.chance === 50));
});

test('the four rare items', () => {
  const I = world().game.inventory.templates;
  const row = (id) => { const t = I[DI(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('tholes-black-staff'), ['staff', 60, 'rare', 'frost', true]);
  assert.deepEqual(row('overseers-rod'), ['mace', 60, 'rare', 'lightning', true]);
  assert.deepEqual(row('runas-rope-belt'), ['waist', 55, 'rare', { str: 5 }, true]);
  assert.deepEqual(row('grushas-goggles'), ['trinket', 60, 'rare', { int: 5 }, true]);
});

test('Runa and Grusha each offer a daily and a story; Grusha warns about the court', () => {
  const w = world({ at: DI('windbreak') });
  assert.match(w.say('talk runa'), /I'm Sanna's daughter[\s\S]*1\. Cut the Traces \(a daily patrol, suggested level 53\)\n {2}2\. The Walkers \(a story quest, suggested level 56\)/);
  w.ch.room = DI('tally-house');
  assert.match(w.say('talk grusha'), /my sister, Radka[\s\S]*1\. The Choir \(a daily patrol, suggested level 57\)\n {2}2\. The Long Song \(a story quest, suggested level 59\)/);
  w.ch.quests = { active: {}, done: { 'the-long-song': Date.now() } };
  assert.match(w.say('talk grusha'), /I used the long fuse[\s\S]*The Choir/);
  w.ch.quests.done['the-choir'] = Date.now();
  assert.match(w.say('talk grusha'), /Take friends or leave it be\./);
});

test('both dailies, played through', () => {
  const w = world({ at: DI('windbreak') });
  w.say('talk runa'); w.say('accept 1');
  w.ch.room = DI('sledge-park');
  w.killOne(DI('sledger'));
  assert.match(w.killOne(DI('sledger')), /Cut the Traces: done/);
  w.ch.room = DI('windbreak');
  assert.match(w.say('talk runa'), /I've got their dogs[\s\S]*You are paid 4 silver moons\.[\s\S]*You gain 2250 experience\./);
  w.ch.room = DI('tally-house');
  w.say('talk grusha'); w.say('accept 1');
  w.ch.room = DI('choir-room');
  assert.match(w.killOne(DI('song-hexer')), /The Choir: done/);
  w.ch.room = DI('tally-house');
  assert.match(w.say('talk grusha'), /Quieter already[\s\S]*You are paid 2 silver moons\.[\s\S]*You gain 2358 experience\./); // a little under 2400: below its level
});

// Each story step, every way that isn't a fight.
const WAYS = [
  ['the-walkers', 0, 'walking-line', 'read footprints', /One of them is a child/, /without using her hands/, /ten small shapes/],
  ['the-walkers', 2, 'hall-of-collars', 'read fitting list', /Every collar in the hall falls open/, /They see the collars\. They run\./, /The child starts to cry/],
  ['the-long-song', 0, 'choir-room', 'read music', /It's a list of orders/, /when she breathes in/, /turns your whisper into a shout/],
  ['the-long-song', 1, 'map-room', 'read map', /It's Iron Torvah\./, /the notebook out of his coat/, /Dhol bows to you/],
  ['the-long-song', 2, 'engine-hall', 'read plates', /Wake, walk, kneel, work, sleep\./, /ride the great wheel/, /it's you who's moving/],
];
for (const [quest, step, room, read, study, sneak, pray] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 59, at: DI(room), empty });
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
    if (!s.fight) return assert.equal(room, 'walking-line', 'nothing to fight there');
    const out = at(false).killOne(s.fight.monster);
    assert.ok(out.includes(done), 'the fight finishes it too');
    if (room === 'engine-hall') assert.match(out, /You set Grusha's charge under the great wheel/);
    return undefined;
  });
}

test('handing in the stories pays the approved rewards, and the places and people change', () => {
  const w = world({ level: 57, at: DI('windbreak'), empty: true });
  const see = (room) => { const was = w.ch.room; w.ch.room = DI(room); const t = w.say('look').replace(/\s+/g, ' '); w.ch.room = was; return t; };
  assert.match(see('walking-line'), /hardly any snow in them/);
  assert.match(see('hall-of-collars'), /Some of the hooks are bare/);
  assert.match(w.say('look runa'), /tied to a spike/);
  w.ch.quests = { active: { 'the-walkers': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk runa'), /It'll hold you[\s\S]*You are paid 24 gold towers\.\nYou receive Runa's rope belt \(rare\)\.[\s\S]*You gain 14300 experience\./);
  assert.match(w.say('wear belt'), /rope belt/);
  assert.equal(w.ch.equipment.waist.t, DI('runas-rope-belt'));
  assert.match(see('walking-line'), /have filled with snow/);
  assert.match(see('hall-of-collars'), /Ten collars lie open/);
  assert.match(w.say('look'), /a very small hat/);
  assert.match(w.say('look runa'), /nothing tied to it/, 'Runa herself, not her belt');
  assert.match(w.say('look belt'), /sealskin rope/);
  assert.match(w.say("look runa's belt"), /sealskin rope/);
  assert.match(see('engine-hall'), /Wheels within wheels, turning\./);
  w.ch.room = DI('tally-house');
  w.ch.quests.active['the-long-song'] = { step: 3, n: 0 };
  assert.match(w.say('talk grusha'), /Not the eyebrows\.[\s\S]*You are paid 26 gold towers\.\nYou receive Grusha's goggles \(rare\)\.[\s\S]*You gain 15000 experience\./);
  assert.match(see('engine-hall'), /standing still/);
  assert.match(see('throat'), /Only a hum comes out of it now/);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /The deep ice\*?\*? \(levels 50 to 60\): "travel ice" from the northern sea's Sled Landing/);
  assert.match(w.say('help commands'), /the northern sea's Sled Landing to the deep ice/);
});
