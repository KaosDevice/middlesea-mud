// Levels 90 to 100, half B: behind the Last Door (approved by the user on 15
// December 2026, design/archive/last-door-draft.md): 25 rooms, 18 monsters with five
// bands, Hessik and the two group fights; the ways in from Dockside and the
// Wardens' Post; and Marta's, Zofka's, Jarek's and Anezka's dailies and
// stories, which end with the Listener.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');
const { validate } = require('../server/quests');
const { layoutWorld } = require('../server/map');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const AREA = 'last-door/';
const P = (id) => AREA + id;
const DOCKS = 'west-square/dockside';
const POST = 'below/wardens-post';
const STORIES = ['the-night-shift', 'a-place-at-the-table', 'everybody-home'];
const doneAll = (...ids) => Object.fromEntries(ids.map((id) => [id, new Date().toISOString()]));

function world({ level = 96, at = P('doorway'), empty = false } = {}) {
  const pcts = []; const ranges = [];
  const dice = { pcts, ranges, pct: () => (pcts.length ? pcts.shift() : false), range: (lo) => (ranges.length ? ranges.shift() : lo) };
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Runolf');
  made.accounts.finishCharacter(acc, 'Runolf', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level });
  const combat = made.game.combat;
  if (empty) combat.setWorld(combat.templates, []);
  const seen = [];
  const player = made.game.enter(acc, 'Runolf', (t) => seen.push(plain(t)), () => {});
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
    for (const to of Object.values(rooms[r].exits)) if (!(to in dist) && to.startsWith(AREA) && !avoid.includes(to)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  return dist;
}

test('the map: 26 rooms (one for What the Carter Said), every way has a way back, and the approved links', () => {
  const { rooms } = world().game;
  const ids = Object.keys(rooms).filter((id) => id.startsWith(AREA));
  assert.equal(ids.length, 26);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', southeast: 'northwest', northwest: 'southeast' };
  const links = new Set();
  for (const id of ids) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) {
      assert.equal(rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
      links.add([id, to].map((x) => x.replace(AREA, '')).sort().join(' '));
    }
  }
  // The draft's three maps, row by row, and then the ways between the rows.
  const rows = [
    ['quiet-fields', 'bear-wood', 'root', 'forge', 'temple', 'little-house', 'choir-loft', 'stewards-house'],
    ['doorway', 'west-road', 'west-gate', 'west-square', 'long-street', 'market', 'dockside', 'guest-hall', 'listeners-room'],
    ['stream', 'snowfield', 'mine-mouth', 'inn', 'back-lane', 'sick-house', 'herring-girl', 'kings-hall'],
  ];
  const want = rows.flatMap((r) => r.slice(1).map((x, i) => [r[i], x]));
  want.push(['quiet-fields', 'turning-place'], ['quiet-fields', 'doorway'], ['bear-wood', 'west-road'], ['doorway', 'stream'], ['west-road', 'snowfield'], ['west-gate', 'mine-mouth'],
    ['forge', 'west-square'], ['temple', 'long-street'], ['little-house', 'market'], ['west-square', 'inn'],
    ['choir-loft', 'dockside'], ['stewards-house', 'guest-hall'], ['stewards-house', 'listeners-room'], ['dockside', 'herring-girl'], ['guest-hall', 'kings-hall']);
  assert.deepEqual([...links].sort(), want.map((l) => l.sort().join(' ')).sort());
});

test('the map draws every path straight', () => {
  const { rooms } = world().game;
  const pos = layoutWorld(rooms)['last-door'];
  const STEP = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0], southeast: [1, 1], northwest: [-1, -1] };
  for (const [id, [x, y, z]] of Object.entries(pos)) {
    for (const [dir, to] of Object.entries(rooms[id].exits)) assert.deepEqual(pos[to], [x + STEP[dir][0], y + STEP[dir][1], z], `${id} ${dir}`);
  }
});

test('getting there: "travel door" from Dockside or the Wardens\' Post, at any level, and "travel docks" home', () => {
  const w = world({ at: DOCKS, level: 6 });
  assert.match(w.say('look'), /From here you can travel: .*door/);
  assert.match(w.say('travel door').replace(/\s+/g, ' '), /herring and wet dog\. There's no dog\..*locks it again behind you\..*The Doorway/);
  assert.equal(w.ch.room, P('doorway'));
  assert.match(w.say('travel docks').replace(/\s+/g, ' '), /Tessik opens the Last Door.*Dockside/);
  assert.equal(w.ch.room, DOCKS);
  w.say('travel rampart');
  assert.equal(w.ch.room, 'rampart/stone-landing', 'the other ship still sails');
  w.ch.room = POST;
  assert.match(w.say('travel door').replace(/\s+/g, ' '), /Tessik puts down his cup.*The Doorway/);
  assert.equal(w.ch.room, P('doorway'));
  // The Last Door below the engine is still shut.
  const { rooms } = w.game;
  assert.ok(!Object.values(rooms['below/last-door'].exits).some((to) => to.startsWith(AREA)));
  assert.equal(rooms['below/last-door'].journeys.length, 0);
});

test('campsite and menhir apart; no attackers in or next to them; 21 rooms without a band, and every quest room but one', () => {
  const w = world();
  const { rooms } = w.game;
  assert.equal(rooms[P('doorway')].rest, 'campsite');
  assert.deepEqual(Object.keys(rooms).filter((id) => id.startsWith(AREA) && rooms[id].menhir), [P('root')]);
  assert.equal(w.combat.monstersIn(P('root')).length, 0);
  const dist = reach(rooms, P('doorway'));
  assert.equal(dist[P('root')], 3);
  assert.equal(Object.keys(dist).length, 26, 'every room can be walked to');
  for (const room of [P('doorway'), P('root')]) {
    for (const r of [room, ...Object.values(rooms[room].exits)]) assert.ok(!w.combat.monstersIn(r).some((m) => m.flags.includes('aggressive')), r);
  }
  const bands = [...new Set(w.combat.slots.filter((s) => s.group && s.group.band && s.room.startsWith(AREA)).map((s) => s.room))];
  const quiet = reach(rooms, P('doorway'), bands);
  assert.equal(Object.keys(quiet).length, 21);
  for (const [id, q] of Object.entries(S.quests)) {
    if (!S.people[q.giver].room.startsWith(AREA)) continue;
    for (const s of q.steps) {
      const room = s.room || (s.person && S.people[s.person].room) || w.combat.slots.find((x) => x.template === s.monster).room;
      if (room !== P('guest-hall')) assert.ok(room in quiet, `${id}: ${room}`);
    }
  }
});

test('the 19 monsters: levels, kinds, habits, weaknesses as approved', () => {
  const T = world().combat.templates;
  const want = {
    'copied-horse': [92, 'ordinary', '', '', ''], // What the Carter Said (design/archive/side-stories-draft.md)
    'wrong-wolf': [92, 'ordinary', '', 'fire', ''], 'growling-bear': [88, 'tough', '', 'fire', ''], 'copied-footpad': [85, 'ordinary', 'sight', 'lightning', ''],
    'copied-foreman': [93, 'ordinary', '', 'lightning', ''], 'copied-gate-guard': [82, 'ordinary', 'sight', 'lightning', ''], 'copied-smith': [94, 'ordinary', '', '', 'fire'],
    'copied-singer': [96, 'ordinary', '', 'lightning', ''], 'copied-innkeeper': [95, 'ordinary', '', 'fire', ''], 'copied-drunk': [96, 'ordinary', '', 'fire', ''],
    'copied-watchman': [88, 'ordinary', 'sight', 'lightning', ''], 'cult-housekeeper': [97, 'ordinary', '', 'frost', ''], 'copied-haggler': [98, 'ordinary', 'sight', 'lightning', ''],
    'cult-catcher': [84, 'ordinary', 'sight', 'frost', ''], 'herring-gull': [92, 'tough', '', 'fire', ''], 'cult-warden': [90, 'ordinary', 'sight', 'frost', ''],
    hessik: [90, 'named', '', 'frost', ''], 'song-king': [100, 'named', '', 'lightning', ''], sessarine: [100, 'named', '', 'frost', ''],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith(AREA)).length, 19);
  for (const [id, row] of Object.entries(want)) {
    const t = T[P(id)];
    assert.deepEqual([t.level, t.kind, t.flags.includes('aggressive') ? 'sight' : '', (t.weak || []).join(), (t.resists || []).join()], row, id);
  }
  const having = (flag) => Object.keys(want).filter((id) => T[P(id)].flags.includes(flag));
  assert.deepEqual(having('animal'), ['copied-horse', 'wrong-wolf', 'growling-bear', 'herring-gull']);
  assert.deepEqual(having('huge'), ['song-king', 'sessarine']);
});

test('five bands, at the approved room levels', () => {
  const w = world();
  const bands = {};
  for (const s of w.combat.slots) if (s.group && s.group.band && s.room.startsWith(AREA)) bands[s.room.replace(AREA, '')] = [s.group.slots.length, s.group.band, w.combat.templates[s.template].level];
  assert.deepEqual(bands, { snowfield: [2, 94, 85], 'west-gate': [3, 96, 82], 'long-street': [2, 97, 88], dockside: [3, 98, 84], 'guest-hall': [2, 99, 90] });
});

test('the King from the Songs and Sessarine: 2,912 Hits, they wait, and one dying does nothing to the other', () => {
  const w = world({ level: 100, at: P('kings-hall') });
  const [king] = w.combat.monstersIn(P('kings-hall'));
  const [singer] = w.combat.monstersIn(P('choir-loft'));
  for (const id of ['song-king', 'sessarine']) assert.equal(w.combat.templates[P(id)].hits, 2912);
  // For one player: 39% and 35% of that, and 115% of 76-118.
  assert.deepEqual([king.hits, king.maxHits, king.min, king.max], [1136, 1136, 87, 135]);
  assert.deepEqual([singer.hits, singer.maxHits, singer.min, singer.max], [1019, 1019, 87, 135]);
  assert.match(w.say('look king'), /He's about your height\.[\s\S]*would be a hard fight alone, and gets stronger with everyone who joins in/);
  assert.equal(w.player.fight || null, null);
  w.killOne(P('song-king'));
  assert.deepEqual([singer.hits, singer.maxHits], [1019, 1019]);
});

test('Hessik and the two bosses may drop their weapons; the six rare items', () => {
  const w = world();
  const T = w.combat.templates;
  for (const [m, item] of [['hessik', 'stewards-staff'], ['song-king', 'hammer-from-the-songs'], ['sessarine', 'first-singers-mace']]) assert.ok(T[P(m)].loot.some((l) => l.item === P(item) && l.chance === 50), m);
  const I = w.game.inventory.templates;
  const row = (id) => { const t = I[P(id)]; return [t.weapon || t.slot, t.level, t.quality, t.effect || t.bonus, t.unique]; };
  assert.deepEqual(row('stewards-staff'), ['staff', 100, 'rare', 'fire', true]);
  assert.deepEqual(row('hammer-from-the-songs'), ['maul', 100, 'rare', 'lightning', true]);
  assert.deepEqual(row('first-singers-mace'), ['mace', 100, 'rare', 'frost', true]);
  assert.deepEqual(row('matejs-lucky-pick'), ['trinket', 95, 'rare', { str: 9 }, true]);
  assert.deepEqual(row('zofkas-shawl'), ['back', 100, 'rare', { spi: 9 }, true]);
  assert.deepEqual(row('skippers-ring'), ['finger', 100, 'rare', { hea: 9 }, true]);
});

test('the stories come in order; before that, Zofka and Jarek only talk', () => {
  const w = world();
  assert.match(w.say('look'), /folding the same shirts again[\s\S]*knitting something small[\s\S]*a boat with no crew/);
  assert.match(w.say('talk marta'), /He tells jokes[\s\S]*1\. Wrong Wolves \(a daily patrol, suggested level 92\)\n {2}2\. The Night Shift \(a story quest, suggested level 94\)/);
  assert.match(w.say('talk zofka'), /he said 'excuse me'\."$/);
  assert.match(w.say('talk jarek'), /I was supposed to be on watch, and I was drunk\."$/);
  w.ch.quests = { active: {}, done: doneAll('the-night-shift') };
  assert.match(w.say('talk zofka'), /who broke|What has somebody told that girl\?"[\s\S]*A Place at the Table: a story quest, suggested level 97/);
  assert.doesNotMatch(w.say('talk jarek'), /accept/);
  w.ch.quests = { active: {}, done: doneAll('the-night-shift', 'a-place-at-the-table') };
  assert.match(w.say('talk jarek'), /Will you set it up with her\?"[\s\S]*Everybody Home: a story quest, suggested level 99/);
});

test('both dailies, played through, and Anezka\'s warning', () => {
  const w = world();
  w.say('talk marta'); w.say('accept 1');
  w.ch.room = P('quiet-fields');
  assert.match(w.killOne(P('wrong-wolf')), /Wrong Wolves: done/);
  w.ch.room = P('doorway');
  assert.match(w.say('talk marta'), /she'll get one night[\s\S]*You are paid 6 silver moons\.[\s\S]*You gain 3900 experience\./);
  w.player.fight = null;
  w.ch.room = P('sick-house');
  assert.match(w.say('talk anezka'), /I'll kiss you[\s\S]*it's a coat that sings[\s\S]*Closing Time: a daily patrol, suggested level 96/);
  w.say('accept');
  w.ch.room = P('back-lane');
  assert.match(w.killOne(P('copied-drunk')), /Closing Time: done/);
  w.ch.room = P('sick-house');
  assert.match(w.say('talk anezka'), /Oh, that's lovely[\s\S]*You are paid 6 silver moons\.[\s\S]*You gain 4100 experience\./);
  assert.match(w.say('talk anezka'), /Don't go into the King's Hall by yourself[\s\S]*run out of bandages/);
});

// Each task step, every way. "kills" is how many the fight takes.
const WAYS = [
  ['the-night-shift', 0, 'mine-mouth', 'read board', /crossed out gently/, /"J\. Stanek" inked inside/, /a man coughing who isn't a copy/, 1],
  ['the-night-shift', 1, 'forge', 'read orders', /Coughing is permitted/, /Are you real\?/, /Is that allowed\?/, 1],
  ['the-night-shift', 2, 'inn', 'read notice', /On whose say-so\?/, /laugh in the right place/, /Oh, thank you/, 1],
  ['a-place-at-the-table', 0, 'temple', 'read order of service', /who died in the fire/, /About the city\?/, /We light one for my mother/, 1],
  ['a-place-at-the-table', 1, 'market', 'read letters', /It keeps her calm/, /He had a hood/, /harbor mud on them/, 1],
  ['a-place-at-the-table', 2, 'little-house', 'read rules', /The child may cry/, /in by the window/, /goes and stands outside/, 1],
  ['everybody-home', 1, 'herring-girl', 'read log', /Hauled ropes\. No fish\./, /"Sober\?" says the mate\. You say yes/, /in their socks/, 1],
  ['everybody-home', 2, 'guest-hall', 'read list', /They're used to being told/, /already dressed/, /goes after it, to argue/, 2],
  ['everybody-home', 3, 'stewards-house', 'read report', /Hessik leaves by the back/, /try the handle/, /whose coat he's wearing/, 1],
];
for (const [quest, step, room, read, study, sneak, pray, kills] of WAYS) {
  test(`${S.quests[quest].title}, ${room}: read, sneak, pray or fight`, () => {
    const at = (empty = true) => {
      const w = world({ level: 99, at: P(room), empty });
      w.ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} };
      return w;
    };
    const s = S.quests[quest].steps[step];
    assert.equal(s.room, P(room));
    const done = s.done || S.quests[quest].steps[step + 1].hint; // the family are still to talk to
    for (const [cmd, want] of [[read, study], ['sneak', sneak], ['pray', pray]]) {
      const w = at();
      assert.ok(w.say('look').includes('You could fight'), 'the hint shows');
      const out = w.say(cmd);
      assert.match(out, want, cmd);
      assert.ok(out.includes(done), `${cmd} finishes the step: ${out}`);
    }
    const w = at(false);
    let out = w.killOne(s.fight.monster);
    for (let n = 1; n < kills; n++) {
      assert.ok(!out.includes(done), `${n} of ${kills} is not enough`);
      out = w.killOne(s.fight.monster);
    }
    assert.ok(out.includes(s.fight.text));
    assert.ok(out.includes(done), 'the fight finishes it too');
  });
}

test('handing in The Night Shift: the pick, Matej home, one hammer, and the cap gone', () => {
  const w = world({ empty: true });
  assert.match(w.see(P('forge')), /Hammers ring on three sides of you/);
  assert.match(w.see(P('mine-mouth')), /A miner's cap hangs on a nail/);
  assert.doesNotMatch(w.say('look'), /Matej/);
  w.ch.quests = { active: { 'the-night-shift': { step: 3, n: 0 } }, done: {} };
  assert.match(w.say('talk marta'), /"Jan Stanek," he says[\s\S]*You are paid 42 gold towers\.\nYou receive Matej's lucky pick \(rare\)\.[\s\S]*You gain 24000 experience\./);
  w.say('wear pick');
  assert.equal(w.ch.equipment.trinket1.t, P('matejs-lucky-pick'));
  assert.match(w.say('look'), /shirts that finally need washing[\s\S]*telling it properly/);
  assert.match(w.say('talk matej'), /the one about the bishop/);
  assert.match(w.see(P('forge')), /One hammer is ringing, all by itself/);
  assert.match(w.see(P('mine-mouth')), /There's a nail inside, with nothing on it/);
  assert.match(w.see(P('inn')), /nobody has to stand on it now/);
});

test('handing in A Place at the Table: the shawl, the family in the Doorway, the empty house', () => {
  const w = world({ empty: true, level: 100 }); // (the shawl is item level 100)
  w.ch.quests = { active: { 'a-place-at-the-table': { step: 4, n: 0 } }, done: doneAll('the-night-shift') };
  assert.match(w.say('talk zofka'), /I knew it wasn't the cat[\s\S]*You are paid 43 gold towers\.\nYou receive Zofka's shawl \(rare\)\.[\s\S]*You gain 24700 experience\./);
  w.say('wear shawl');
  assert.equal(w.ch.equipment.back.t, P('zofkas-shawl'));
  assert.match(w.say('look'), /asleep on the trunk[\s\S]*Lenka Dvorak is here with Radek/);
  assert.match(w.say('look zofka'), /wearing what was in it/);
  assert.match(w.say('talk zofka'), /They've only just gone off/);
  assert.match(w.say('talk lenka'), /We're going home/);
  assert.match(w.see(P('little-house')), /The chairs have been pushed back/);
});

test('Everybody Home from start to finish: Anezka, the crew, the hall, Hessik, the Listener, and home', () => {
  const w = world({ empty: true, level: 100 });
  w.ch.quests = { active: {}, done: doneAll('the-night-shift', 'a-place-at-the-table') };
  const goTo = (room) => { w.ch.room = P(room); };
  goTo('listeners-room');
  assert.match(w.say('look'), /The Listener is here\. It fills most of the room\./);
  assert.match(w.say('look listener'), /like a seal without a head/);
  assert.match(w.say('talk listener'), /Hessik says the guests are happy/);
  goTo('doorway');
  w.say('talk jarek');
  assert.match(w.say('accept'), /Tell her there's room/);
  goTo('sick-house');
  assert.match(w.say('talk anezka'), /Room for all of them\?[\s\S]*before we reach the gate/);
  goTo('herring-girl'); w.say('read log');
  goTo('guest-hall'); w.say('sneak');
  goTo('stewards-house');
  assert.match(w.say('pray'), /the Listener has heard them going/);
  goTo('listeners-room');
  assert.match(w.say('talk listener'), /I can hear shoes[\s\S]*Jan Stanek died of it[\s\S]*I heard plates\. I made plates[\s\S]*I started the old wheel[\s\S]*"No," says a man behind you\. It's Jarek's mate[\s\S]*I don't think I wanted to hear it[\s\S]*Go back to Jarek Holub/);
  goTo('doorway');
  assert.doesNotMatch(w.say('look'), /Anezka/);
  assert.match(w.say('talk jarek'), /to drop in the sea[\s\S]*You are paid 44 gold towers\.\nYou receive the skipper's ring \(rare\)\.[\s\S]*You gain 25200 experience\./);
  w.say('wear ring');
  assert.equal(w.ch.equipment.finger1.t, P('skippers-ring'));
  // What changes afterward.
  assert.match(w.say('look'), /loading a sled with his crew[\s\S]*Anezka Kolar is here, asleep sitting up/);
  assert.match(w.say('talk jarek'), /I've got the late watch/);
  assert.match(w.say('talk anezka'), /I'm listening to that one's chest[\s\S]*Closing Time/);
  assert.match(w.say('accept'), /Shut it up, however you like/);
  assert.match(w.see(P('sick-house')), /nobody is lying on them/);
  assert.doesNotMatch(w.see(P('sick-house')), /Anezka/);
  goTo('sick-house');
  assert.doesNotMatch(w.say('talk anezka'), /Closing Time/, 'she is not in two places');
  assert.match(w.see(P('guest-hall')), /the door is open, and the beds are empty/);
  assert.match(w.see(P('herring-girl')), /nobody is hauling on them/);
  goTo('listeners-room');
  assert.match(w.say('talk listener'), /Sessarine still sings\. I've asked her to stop/);
  w.ch.room = POST;
  assert.match(w.say('look tessik'), /one key on the big ring/);
  // Tessik still lets you in, to go on hunting.
  w.say('travel door');
  assert.equal(w.ch.room, P('doorway'));
});

test('a lone player isn\'t attacked in the Guest Hall while on that step', () => {
  const w = world({ at: P('kings-hall'), level: 99 });
  w.ch.quests = { active: { 'everybody-home': { step: 2, n: 0 } }, done: {} };
  w.say('north');
  assert.equal(w.ch.room, P('guest-hall'));
  for (let i = 0; i < 5; i++) if (w.combat.tick) w.combat.tick();
  assert.equal(w.player.fight || null, null);
  assert.match(w.say('read list'), /The hall's empty/);
});

test('the checker catches a bad "movesTo" or "doneNothing"', () => {
  const { game } = world();
  const w = { rooms: game.rooms, monsters: game.combat.templates, items: game.inventory.templates };
  const person = { ...S.people.anezka };
  const bad = (change) => validate({ people: { ...S.people, anezka: { ...person, ...change } }, quests: S.quests }, w);
  assert.deepEqual(bad({}), []);
  assert.match(bad({ movesTo: { quest: 'everybody-home', room: 'last-door/nowhere' } }).join(), /"movesTo" needs a room and a quest/);
  assert.match(bad({ doneNothing: { quest: 'no-such', text: 'x' } }).join(), /"doneNothing" needs text/);
});

test('players are told how to get there', () => {
  const w = world({ at: 'west-square/west-square' });
  assert.match(w.say('help travel'), /Behind the Last Door\*?\*? \(levels 90 to 100\): "travel door" from Dockside/);
  assert.match(w.say('help commands'), /to what's behind the Last Door/);
  assert.equal(STORIES.filter((id) => S.quests[id].after).length, 2);
});
