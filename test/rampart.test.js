// Levels 70 to 80, half B: the Giant's Rampart (approved by the user on 15
// December 2026, design/archive/rampart-draft.md): 25 rooms, 18 monsters with five
// bands, Marshal Skarn and Ymra Never-Knelt; Captain Ruta's ship; and
// Gritha's and Oskel's dailies and stories.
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
const P = (id) => `rampart/${id}`;
const DOCKS = 'west-square/dockside';

function world({ level = 76, at = P('stone-landing'), empty = false } = {}) {
  const pcts = []; const ranges = [];
  const dice = { pcts, ranges, pct: () => (pcts.length ? pcts.shift() : false), range: (lo) => (ranges.length ? ranges.shift() : lo) };
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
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
    pcts.push(true, false, false); ranges.push(40);
    seen.length = 0;
    combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  const see = (room) => { const was = ch.room; ch.room = room; const t = say('look').replace(/\s+/g, ' '); ch.room = was; return t; };
  return { ...made, player, ch, say, killOne, see, combat };
}

// How far each room is from one, on foot inside the region.
function reach(rooms, from, avoid = []) {
  const dist = { [from]: 0 };
  const queue = [from];
  while (queue.length) {
    const r = queue.shift();
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist) && to.startsWith('rampart/') && !avoid.includes(to)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  return dist;
}

test('the map: 27 rooms (two for Half the Water), every way has a way back, and the approved links', () => {
  const { rooms } = world().game;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('rampart/'));
  assert.equal(ids.length, 27);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  const links = new Set();
  for (const id of ids) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
      if (to === 'keep/inlet-path') continue; // Shut-Gate Keep (keep.test.js)
      links.add([id, to].map((x) => x.slice(8)).sort().join(' '));
    }
  }
  const want = ['low-door stone-landing', 'long-scree stone-landing', 'goat-terraces long-scree', 'goat-terraces high-terraces', 'high-terraces new-pond', 'long-scree yoke-field', 'fallen-section long-scree',
    'bend goat-terraces', 'bend fallen-section', 'drowned-quarry fallen-section', 'drowned-quarry yoke-field', 'bend wind-gallery', 'block-road drowned-quarry',
    'culvert wind-gallery', 'eagle-shelf wind-gallery', 'culvert hand-wall', 'eagle-shelf hand-wall', 'eagle-shelf listening-stone', 'foremans-tower hand-wall',
    'hand-wall inner-gate', 'block-road foremans-tower', 'fold foremans-tower', 'fold inner-gate', 'inner-gate listening-stone', 'listening-stone long-stair',
    'drum-yard inner-gate', 'long-stair new-forge', 'long-stair walls-crown', 'drum-yard new-forge', 'new-forge stone-table', 'stone-table walls-crown',
    'muster-ground stone-table', 'drum-yard muster-ground', 'cook-pits stone-table', 'high-seat muster-ground'];
  assert.deepEqual([...links].sort(), want.sort());
});

test('getting there: "travel rampart" from Dockside, at any level, and "travel docks" back', () => {
  const w = world({ at: DOCKS, level: 6 });
  const look = w.say('look');
  assert.match(look, /Captain Ruta Maslen is here, knocking ice off a rope/);
  assert.match(look, /From here you can travel: .*rampart/);
  assert.match(w.say('talk ruta'), /Say 'travel rampart' when you're ready\. You'll want to be seventy, or as good as/);
  assert.match(w.say('look ruta'), /one gold tooth/);
  assert.match(w.say('travel rampart').replace(/\s+/g, ' '), /shoulders out through the harbor ice.*You jump\..*The Stone Landing/);
  assert.equal(w.ch.room, P('stone-landing'));
  assert.match(w.say('travel docks').replace(/\s+/g, ' '), /Ruta throws you a rope without slowing down/);
  assert.equal(w.ch.room, DOCKS);
});

test('campsite and menhir four rooms apart; no attackers in or next to the safe rooms; 21 rooms without a band', () => {
  const w = world();
  const { rooms } = w.game;
  assert.equal(rooms[P('low-door')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith('rampart/') && rooms[id].menhir), [P('bend')]);
  assert.equal(w.combat.monstersIn(P('bend')).length, 0);
  const dist = reach(rooms, P('low-door'));
  assert.equal(dist[P('bend')], 4);
  assert.equal(Object.keys(dist).length, 27, 'every room can be walked to');
  for (const room of [P('low-door'), P('stone-landing')]) {
    for (const r of [room, ...Object.values(rooms[room].exits)]) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
  const bands = [...new Set(w.combat.slots.filter((s) => s.group && s.group.band && s.room.startsWith('rampart/')).map((s) => s.room))];
  const quiet = reach(rooms, P('stone-landing'), bands);
  assert.equal(Object.keys(quiet).length, 21);
  for (const id of ['hand-wall', 'listening-stone', 'new-forge', 'stone-table']) assert.ok(P(id) in quiet, id);
  assert.ok(Object.values(rooms[P('foremans-tower')].exits).includes(P('fold')) && P('foremans-tower') in quiet);
});

test('the 19 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const T = world().combat.templates;
  const want = {
    'terrace-ram': [71, 'ordinary', '', '', ''], 'mortar-worm': [72, 'ordinary', '', 'frost', ''], 'yoked-shade': [73, 'ordinary', 'sight', '', ''],
    'mountain-beaver': [72, 'ordinary', '', '', ''], // Half the Water (design/archive/side-stories-draft.md)
    'quarry-snail': [68, 'tough', '', 'lightning', ''], hauler: [65, 'ordinary', 'sight', '', ''], 'rime-bat': [74, 'ordinary', 'sight', 'fire', 'frost'],
    'wall-mender': [75, 'ordinary', '', '', 'fire'], 'brass-foreman': [76, 'ordinary', 'sight', 'lightning', 'fire'], 'deaf-sentry': [76, 'ordinary', '', '', ''],
    'fold-guard': [62, 'ordinary', 'sight', '', ''], 'gate-spear': [68, 'ordinary', 'sight', '', ''], 'war-hound': [77, 'ordinary', 'sight', '', ''],
    'drum-runner': [64, 'ordinary', 'sight', '', ''], 'unbowed-smith': [78, 'ordinary', '', 'frost', 'fire'], 'pit-cook': [72, 'tough', '', '', 'fire'],
    champion: [70, 'ordinary', 'sight', '', ''], 'marshal-skarn': [73, 'named', '', '', ''], ymra: [80, 'named', '', '', ''],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('rampart/')).length, 19);
  for (const [id, row] of Object.entries(want)) {
    const t = T[P(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  const having = (flag) => Object.keys(want).filter((id) => T[P(id)].flags.includes(flag));
  assert.deepEqual(having('animal'), ['terrace-ram', 'mortar-worm', 'mountain-beaver', 'quarry-snail', 'rime-bat', 'war-hound']);
  assert.deepEqual(having('undead'), ['yoked-shade']);
});

test('five bands, at the approved room levels', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('rampart/')) bands[s.room.slice(8)] = [s.group.slots.length, s.group.band, w.combat.templates[s.template].level];
  assert.deepEqual(bands, { 'block-road': [2, 74, 65], fold: [3, 76, 62], 'inner-gate': [2, 77, 68], 'drum-yard': [3, 78, 64], 'muster-ground': [2, 79, 70] });
});

test('Ymra is huge and waits; she and Skarn may drop their weapons', () => {
  const w = world({ level: 80, at: P('high-seat') });
  const [m] = w.combat.monstersIn(P('high-seat'));
  assert.deepEqual([m.maxHits, m.min, m.max], [524, 70, 110], 'for one player: 26% of 2,016 Hits, 115% of 61-96');
  assert.equal(w.player.fight || null, null, 'she never attacks first');
  assert.match(w.say('look ymra'), /would be a hard fight alone, and gets stronger with everyone who joins in/);
  const T = w.combat.templates;
  assert.ok(T[P('ymra')].loot.some((l) => l.item === P('breakers-maul') && l.chance === 50));
  assert.ok(T[P('marshal-skarn')].loot.some((l) => l.item === P('skarns-knife') && l.chance === 50));
});

test('the four rare items', () => {
  const I = world().game.inventory.templates;
  const row = (id) => { const t = I[P(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('skarns-knife'), ['axe', 80, 'rare', 'fire', true]);
  assert.deepEqual(row('breakers-maul'), ['maul', 80, 'rare', 'lightning', true]);
  assert.deepEqual(row('grandmothers-ring'), ['wrists', 75, 'rare', { wil: 7 }, true]);
  assert.deepEqual(row('oskels-rag'), ['back', 80, 'rare', { str: 7 }, true]);
});

test('Gritha and Oskel each offer a daily and a story; Oskel warns about the chair', () => {
  const w = world({ at: P('low-door') });
  assert.match(w.say('talk gritha'), /Mind the step[\s\S]*1\. Fewer Backs \(a daily patrol, suggested level 74\)\n {2}2\. The Shepherd's Count \(a story quest, suggested level 76\)/);
  w.ch.room = P('culvert');
  assert.match(w.say('look'), /Oskel is here, being a bush\./);
  assert.match(w.say('talk oskel'), /who the little ones were for[\s\S]*1\. The Brass Voice \(a daily patrol, suggested level 76\)\n {2}2\. Small Collars \(a story quest, suggested level 79\)/);
  w.ch.quests = { active: {}, done: { 'small-collars': Date.now(), 'the-brass-voice': Date.now() } };
  assert.match(w.say('talk oskel'), /Bring friends, or stand aside\./);
});

test('both dailies, played through', () => {
  const w = world({ at: P('low-door') });
  w.say('talk gritha'); w.say('accept 1');
  w.ch.room = P('block-road');
  w.killOne(P('hauler'));
  assert.match(w.killOne(P('hauler')), /Fewer Backs: done/);
  w.ch.room = P('low-door');
  assert.match(w.say('talk gritha'), /two more in the morning[\s\S]*You are paid 9 silver moons\.[\s\S]*You gain 3150 experience\./);
  w.ch.room = P('culvert');
  w.say('talk oskel'); w.say('accept 1');
  w.ch.room = P('foremans-tower');
  assert.match(w.killOne(P('brass-foreman')), /The Brass Voice: done/);
  w.ch.room = P('culvert');
  assert.match(w.say('talk oskel'), /it keeps them angry[\s\S]*You are paid 5 silver moons\.[\s\S]*You gain 3250 experience\./);
});

// Each story step, every way. "kills" is how many the fight takes.
const WAYS = [
  ['the-shepherds-count', 0, 'hand-wall', 'read handprints', /Every thumb points up the hill/, /eight new hands in clay/, /pushes you gently to the right/, 1],
  ['the-shepherds-count', 1, 'fold', 'read tally board', /The guards hadn't known/, /on their hands and knees/, /goes out through it first/, 3],
  ['small-collars', 0, 'listening-stone', 'read dates', /the tyrants' engine/, /you know the tune/, /hums you a bit of a tune/, 1],
  ['small-collars', 1, 'new-forge', 'read label', /for their own good/, /They'd fit you/, /only until it's safe/, 1],
  ['small-collars', 2, 'stone-table', 'read orders', /The bread is Iron Torvah/, /a small collar on every pebble/, /can't get it off/, 1],
];
for (const [quest, step, room, read, study, sneak, pray, kills] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 79, at: P(room), empty });
      w.ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} };
      return w;
    };
    const s = S.quests[quest].steps[step];
    for (const [cmd, want] of [[read, study], ['sneak', sneak], ['pray', pray]]) {
      const out = at().say(cmd);
      assert.match(out, want, cmd);
      assert.ok(out.includes(s.done), `${cmd} finishes the step: ${out}`);
    }
    const w = at(false);
    let out = w.killOne(s.fight.monster);
    for (let n = 1; n < kills; n++) {
      assert.ok(!out.includes(s.done), `${n} of ${kills} is not enough`);
      out = w.killOne(s.fight.monster);
    }
    if (s.fight.text) assert.ok(out.includes(s.fight.text));
    assert.ok(out.includes(s.done), 'the fight finishes it too');
  });
}

test('handing in The Shepherd\'s Count: the ring, the full house, the empty Fold and the eight hands', () => {
  const w = world({ at: P('low-door'), empty: true });
  assert.match(w.see(P('low-door')), /Eight of them are still folded/);
  w.ch.quests = { active: { 'the-shepherds-count': { step: 2, n: 0 } }, done: {} };
  assert.match(w.say('talk gritha'), /It'll go round your wrist[\s\S]*You are paid 34 gold towers\.\nYou receive Gritha's grandmother's ring \(rare\)\.[\s\S]*You gain 19400 experience\./);
  w.say('wear ring');
  assert.equal(w.ch.equipment.wrists.t, P('grandmothers-ring'));
  assert.match(w.see(P('low-door')), /hardly room to step between them/);
  assert.match(w.see(P('fold')), /lie in a heap by the gate/);
  assert.match(w.see(P('hand-wall')), /eight hands in dry clay/);
  assert.match(w.say('talk gritha'), /I counted them last night/);
});

test('handing in Small Collars: the cloak, the missing box, the eaten crust and Oskel in the open', () => {
  const w = world({ level: 80, at: P('culvert'), empty: true });
  w.ch.quests = { active: { 'small-collars': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk oskel'), /It's good cloth, though[\s\S]*You are paid 36 gold towers\.\nYou receive Oskel's red rag \(rare\)\.[\s\S]*You gain 20100 experience\./);
  w.say('wear rag');
  assert.equal(w.ch.equipment.back.t, P('oskels-rag'));
  assert.match(w.say('look'), /sitting in front of the drain, not in it/);
  assert.match(w.say('look oskel'), /sitting in the open/);
  assert.match(w.see(P('new-forge')), /where a box used to stand/);
  assert.match(w.see(P('stone-table')), /somebody has eaten it/);
  assert.match(w.say('talk oskel'), /One of them waved/);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /The Giant's Rampart\*?\*? \(levels 70 to 80\): "travel rampart" from Dockside/);
  assert.match(w.say('help commands'), /Dockside, by ship, to the Giant's Rampart/);
});
