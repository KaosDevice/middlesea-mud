// Levels 60 to 70, half B: below the engine (approved by the user on 15
// December 2026, design/archive/below-draft.md): 25 rooms in the shut halls and the
// cult's halls; 18 monsters, with five bands, the Speaker and the Coiled
// Saint; and Tessik's and Izhra Vargh's dailies and stories.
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
const B = (id) => `below/${id}`;
const TALLY = 'deep-ice/tally-house';
const THROAT = 'deep-ice/throat';

function world({ level = 66, at = B('open-door'), empty = false } = {}) {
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
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist) && to.startsWith('below/') && !avoid.includes(to)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  return dist;
}

test('the map: 26 rooms (one for The Good Plates), every way has a way back, and the approved links', () => {
  const { rooms } = world().game;
  const ids = Object.keys(rooms).filter((id) => id.startsWith('below/'));
  assert.equal(ids.length, 26);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  const links = new Set();
  for (const id of ids) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
      if (to.startsWith('below/')) links.add([id, to].map((x) => x.slice(6)).sort().join(' '));
    }
  }
  const want = ['open-door wardens-post', 'open-door scratched-door', 'cold-kitchens scratched-door', 'cold-kitchens scullery', 'scratched-door shed-gallery', 'root shed-gallery',
    'lost-camp shed-gallery', 'shed-gallery sleepers-hall', 'cold-kitchens lost-camp', 'drain root', 'drain sleepers-hall', 'counting-stair sleepers-hall',
    'counting-stair lost-camp', 'drain drains-foot', 'counting-stair stairs-foot', 'drains-foot mask-makers-row', 'mask-makers-row stairs-foot',
    'drains-foot hall-of-hands', 'mask-makers-row quiet-street', 'stairs-foot teaching-room', 'hall-of-hands quiet-street', 'quiet-street teaching-room',
    'hall-of-hands silted-pool', 'lightless-garden quiet-street', 'long-table teaching-room', 'lightless-garden silted-pool', 'lightless-garden long-table',
    'last-door lightless-garden', 'dig last-door', 'last-door robing-room', 'edge last-door', 'dig high-nest', 'listening-cell robing-room'];
  assert.deepEqual([...links].sort(), want.sort());
});

test('getting there: down the Throat, or "travel below", and "travel tally" back', () => {
  const w = world({ at: THROAT, level: 45 });
  assert.match(w.say('look').replace(/\s+/g, ' '), /All of them are shut but one, and that one was opened from the inside\./);
  w.say('down');
  assert.equal(w.ch.room, B('open-door'));
  w.say('up');
  assert.equal(w.ch.room, THROAT);
  w.ch.room = TALLY;
  assert.match(w.say('look'), /From here you can travel: .*below/);
  assert.match(w.say('travel below').replace(/\s+/g, ' '), /Grusha moves a shelf\..*you can hear her counting\..*The Wardens' Post/);
  assert.equal(w.ch.room, B('wardens-post'));
  w.say('travel tally');
  assert.equal(w.ch.room, TALLY);
});

test('campsite and menhir four rooms apart; no attackers in or next to the safe rooms; the quiet way down', () => {
  const w = world();
  const { rooms } = w.game;
  assert.equal(rooms[B('wardens-post')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith('below/') && rooms[id].menhir), [B('root')]);
  assert.equal(w.combat.monstersIn(B('root')).length, 0);
  const dist = reach(rooms, B('wardens-post'));
  assert.equal(dist[B('root')], 4);
  assert.equal(Object.keys(dist).length, 26, 'every room can be walked to');
  for (const room of [B('wardens-post'), B('open-door'), THROAT]) {
    const near = [room, ...(room === THROAT ? [] : Object.values(rooms[room].exits))];
    for (const r of near) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
  const bands = w.combat.slots.filter((s) => s.group && s.group.band && s.room.startsWith('below/')).map((s) => s.room);
  const quiet = reach(rooms, B('open-door'), [...new Set(bands)]);
  for (const id of ['last-door', 'edge', 'robing-room', 'listening-cell']) assert.ok(B(id) in quiet, id);
});

test('the 19 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const T = world().combat.templates;
  const want = {
    'turned-guardian': [61, 'ordinary', '', '', 'fire'], 'empty-skin': [62, 'ordinary', '', 'fire', ''], 'larder-toad': [58, 'tough', '', 'frost', ''],
    'brass-scullion': [62, 'ordinary', '', 'lightning', ''], // The Good Plates (design/archive/side-stories-draft.md)
    'drain-crawler': [63, 'ordinary', 'sight', 'fire', ''], 'woken-sleeper': [54, 'ordinary', 'sight', 'frost', ''], 'stair-guard': [51, 'ordinary', 'sight', '', ''],
    'white-crab': [64, 'ordinary', '', '', ''], 'mask-maker': [65, 'ordinary', '', '', ''], 'hand-taker': [57, 'ordinary', 'sight', '', ''],
    'cult-teacher': [66, 'ordinary', 'sight', '', ''], 'pool-mother': [61, 'tough', '', 'lightning', ''], 'garden-walker': [67, 'ordinary', '', 'fire', ''],
    feaster: [54, 'ordinary', 'sight', '', ''], 'door-warden': [68, 'ordinary', '', 'lightning', 'fire'], digger: [60, 'ordinary', 'sight', '', ''],
    'hollow-sailor': [69, 'ordinary', 'sight', '', ''], speaker: [63, 'named', '', 'frost', ''], 'coiled-saint': [70, 'named', '', 'frost', ''],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('below/')).length, 19);
  for (const [id, row] of Object.entries(want)) {
    const t = T[B(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  const having = (flag) => Object.keys(want).filter((id) => T[B(id)].flags.includes(flag));
  assert.deepEqual(having('animal'), ['larder-toad', 'drain-crawler', 'white-crab']);
  assert.deepEqual(having('undead'), ['hollow-sailor']);
});

test('five bands, at the approved room levels', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith('below/')) bands[s.room.slice(6)] = [s.group.slots.length, s.group.band, w.combat.templates[s.template].level];
  assert.deepEqual(bands, { 'sleepers-hall': [2, 63, 54], 'counting-stair': [3, 65, 51], 'hall-of-hands': [2, 66, 57], 'long-table': [3, 68, 54], dig: [2, 69, 60] });
});

test('the Coiled Saint is huge and waits; it and the Speaker may drop their weapons', () => {
  const w = world({ level: 70, at: B('high-nest') });
  const [m] = w.combat.monstersIn(B('high-nest'));
  assert.equal(R.monsterStats(70, 'named', true).hits, 1776);
  assert.deepEqual([m.maxHits, m.min, m.max], [515, 62, 96], 'for one player: 29% of its Hits, 115% of 54-84');
  assert.equal(w.player.fight || null, null, 'it never attacks first');
  assert.match(w.say('look saint'), /would be a hard fight alone, and gets stronger with everyone who joins in/);
  const T = w.combat.templates;
  assert.ok(T[B('coiled-saint')].loot.some((l) => l.item === B('saints-rib') && l.chance === 50));
  assert.ok(T[B('speaker')].loot.some((l) => l.item === B('speakers-fang') && l.chance === 50));
});

test('the four rare items', () => {
  const I = world().game.inventory.templates;
  const row = (id) => { const t = I[B(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('speakers-fang'), ['dagger', 70, 'rare', 'lightning', true]);
  assert.deepEqual(row('saints-rib'), ['bow', 70, 'rare', 'frost', true]);
  assert.deepEqual(row('wardens-ring'), ['finger', 65, 'rare', { spi: 6 }, true]);
  assert.deepEqual(row('downward-compass'), ['trinket', 70, 'rare', { hea: 6 }, true]);
});

test('Tessik and Izhra each offer a daily and a story; Tessik warns about the nest', () => {
  const w = world({ at: B('wardens-post') });
  assert.match(w.say('talk tessik'), /There is tea[\s\S]*1\. Back to Bed \(a daily patrol, suggested level 63\)\n {2}2\. The Shut Door \(a story quest, suggested level 66\)/);
  w.ch.room = B('lost-camp');
  assert.match(w.say('talk ilse'), /I'd put wax in[\s\S]*1\. Rest, Bosun \(a daily patrol, suggested level 69\)\n {2}2\. What They Dig \(a story quest, suggested level 69\)/);
  w.ch.room = B('wardens-post');
  w.ch.quests = { active: {}, done: { 'the-shut-door': Date.now() } };
  assert.match(w.say('talk tessik'), /there are two of us[\s\S]*Back to Bed/);
  w.ch.quests.done['back-to-bed'] = Date.now();
  assert.match(w.say('talk tessik'), /Take friends, or leave her her skins\./);
});

test('both dailies, played through', () => {
  const w = world({ at: B('wardens-post') });
  w.say('talk tessik'); w.say('accept 1');
  w.ch.room = B('sleepers-hall');
  w.killOne(B('woken-sleeper'));
  assert.match(w.killOne(B('woken-sleeper')), /Back to Bed: done/);
  w.ch.room = B('wardens-post');
  assert.match(w.say('talk tessik'), /a great many shelves[\s\S]*You are paid 6 silver moons\.[\s\S]*You gain 2700 experience\./);
  w.ch.room = B('lost-camp');
  w.say('talk ilse'); w.say('accept 1');
  w.ch.room = B('listening-cell');
  assert.match(w.killOne(B('hollow-sailor')), /Rest, Bosun: done/);
  w.ch.room = B('lost-camp');
  assert.match(w.say('talk ilse'), /I'd like him to have the night[\s\S]*You are paid 1 gold tower, 4 silver moons\.[\s\S]*You gain 2822 experience\./); // a little under 2950: below its level
});

// Each story step, every way. "kills" is how many the fight takes.
const WAYS = [
  ['the-shut-door', 0, 'scratched-door', 'read scratches', /a palm with four claws/, /like somebody holding an arm/, /two clawed feet, walking/, 1],
  ['the-shut-door', 2, 'hall-of-hands', 'read price list', /They unchain her and give her to you/, /She holds out her wrist/, /every glove on the wall makes a fist/, 2],
  ['what-they-dig', 0, 'teaching-room', 'read slate', /There are five pictures/, /back bench/, /goes on wiping/, 1],
  ['what-they-dig', 1, 'robing-room', 'read roll', /It has never seen us\./, /there.s air coming through/, /half a word ahead/, 1],
  ['what-they-dig', 2, 'dig', 'read label', /Wet\. Do not use\./, /The picks never miss a stroke/, /go home, in step/, 2],
];
for (const [quest, step, room, read, study, sneak, pray, kills] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 69, at: B(room), empty });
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
    if (kills === 2) {
      assert.ok(!out.includes(s.done), 'one of two is not enough');
      assert.match(out, /: 1 of 2\.\)/);
      out = w.killOne(s.fight.monster);
      assert.ok(out.includes(s.fight.text));
    }
    assert.ok(out.includes(s.done), 'the fight finishes it too');
  });
}

test('handing in The Shut Door: the ring, Issa, the wedge and the empty hook', () => {
  const w = world({ at: B('wardens-post'), empty: true });
  assert.ok(!/Issa is here/.test(w.say('look')));
  assert.match(w.say('look issa'), /You don't see/);
  assert.match(w.see(B('open-door')), /It swings a little/);
  w.ch.quests = { active: { 'the-shut-door': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk tessik'), /wake me if you see me nodding[\s\S]*You are paid 29 gold towers\.\nYou receive the warden's ring \(rare\)\.[\s\S]*You gain 16800 experience\./);
  assert.match(w.say('look'), /Issa is here, in the other chair/);
  assert.match(w.say('look issa'), /A lizard woman/);
  assert.match(w.say('talk issa'), /it was my hand/);
  assert.match(w.say('look ring'), /lizard's finger/);
  assert.match(w.see(B('wardens-post')), /Both of the chairs are in use/);
  assert.match(w.see(B('open-door')), /wedged it open with a stone/);
  assert.match(w.see(B('hall-of-hands')), /One hook at the far end is empty/);
});

test('handing in What They Dig: the compass, the fallen tunnel and the quiet Edge', () => {
  const w = world({ level: 70, at: B('lost-camp'), empty: true });
  assert.match(w.see(B('edge')), /they move out by a finger's width/);
  w.ch.quests = { active: { 'what-they-dig': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk ilse'), /which way that is[\s\S]*You are paid 31 gold towers\.\nYou receive a compass that points down \(rare\)\.[\s\S]*You gain 17600 experience\./);
  assert.match(w.say('wear compass'), /You wear the compass that points down/);
  assert.ok(Object.values(w.ch.equipment).some((i) => i.t === B('downward-compass')));
  assert.match(w.see(B('edge')), /They've stopped moving/);
  assert.match(w.see(B('dig')), /a heap of broken stone/);
  assert.match(w.say('talk ilse'), /It hasn't moved much since/);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /Below the engine\*?\*? \(levels 60 to 70\): "travel below" from the deep ice's Tally House/);
  assert.match(w.say('help commands'), /the deep ice's Tally House to the halls below the engine/);
});
