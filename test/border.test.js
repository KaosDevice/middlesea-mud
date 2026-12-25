// Levels 80 to 90, half B: the Empire's border (approved by the user on 15
// December 2026, design/archive/border-draft.md): 25 rooms, 18 monsters with five
// bands, Ozh-Rin and the two warlords, who weaken each other; the way in on
// foot and by pony; and Benka's, Ruu's and Sorai's dailies and stories.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');
const { layoutWorld } = require('../server/map');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const P = (id) => `border/${id}`;
const WALL = 'west-square/east-wall';

function world({ level = 86, at = P('grass-sea'), empty = false } = {}) {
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
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist) && to.startsWith('border/') && !avoid.includes(to)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  return dist;
}

test('the map: 26 rooms (one for The Smith\'s Hammer), every way has a way back, and the approved links', () => {
  const { rooms } = world().game;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('border/'));
  assert.equal(ids.length, 26);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  const links = new Set();
  for (const id of ids) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
      links.add([id, to].map((x) => x.replace('border/', '')).sort().join(' '));
    }
  }
  const want = ['granary way-house', 'granary shrine-grove', 'forge-yard shrine-grove', 'grass-sea way-house', 'granary milestones', 'burnt-village shrine-grove', 'grass-sea milestones',
    'burnt-village milestones', 'drowned-paddies milestones', 'burnt-village leaning-stone', 'drowned-paddies leaning-stone', 'beast-wastes/eastward-lookout grass-sea',
    'ninth-fire shrine-grove', 'burnt-village wall-road', 'copying-room pony-lines', 'pantry-door pony-lines', 'copying-room ninth-fire', 'pony-lines wall-road',
    'pantry-door tenth-fire', 'ninth-fire wall-road', 'tenth-fire wall-road', 'killing-ground ninth-fire', 'powder-house wall-road', 'eleventh-fire tenth-fire',
    'killing-ground powder-house', 'eleventh-fire powder-house', 'tent-sea tenth-fire', 'eleventh-fire wrong-way-picket', 'ground-between siege-yard',
    'ground-between quiet-camp', 'siege-yard wrong-way-picket', 'ground-between tent-sea', 'larder quiet-camp', 'tent-sea wrong-way-picket', 'larder tent-sea',
    'twelfth-fire wrong-way-picket', 'hungry-camp tent-sea', 'hungry-camp twelfth-fire'];
  assert.deepEqual([...links].sort(), want.sort());
});

test('the map draws every path on one floor straight', () => {
  const { rooms } = world().game;
  const pos = layoutWorld(rooms).border;
  const STEP = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
  for (const [id, [x, y, z]] of Object.entries(pos)) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      // Straight, though not always one step: the Forge Yard would land on the
      // Siege Yard, so the map widens there (server/map.js).
      if (STEP[dir] && pos[to]) assert.deepEqual([Math.sign(pos[to][0] - x), Math.sign(pos[to][1] - y), pos[to][2]], [...STEP[dir], z], `${id} ${dir}`);
    }
  }
});

test('getting there: "travel border" from the east wall, at any level, "travel wall" back, or on foot', () => {
  const w = world({ at: WALL, level: 6 });
  const look = w.say('look');
  assert.match(look, /From here you can travel: .*border/);
  assert.match(look, /The guards will lower you on the rope/, 'the rope is still there');
  assert.match(w.say('talk dorn'), /say 'travel border'\. You'll want to be eighty\. The Red Jaw were the ones who got left behind\./);
  assert.match(w.say('travel border').replace(/\s+/g, ' '), /a very large hat is holding two ponies.*there's grass\..*The Grass Sea/i);
  assert.equal(w.ch.room, P('grass-sea'));
  assert.match(w.say('travel wall').replace(/\s+/g, ' '), /Dorn lets down the rope.*On the East Wall/);
  assert.equal(w.ch.room, WALL);
  const f = world({ at: 'beast-wastes/eastward-lookout', empty: true });
  assert.match(f.say('east'), /The Grass Sea/);
  assert.match(f.say('west'), /The Eastward Lookout/);
});

test('campsite and menhir four rooms apart; no attackers in or next to the safe rooms; 21 rooms without a band', () => {
  const w = world();
  const { rooms } = w.game;
  assert.equal(rooms[P('way-house')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith('border/') && rooms[id].menhir), [P('leaning-stone')]);
  assert.equal(w.combat.monstersIn(P('leaning-stone')).length, 0);
  const dist = reach(rooms, P('way-house'));
  assert.equal(dist[P('leaning-stone')], 4);
  assert.equal(Object.keys(dist).length, 26, 'every room can be walked to');
  for (const room of [P('way-house'), P('grass-sea')]) {
    for (const r of [room, ...Object.values(rooms[room].exits)]) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
  const bands = [...new Set(w.combat.slots.filter((s) => s.group && s.group.band && s.room.startsWith('border/')).map((s) => s.room))];
  const quiet = reach(rooms, P('grass-sea'), bands);
  assert.equal(Object.keys(quiet).length, 21);
  for (const q of ['nobody-rode-out', 'two-tents', 'all-is-well']) {
    for (const s of S.quests[q].steps) if (s.room !== P('tenth-fire')) assert.ok(s.room in quiet, s.room);
  }
});

test('the 19 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const T = world().combat.templates;
  const want = {
    'granary-worm': [78, 'tough', '', 'fire', ''], 'paddy-heron': [82, 'ordinary', '', 'lightning', ''], reaver: [75, 'ordinary', 'sight', 'fire', ''],
    'shield-maker': [82, 'ordinary', '', 'fire', ''], // The Smith's Hammer (design/archive/side-stories-draft.md)
    'shrine-sitter': [83, 'ordinary', '', '', ''], 'ink-drinker': [84, 'ordinary', '', 'fire', ''], gnawer: [72, 'ordinary', 'sight', 'fire', ''],
    'door-sergeant': [85, 'ordinary', 'sight', '', ''], 'cellar-centipede': [85, 'ordinary', '', 'frost', ''], 'coat-on-a-pole': [86, 'ordinary', '', 'fire', 'frost'],
    'shield-breaker': [78, 'ordinary', 'sight', 'fire', ''], 'picket-owl': [87, 'ordinary', '', 'fire', ''], 'tent-guard': [74, 'ordinary', 'sight', 'fire', ''],
    'siege-beast': [82, 'tough', '', 'lightning', ''], 'fire-tender': [88, 'ordinary', 'sight', '', 'fire'], butcher: [80, 'ordinary', 'sight', 'frost', ''],
    ozrek: [83, 'named', '', 'fire', ''], khorvun: [90, 'named', '', 'frost', ''], yaghra: [90, 'named', '', 'fire', ''],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('border/')).length, 19);
  for (const [id, row] of Object.entries(want)) {
    const t = T[P(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  const having = (flag) => Object.keys(want).filter((id) => T[P(id)].flags.includes(flag));
  assert.deepEqual(having('animal'), ['granary-worm', 'paddy-heron', 'cellar-centipede', 'siege-beast']);
  assert.deepEqual(having('undead'), ['door-sergeant']);
  assert.deepEqual(having('huge'), ['khorvun', 'yaghra']);
});

test('five bands, at the approved room levels', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('border/')) bands[s.room.slice(7)] = [s.group.slots.length, s.group.band, w.combat.templates[s.template].level];
  assert.deepEqual(bands, { 'burnt-village': [2, 84, 75], 'tenth-fire': [3, 86, 72], 'killing-ground': [2, 87, 78], 'tent-sea': [3, 88, 74], larder: [2, 89, 80] });
});

test('the warlords are huge and wait; when one dies the other has a quarter fewer Hits, and shows it', () => {
  for (const [dead, deadRoom, left, leftRoom, words] of [
    ['yaghra', 'quiet-camp', 'khor-tae', 'hungry-camp', /They've gone to see what Yagh-Seo had in her tent\./],
    ['khorvun', 'hungry-camp', 'yagh-seo', 'quiet-camp', /There used to be rows behind her\./]]) {
    const w = world({ level: 90, at: P(leftRoom) });
    const [m] = w.combat.monstersIn(P(leftRoom));
    // For one player: 41% and 30% of 2,256 Hits, and 115% of 69-106.
    const alone = dead === 'yaghra' ? 925 : 677;
    assert.deepEqual([m.maxHits, m.min, m.max], [alone, 79, 121]);
    assert.equal(w.player.fight || null, null, 'never attacks first');
    const before = w.say(`look ${left}`);
    assert.match(before, /would be a hard fight alone, and gets stronger with everyone who joins in/);
    assert.doesNotMatch(before, words);
    w.ch.room = P(deadRoom);
    w.killOne(P(dead));
    w.player.fight = null;
    w.ch.room = P(leftRoom);
    assert.match(w.say(`look ${left}`).replace(/\s+/g, ' '), words);
    assert.deepEqual([m.hits, m.maxHits], [Math.floor(alone * 0.75), Math.floor(alone * 0.75)]);
  }
});

test('Ozh-Rin and the warlords may drop their weapons; the six rare items', () => {
  const w = world();
  const T = w.combat.templates;
  for (const [m, item] of [['ozrek', 'second-tongue'], ['khorvun', 'gate-eaters-cleaver'], ['yaghra', 'patient-bow']]) assert.ok(T[P(m)].loot.some((l) => l.item === P(item) && l.chance === 50), m);
  const I = w.game.inventory.templates;
  const row = (id) => { const t = I[P(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('second-tongue'), ['dagger', 90, 'rare', 'frost', true]);
  assert.deepEqual(row('gate-eaters-cleaver'), ['greataxe', 90, 'rare', 'fire', true]);
  assert.deepEqual(row('patient-bow'), ['bow', 90, 'rare', 'lightning', true]);
  assert.deepEqual(row('pantry-key'), ['neck', 85, 'rare', { spi: 8 }, true]);
  assert.deepEqual(row('ruus-post-belt'), ['waist', 90, 'rare', { hea: 8 }, true]);
  assert.deepEqual(row('sorais-brush-case'), ['trinket', 90, 'rare', { int: 8 }, true]);
});

test('Benka and Ruu each offer a daily and a story, Sorai a story; Ruu warns about the warlords', () => {
  const w = world({ at: P('way-house') });
  assert.match(w.say('look'), /Benka is here, stirring something that's mostly water\./);
  assert.match(w.say('talk benka'), /have you eaten\?[\s\S]*1\. Off My Rice \(a daily patrol, suggested level 82\)\n {2}2\. Nobody Rode Out \(a story quest, suggested level 85\)/);
  w.ch.room = P('pony-lines');
  assert.match(w.say('talk ruu'), /I'm just fast[\s\S]*1\. The Night Round \(a daily patrol, suggested level 86\)\n {2}2\. Two Tents \(a story quest, suggested level 88\)/);
  w.ch.quests = { active: {}, done: { 'two-tents': Date.now(), 'the-night-round': Date.now() } };
  assert.match(w.say('talk ruu'), /see those two by yourself[\s\S]*I got their ponies\./);
  w.ch.room = P('ninth-fire');
  assert.match(w.say('talk sorai'), /I said it to you[\s\S]*good handwriting[\s\S]*All Is Well: a story quest, suggested level 89/);
});

test('both dailies, played through', () => {
  const w = world({ at: P('way-house') });
  w.say('talk benka'); w.say('accept 1');
  w.ch.room = P('drowned-paddies');
  assert.match(w.killOne(P('paddy-heron')), /Off My Rice: done/);
  w.ch.room = P('way-house');
  assert.match(w.say('talk benka'), /always another one[\s\S]*You are paid 5 silver moons\.[\s\S]*You gain 3500 experience\./);
  w.ch.room = P('pony-lines');
  w.say('talk ruu'); w.say('accept 1');
  w.ch.room = P('eleventh-fire');
  assert.match(w.killOne(P('coat-on-a-pole')), /The Night Round: done/);
  w.ch.room = P('pony-lines');
  assert.match(w.say('talk ruu'), /people who aren't coats[\s\S]*You are paid 5 silver moons\.[\s\S]*You gain 3650 experience\./);
});

// Each story step, every way. "kills" is how many the fight takes.
const WAYS = [
  ['nobody-rode-out', 0, 'powder-house', 'read ticket', /Sand will do for inspection/, /After a while you stop looking/, /shouldn't be any sand in here/, 1],
  ['nobody-rode-out', 1, 'tenth-fire', 'read gate book', /Sergeant is staying to argue with him/, /through the guardroom/, /puts it down the right way round/, 3],
  ['nobody-rode-out', 2, 'pantry-door', 'read orders', /I relieve you/, /I thought you were a rat/, /There's a nose in it/, 1],
  ['two-tents', 0, 'wrong-way-picket', 'read orders', /Neither of them has told the other/, /its feathers are up/, /You, I'm not afraid of/, 1],
  ['two-tents', 1, 'siege-yard', 'read notice', /Good dry wood/, /struck by lightning/, /Nobody ever passed it on/, 1],
  ['two-tents', 2, 'ground-between', 'read letters', /You have to do the voice/, /very proud of never reading them/, /exactly as he was given it/, 1],
  ['all-is-well', 0, 'copying-room', 'read letters', /Only until it's mended/, /The last is perfect/, /a good deal thinner/, 1],
  ['all-is-well', 1, 'eleventh-fire', 'read duty board', /there's no name at all/, /put the fire out with the soup/, /sleeves in/, 1],
  ['all-is-well', 2, 'twelfth-fire', 'read order', /you put the fire out/, /It looks really upset/, /on this fort and no other/, 1],
];
for (const [quest, step, room, read, study, sneak, pray, kills] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 89, at: P(room), empty });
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

test('handing in Nobody Rode Out: the key, the open door, and Tamo home', () => {
  const w = world({ at: P('way-house'), empty: true });
  assert.match(w.see(P('pantry-door')), /one small door, and that's shut/);
  assert.doesNotMatch(w.say('look'), /Tamo/);
  w.ch.quests = { active: { 'nobody-rode-out': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk benka'), /I had a stock on[\s\S]*You are paid 38 gold towers\.\nYou receive the pantry key \(rare\)\.[\s\S]*You gain 21700 experience\./);
  w.say('wear key');
  assert.equal(w.ch.equipment.neck.t, P('pantry-key'));
  assert.match(w.say('look'), /telling Tamo that there's plenty of salt in it\.\s+Tamo is here, telling Benka that there isn't\./);
  assert.match(w.say('talk tamo'), /It wants salt/);
  assert.match(w.see(P('pantry-door')), /that's standing open/);
  assert.match(w.say('talk benka'), /I've told him, and he's salted it/);
});

test('handing in Two Tents: the belt, the stool on its side and the arguing drums', () => {
  const w = world({ level: 90, at: P('pony-lines'), empty: true });
  w.ch.quests = { active: { 'two-tents': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk ruu'), /It goes round him twice[\s\S]*You are paid 39 gold towers\.\nYou receive Ruu's post belt \(rare\)\.[\s\S]*You gain 22400 experience\./);
  w.say('wear belt');
  assert.equal(w.ch.equipment.waist.t, P('ruus-post-belt'));
  assert.match(w.see(P('ground-between')), /A stool lies on its side/);
  assert.match(w.see(P('tent-sea')), /The drums have taken sides/);
  assert.match(w.say('talk ruu'), /only listening to the drums/);
});

test('handing in All Is Well: the brush case, the flag, the swept room and the true fires', () => {
  const w = world({ level: 90, at: P('ninth-fire'), empty: true });
  assert.match(w.say('look'), /with her back to the fires/);
  w.ch.quests = { active: { 'all-is-well': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk sorai'), /and some coats[\s\S]*You are paid 40 gold towers\.\nYou receive Sorai's brush case \(rare\)\.[\s\S]*You gain 22700 experience\./);
  w.say('wear case');
  assert.equal(w.ch.equipment.trinket1.t, P('sorais-brush-case'));
  assert.match(w.say('look').replace(/\s+/g, ' '), /an Imperial flag flies over it with a real person underneath.*under the flag, looking at the horde/);
  assert.match(w.say('look sorai'), /still some ink on one elbow/);
  assert.match(w.say('talk sorai'), /I like saying it/);
  assert.match(w.see(P('copying-room')), /The floor has been swept/);
  assert.match(w.see(P('grass-sea')), /gaps in the row of them now/);
  assert.match(w.see(P('eleventh-fire')), /nobody is pretending it isn't/);
  assert.match(w.see(P('twelfth-fire')), /Everybody knows it now/);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /The Empire's border\*?\*? \(levels 80 to 90\): "travel border" from On the East Wall/);
  assert.match(w.say('help commands'), /the east wall, by pony, to the Empire's border/);
});
