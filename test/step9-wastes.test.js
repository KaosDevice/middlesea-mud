// Step 9, the beast wastes, half B (approved by the user on 28 November
// 2026, design/archive/beast-wastes-draft.md): 25 rooms east of the city, reached
// down the east wall on the guards' rope or through the old mines' Beast
// Tunnel; 18 monsters with six war bands; salvage in three wrecks; and
// Sergeant Ilka Dorn's and Mate Pavel Rusk's dailies and stories.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const BW = (id) => `beast-wastes/${id}`;
const SAFE = [BW('gulls-promise'), BW('below-wall')];

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 35, at = BW('below-wall'), empty = false } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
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

test('the map: 25 rooms, every way back; the two city rooms and the Clawed Run', () => {
  const w = world();
  const R = w.game.rooms;
  const rooms = Object.keys(R).filter((id) => id.startsWith('beast-wastes/'));
  assert.equal(rooms.length, 26, '25 rooms and the Clawed Run');
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of [...rooms, 'west-square/east-wall-foot', 'west-square/east-wall']) {
    for (const [dir, to] of Object.entries(R[id].exits)) assert.equal(R[to].exits[OPP[dir]], id, `${id} ${dir}`);
  }
  assert.equal(R['west-square/net-menders-street'].exits.east, 'west-square/east-wall-foot');
  assert.equal(R['old-mines/beast-tunnel'].exits.east, BW('clawed-run'));
  assert.equal(R[BW('clawed-run')].exits.up, BW('tunnel-mouth'));
  assert.equal(R[BW('clawed-run')].light, 'dark');
  assert.deepEqual(R['west-square/east-wall'].rope, { dir: 'east', to: BW('below-wall') });
  assert.deepEqual(R[BW('below-wall')].rope, { dir: 'up', to: 'west-square/east-wall' });
});

test('down the east wall on the rope, and "say rope" to be hauled back up', () => {
  const w = world({ at: 'west-square/net-menders-street' });
  w.say('east');
  assert.match(w.say('look'), /The Foot of the East Wall[\s\S]*signpost/);
  assert.match(w.say('read sign'), /EAST WALL\. No gate\./);
  const top = w.say('up');
  assert.match(top, /On the East Wall[\s\S]*The guards will lower you on the rope: type "east"/);
  assert.match(top, /Sergeant Ilka Dorn is here, watching the wastes\./);
  assert.match(w.say('east'), /lower you down the outside of the wall[\s\S]*Below the East Wall/);
  assert.equal(w.ch.room, BW('below-wall'));
  assert.match(w.say('say rope!'), /A guard calls down:/);
  w.seen.length = 0;
  w.game.tick(6);
  assert.match(w.seen.join('\n'), /haul you up the wall[\s\S]*On the East Wall/);
  assert.equal(w.ch.room, 'west-square/east-wall');
});

test('through the Beast Tunnel: the way in, the Clawed Run, the Tunnel Mouth', () => {
  const w = world({ at: 'old-mines/beast-tunnel', empty: true });
  w.ch.inventory.push({ t: 'common/lantern' });
  assert.match(w.say('look'), /A raw tunnel running east into the dark/);
  assert.match(w.say('east'), /The Clawed Run/);
  assert.match(w.say('up'), /The Tunnel Mouth/);
});

test('one campsite and one menhir, five rooms apart; nothing lives at the menhir', () => {
  const w = world();
  const R = w.game.rooms;
  assert.equal(R[BW('gulls-promise')].rest, 'campsite');
  assert.equal(R[BW('horned-stone')].menhir, true);
  assert.equal(Object.keys(R).filter((id) => id.startsWith('beast-wastes/') && R[id].menhir).length, 1);
  assert.equal(w.combat.monstersIn(BW('horned-stone')).length, 0);
  const dist = { [BW('gulls-promise')]: 0 };
  const queue = [BW('gulls-promise')];
  while (queue.length) {
    const r = queue.shift();
    for (const to of Object.values(R[r].exits)) if (!(to in dist)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  assert.equal(dist[BW('horned-stone')], 5);
});

test('the monsters: levels, kinds and habits as approved', () => {
  const w = world();
  const T = w.combat.templates;
  const want = {
    'goat-stalker': [30, 'ordinary'], 'thorn-boar': [31, 'ordinary'], 'hyena-skulker': [26, 'ordinary'], 'shore-crab': [33, 'ordinary'],
    'jackal-wrecker': [27, 'ordinary'], wrecker: [24, 'ordinary'], 'ram-brute': [29, 'tough'], 'vulture-lookout': [34, 'ordinary'],
    'hill-bear': [35, 'ordinary'], shaman: [38, 'ordinary'], 'bull-reaver': [36, 'ordinary'], 'wolf-hunter': [31, 'ordinary'],
    mastodon: [37, 'ordinary'], hound: [39, 'ordinary'], sentry: [32, 'ordinary'], warrior: [29, 'ordinary'], ghorrak: [38, 'named'],
    'ram-digger': [35, 'ordinary'], // The Short Count (design/archive/short-count-draft.md)
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('beast-wastes/')).length, 18);
  for (const [id, [level, kind]] of Object.entries(want)) {
    assert.equal(T[BW(id)].level, level, id);
    assert.equal(T[BW(id)].kind, kind, id);
  }
  const waits = Object.keys(want).filter((id) => !T[BW(id)].flags.includes('aggressive')).sort();
  assert.deepEqual(waits, ['ghorrak', 'goat-stalker', 'mastodon', 'ram-brute', 'ram-digger', 'shore-crab', 'thorn-boar']);
  assert.deepEqual(T[BW('hound')].resists, ['fire']);
  for (const id of ['goat-stalker', 'hyena-skulker', 'wrecker', 'ghorrak', 'warrior']) assert.deepEqual(T[BW(id)].weak, ['fire'], id);
  assert.ok(T[BW('ghorrak')].loot.some((l) => l.item === BW('ghorrak-axe') && l.chance === 50));
  const axe = w.game.inventory.templates[BW('ghorrak-axe')];
  assert.deepEqual([axe.weapon, axe.quality, axe.level, axe.effect], ['axe', 'rare', 40, 'fire']);
});

test('six war bands, pairs 6 below the room and threes 10 below', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('beast-wastes/')) bands[s.room] = { level: s.group.band, size: s.group.slots.length, member: w.combat.templates[s.template].level };
  assert.deepEqual(Object.keys(bands).sort(), ['broken-keel', 'hanging-trees', 'outer-wreck', 'red-jaw-gate', 'war-camp', 'wolf-run'].map(BW).sort());
  for (const [room, b] of Object.entries(bands)) assert.equal(b.level - b.member, b.size === 2 ? 6 : 10, room);
  assert.deepEqual([bands[BW('outer-wreck')].size, bands[BW('war-camp')].size], [3, 3]);
});

test('nothing that attacks on sight is in, or next to, the campsite or the foot of the wall', () => {
  const w = world();
  const R = w.game.rooms;
  for (const room of SAFE) {
    for (const r of [room, ...Object.values(R[room].exits)]) {
      assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), `${r} (by ${room})`);
    }
  }
});

test('three wrecks to search', () => {
  const w = world();
  const R = w.game.rooms;
  const wrecks = Object.keys(R).filter((id) => id.startsWith('beast-wastes/') && R[id].search).sort();
  assert.deepEqual(wrecks, ['broken-keel', 'gray-strand', 'outer-wreck'].map(BW).sort());
  w.ch.room = BW('gray-strand');
  assert.match(w.say('search'), /You search the wreckage and find /);
});

test('Dorn and Rusk each offer a daily and a story', () => {
  const w = world({ level: 39, at: 'west-square/east-wall' });
  assert.match(w.say('talk dorn'), /1\. Clear the Wall Foot \(a daily patrol, suggested level 32\)\n {2}2\. The Red Jaw \(a story quest, suggested level 39\)/);
  w.ch.room = BW('gulls-promise');
  assert.match(w.say('look'), /Mate Pavel Rusk is here, watching the beach through a crack in the hull\./);
  assert.match(w.say('talk rusk'), /1\. Wreckers \(a daily patrol, suggested level 33\)\n {2}2\. The Captain's Chest \(a story quest, suggested level 34\)/);
  assert.match(w.say('look rusk'), /A thin, sunburned sailor/);
});

test('Clear the Wall Foot and Wreckers, played through (war bands)', () => {
  const w = world({ level: 33, at: 'west-square/east-wall' });
  w.say('talk dorn');
  w.say('accept 1');
  w.ch.room = BW('hanging-trees');
  w.killOne(BW('hyena-skulker'));
  assert.match(w.killOne(BW('hyena-skulker')), /Clear the Wall Foot: done/);
  w.ch.room = 'west-square/east-wall';
  assert.match(w.say('talk dorn'), /keep the way clear for a day[\s\S]*You are paid 5 silver moons\.[\s\S]*You gain 220 experience\./);
  w.ch.room = BW('gulls-promise');
  w.say('talk rusk');
  w.say('accept 1');
  w.ch.room = BW('broken-keel');
  w.killOne(BW('jackal-wrecker'));
  assert.match(w.killOne(BW('jackal-wrecker')), /Wreckers: done/);
  w.ch.room = BW('gulls-promise');
  assert.match(w.say('talk rusk'), /another quiet night[\s\S]*You are paid 2 silver moons, 5 copper bits\.[\s\S]*You gain 100 experience\./);
});

test('The Captain\'s Chest: every way through the Outer Wreck, then the ring', () => {
  const at = (room) => {
    const w = world({ level: 34, at: room, empty: true });
    w.ch.quests = { active: { 'captains-chest': { step: 0, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(BW('outer-wreck')).say('read tide marks'), /the tide is turning[\s\S]*\(You have the captain's chest\.\)/);
  assert.match(at(BW('outer-wreck')).say('sneak'), /waist deep in freezing water/);
  assert.match(at(BW('outer-wreck')).say('pray'), /cursing in Abyssal/);
  const w = at(BW('gulls-promise'));
  w.ch.quests.active['captains-chest'].step = 1;
  assert.match(w.say('talk rusk'), /pay to go to the families[\s\S]*You are paid 17 gold towers\.\nYou receive the captain's ring \(rare\)\.[\s\S]*You gain 7450 experience\./);
});

test('The Red Jaw: the Tunnel Mouth, the Altar, the Chief\'s Tent; then the cloak', () => {
  const at = (step, room) => {
    const w = world({ level: 39, at: room, empty: true });
    w.ch.quests = { active: { 'red-jaw': { step, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(0, BW('tunnel-mouth')).say('read red jaw'), /the Red Jaw\. Tally cuts[\s\S]*\(The Red Jaw dug the tunnel\./);
  assert.match(at(0, BW('tunnel-mouth')).say('sneak'), /keep below the rocks/);
  assert.match(at(1, BW('altar-of-hunger')).say('read words'), /Vorrhak, the Hunger\. At the long night, under the wall and over it\./);
  assert.match(at(1, BW('altar-of-hunger')).say('pray'), /sinks into the stones/);
  assert.match(at(2, BW('chiefs-tent')).say('read map'), /one war band through the tunnel into the lower city[\s\S]*they've lost their map/);
  assert.match(at(2, BW('chiefs-tent')).say('sneak'), /into the brazier/);
  const w = at(3, 'west-square/east-wall');
  assert.match(w.say('talk dorn'), /chalks in "Vorrhak"[\s\S]*You are paid 19 gold towers\.\nYou receive the wall guard's cloak \(rare\)\.[\s\S]*You gain 9700 experience\./);
});

test('fighting Ghorrak solves the tent, and the rewards are the approved numbers', () => {
  const w = world({ level: 40, at: BW('chiefs-tent') });
  w.ch.quests = { active: { 'red-jaw': { step: 2, n: 0 } }, done: {} };
  assert.match(w.killOne(BW('ghorrak')), /The Red Jaw/);
  assert.deepEqual(S.quests['wall-foot'].reward, { coins: 50, xp: 220 });
  assert.deepEqual(S.quests.wreckers.reward, { coins: 25, xp: 100 });
  assert.deepEqual(S.quests['captains-chest'].reward, { coins: 1700, xp: 7450, items: ['beast-wastes/captains-ring'] });
  assert.deepEqual(S.quests['red-jaw'].reward, { coins: 1900, xp: 9700, items: ['beast-wastes/wall-cloak'] });
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /The beast wastes\*?\*? \(levels 30 to 40\): east of the city, over the wall/);
  assert.match(w.say('help commands'), /say rope: at the east wall/);
});
