// Step 9, the tribe lands, half B (approved by the user on 26 November
// 2026, design/archive/tribe-lands-draft.md): 20 rooms reached by "travel tribes"
// from the near tundra, four small camps, the 12 monsters (safe camps,
// harsh wilds), Brannoc's barter, and Elder Mirka Grey-Gull's and
// Hunt-leader Toruk Far-Spear's dailies and stories.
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
const TL = (id) => `tribe-lands/${id}`;
const CAMPS = ['fish-weir-camp', 'crossing-camp', 'antler-camp', 'sledge-camp'].map(TL);

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 25, at = TL('shoulder-pass') } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const killOne = (template) => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === template);
    assert.ok(m, `a ${template} in ${ch.room}`);
    if (!player.fight || !player.fight.foes.has(m)) made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false, false); dice.ranges.push(40);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, player, ch, say, killOne, seen };
}

test('the map: 20 rooms, every way back; "travel tribes" from the Tundra\'s Edge and "travel tundra" home', () => {
  const w = world({ at: 'near-tundra/tundra-edge' });
  const rooms = Object.keys(w.game.rooms).filter((id) => id.startsWith('tribe-lands/'));
  assert.equal(rooms.length, 20);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of rooms) {
    for (const [dir, to] of Object.entries(w.game.rooms[id].exits)) assert.equal(w.game.rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
  }
  assert.match(w.say('travel tribes'), /round the shoulder of the mountains[\s\S]*The Shoulder Pass/);
  assert.equal(w.ch.room, TL('shoulder-pass'));
  assert.match(w.say('travel tundra'), /The Tundra's Edge/);
  assert.equal(w.ch.room, 'near-tundra/tundra-edge');
});

test('one campsite and one menhir, three rooms apart; nothing lives at the menhir', () => {
  const w = world();
  const R = w.game.rooms;
  assert.equal(R[TL('crossing-camp')].rest, 'campsite');
  assert.equal(R[TL('weeping-stone')].menhir, true);
  assert.equal(Object.keys(R).filter((id) => id.startsWith('tribe-lands/') && R[id].menhir).length, 1);
  assert.equal(w.game.combat.monstersIn(TL('weeping-stone')).length, 0);
  // Shortest walk from the campsite to the menhir.
  const dist = { [TL('crossing-camp')]: 0 };
  const queue = [TL('crossing-camp')];
  while (queue.length) {
    const r = queue.shift();
    for (const to of Object.values(R[r].exits)) if (!(to in dist)) { dist[to] = dist[r] + 1; queue.push(to); }
  }
  assert.equal(dist[TL('weeping-stone')], 3);
});

test('the monsters: levels, kinds and habits as approved', () => {
  const w = world();
  const T = w.game.combat.templates;
  const want = {
    walrus: [20, 'ordinary'], 'great-elk': [21, 'ordinary'], 'frost-wolf': [22, 'ordinary'], 'frost-spider': [23, 'ordinary'],
    'cave-bear': [24, 'ordinary'], 'woolly-rhino': [25, 'ordinary'], 'old-mammoth': [22, 'tough'], 'cult-raider': [26, 'ordinary'],
    'cult-hunter': [27, 'ordinary'], bonecaller: [28, 'ordinary'], 'tundra-troll': [30, 'ordinary'], warlord: [26, 'named'],
  };
  assert.equal(Object.keys(T).filter((id) => id.startsWith('tribe-lands/')).length, 12);
  for (const [id, [level, kind]] of Object.entries(want)) {
    assert.equal(T[TL(id)].level, level, id);
    assert.equal(T[TL(id)].kind, kind, id);
  }
  const onSight = Object.keys(want).filter((id) => T[TL(id)].flags.includes('aggressive')).sort();
  assert.deepEqual(onSight, ['bonecaller', 'cave-bear', 'cult-hunter', 'frost-wolf']);
  assert.deepEqual(T[TL('frost-wolf')].resists, ['frost']);
  assert.deepEqual([T[TL('frost-spider')].weak, T[TL('frost-spider')].resists], [['fire'], ['frost']]);
  assert.deepEqual(T[TL('tundra-troll')].weak, ['fire']);
  assert.ok(T[TL('warlord')].loot.some((l) => l.item === TL('bone-maul') && l.chance === 50));
  assert.ok(T[TL('old-mammoth')].loot.some((l) => l.item === TL('mammoth-tusk') && l.chance === 100));
  const maul = w.game.inventory.templates[TL('bone-maul')];
  assert.deepEqual([maul.weapon, maul.quality, maul.level, maul.effect], ['maul', 'rare', 30, 'frost']);
});

test('safe camps, harsh wilds: hunters alone, and none in or next to a camp', () => {
  const w = world();
  const R = w.game.rooms;
  for (const room of Object.keys(R).filter((id) => id.startsWith('tribe-lands/'))) {
    const here = w.game.combat.monstersIn(room);
    if (here.some((m) => m.flags.includes('aggressive'))) {
      assert.equal(here.length, 1, `a hunter is alone in ${room}`);
      assert.ok(!CAMPS.includes(room), `${room} is not a camp`);
      for (const to of Object.values(R[room].exits)) assert.ok(!CAMPS.includes(to), `${room} is not next to ${to}`);
    }
  }
  for (const camp of CAMPS) assert.equal(w.game.combat.monstersIn(camp).length, 0, `nothing in ${camp}`);
});

test('the animals drop trade goods; Brannoc takes them in barter', () => {
  const w = world({ level: 25, at: TL('crossing-camp') });
  const items = w.game.inventory.templates;
  for (const id of ['walrus-tusk', 'elk-hide', 'frost-wolf-pelt', 'bear-hide', 'rhino-hide', 'mammoth-tusk']) assert.equal(items[TL(id)].trade, true, id);
  assert.equal(w.game.rooms[TL('crossing-camp')].shop.barter, true);
  const list = w.say('list');
  assert.match(list, /Brannoc Many-Knots sells:/);
  assert.match(list, /a healing remedy: 1 good/);
  assert.match(list, /a Hammerfall spear: 5 goods/);
  assert.doesNotMatch(list, /deep-forged/, 'level 30 items stay hidden at 25');
  assert.doesNotMatch(list, /breastplate|robe|sword/, 'no heavy or cloth armour, no swords');
  for (let i = 0; i < 3; i++) w.ch.inventory.push({ t: TL('elk-hide') });
  w.ch.inventory.push({ t: TL('walrus-tusk') }, { t: TL('mammoth-tusk') });
  assert.match(w.say('buy hammerfall mail shirt'), /You trade an elk hide, an elk hide, an elk hide, a walrus tusk and a mammoth tusk for a Hammerfall mail shirt\. You carry 0 goods now\./);
  assert.match(w.say('sell shirt'), /doesn't deal in coins/);
});

test('Mirka and Toruk each offer a daily and a story', () => {
  const w = world({ level: 28, at: TL('fish-weir-camp') });
  assert.match(w.say('look'), /Elder Mirka Grey-Gull sits by the fire/);
  assert.match(w.say('talk mirka'), /1\. Walrus on the Weir \(a daily patrol, suggested level 21\)\n {2}2\. The Silent Drum \(a story quest, suggested level 23\)/);
  w.ch.room = TL('antler-camp');
  assert.match(w.say('talk toruk'), /1\. The Hunters' Trail \(a daily patrol, suggested level 24\)\n {2}2\. The Burnt Camp \(a story quest, suggested level 28\)/);
});

test('Walrus on the Weir and The Hunters\' Trail, played through', () => {
  const w = world({ level: 24, at: TL('fish-weir-camp') });
  w.say('talk mirka');
  w.say('accept 1');
  w.ch.room = TL('shingle-beach');
  w.killOne(TL('walrus'));
  assert.match(w.killOne(TL('walrus')), /Walrus on the Weir: done/);
  w.ch.room = TL('fish-weir-camp');
  assert.match(w.say('talk mirka'), /The weir will hold another week[\s\S]*You are paid 1 gold tower\.[\s\S]*You gain 150 experience\./);

  w.ch.room = TL('antler-camp');
  w.say('talk toruk');
  w.say('accept 1');
  w.ch.room = TL('windward-slope');
  w.killOne(TL('frost-wolf'));
  w.ch.room = TL('bear-gorge');
  assert.match(w.killOne(TL('cave-bear')), /The Hunters' Trail: done/);
  w.ch.room = TL('antler-camp');
  assert.match(w.say('talk toruk'), /The young ones can hunt again[\s\S]*You are paid 1 gold tower, 5 silver moons\.[\s\S]*You gain 300 experience\./);
});

test('The Silent Drum: every way through the Whale Bones, then the amulet', () => {
  const at = (room) => {
    const w = world({ level: 23, at: room });
    w.ch.quests = { active: { 'silent-drum': { step: 0, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(TL('whale-bones')).say('read signs'), /spiders hate smoke[\s\S]*\(You have the spirit drum\./);
  assert.match(at(TL('whale-bones')).say('sneak'), /cut the drum free/);
  assert.match(at(TL('whale-bones')).say('pray'), /lift the drum free/);
  assert.match(at(TL('whale-bones')).killOne(TL('frost-spider')), /The Silent Drum: done/);
  const w = at(TL('fish-weir-camp'));
  w.ch.quests.active['silent-drum'].step = 1;
  const out = w.say('talk mirka');
  assert.match(out, /the ice in the north was singing louder this year[\s\S]*You are paid 11 gold towers\.\nYou receive Mirka's bone amulet \(rare\)\.[\s\S]*You gain 3500 experience\./);
});

test('The Burnt Camp: the hand-marks, then the Skull Ring; every way through, then the cloak', () => {
  const at = (step, room) => {
    const w = world({ level: 28, at: room });
    w.ch.quests = { active: { 'burnt-camp': { step, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(0, TL('burnt-camp')).say('read marks'), /an arrow to the Skull Ring[\s\S]*\(The cult's warlord is at the Skull Ring/);
  assert.match(at(0, TL('burnt-camp')).say('sneak'), /follow the hand-marks north/);
  assert.match(at(0, TL('burnt-camp')).say('pray'), /the red marks stand out plainly/);
  assert.match(at(0, TL('burnt-camp')).killOne(TL('cult-raider')), /warlord is at the Skull Ring/);
  assert.match(at(1, TL('skull-ring')).say('read stones'), /Zerech, lord of old bones\. You say the name backwards[\s\S]*\(The Skull Ring is broken\.\)/);
  assert.match(at(1, TL('skull-ring')).say('sneak'), /cut the skull poles/);
  assert.match(at(1, TL('skull-ring')).say('pray'), /The fire in the pit gutters out/);
  assert.match(at(1, TL('skull-ring')).killOne(TL('warlord')), /The Burnt Camp: done/);
  const w = at(2, TL('antler-camp'));
  const out = w.say('talk toruk');
  assert.match(out, /The camp can be sung over now[\s\S]*You are paid 14 gold towers\.\nYou receive Toruk's fur cloak \(rare\)\.[\s\S]*You gain 5100 experience\./);
});

test('the rewards are the approved numbers', () => {
  assert.deepEqual(S.quests['walrus-weir'].reward, { coins: 100, xp: 150 });
  assert.deepEqual(S.quests['hunters-trail'].reward, { coins: 150, xp: 300 });
  assert.deepEqual(S.quests['silent-drum'].reward, { coins: 1100, xp: 3500, items: ['tribe-lands/bone-amulet'] });
  assert.deepEqual(S.quests['burnt-camp'].reward, { coins: 1400, xp: 5100, items: ['tribe-lands/fur-cloak'] });
});

test('players are told about travel and barter (the user\'s pick: "All of them")', () => {
  const w = world({ at: 'near-tundra/tundra-edge' });
  const look = w.say('look');
  assert.match(look, /towards the tribes' own lands/);
  assert.match(look, /From here you can travel: city, tribes\. \(Type "travel city" or "travel tribes"\.\)/);
  const help = w.say('help commands');
  assert.match(help, /The journey is instant and free\. travel on its own lists the places from here\./);
  assert.match(help, /Journeys so far: the Old Watchtower .* to the near tundra; the near tundra's Tundra's Edge on to the tribe lands;/);
  assert.match(help, /Barter: some traders out in the regions \(Brannoc, in the tribe lands\) take trade goods, not coins\./);
  w.ch.room = 'near-tundra/winter-camp';
  w.ch.quests = { active: {}, done: { 'stolen-post': Date.now() } };
  assert.match(w.say('talk kesh'), /the tribes' own camps lie far to the west[\s\S]*Travel there from the Tundra's Edge, east of here\./);
});
