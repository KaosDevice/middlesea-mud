// Step 9, the old mines (approved by the user on 26 November 2026,
// design/archive/old-mines-draft.md): 20 rooms in three depths up Gate Lane, the
// 11 monsters, Bogdan Mardelve's and Engineer Radka Icebreak's dailies and
// stories, and how darkness meets them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const HUMAN = { ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'dwarvish' };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

// A dwarf (sees in the dark) unless told to be a human.
function world({ level = 20, at = 'old-mines/adit', human = false } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', human ? HUMAN : { ancestry: 'dwarf', spend: { ...EVEN } });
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

test('the map: 20 rooms in three depths, every way back, up Gate Lane; almost all dark', () => {
  const w = world({ at: 'west-square/gate-lane' });
  const rooms = Object.keys(w.game.rooms).filter((id) => id.startsWith('old-mines/'));
  assert.equal(rooms.length, 20);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of rooms) {
    for (const [dir, to] of Object.entries(w.game.rooms[id].exits)) assert.equal(w.game.rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
  }
  assert.match(w.say('north'), /The Old Adit/);
  const lit = rooms.filter((id) => w.game.rooms[id].light !== 'dark').sort();
  assert.deepEqual(lit, ['old-mines/adit', 'old-mines/miners-rest']);
  assert.equal(w.game.rooms['old-mines/miners-rest'].rest, 'campsite');
  assert.equal(w.game.rooms['old-mines/deep-stone'].menhir, true);
  assert.equal(w.game.combat.monstersIn('old-mines/deep-stone').length, 0, 'nothing lives at the menhir');
  assert.ok(!Object.values(w.game.rooms['old-mines/miners-rest'].exits).includes('old-mines/deep-stone'), 'apart');
  assert.equal(w.game.rooms['old-mines/shaft-head'].exits.down, 'old-mines/shaft-foot');
  assert.equal(w.game.rooms['old-mines/collapsed-gallery'].exits.down, 'old-mines/deep-landing');
});

test('the monsters: levels, kinds and habits as approved; hunters always alone; nothing hunts up top', () => {
  const w = world();
  const T = w.game.combat.templates;
  const want = {
    'tunnel-rat': [15, 'ordinary'], 'rock-grub': [16, 'ordinary'], 'cave-crawler': [17, 'ordinary'], 'gallery-stalker': [18, 'ordinary'],
    'fungus-shambler': [20, 'ordinary'], 'blind-eel': [21, 'ordinary'], 'deep-crawler': [22, 'ordinary'], 'beastman-scout': [23, 'ordinary'],
    'beastman-raider': [24, 'ordinary'], 'beastman-brute': [20, 'tough'], 'war-leader': [21, 'named'],
  };
  for (const [id, [level, kind]] of Object.entries(want)) {
    assert.equal(T[`old-mines/${id}`].level, level, id);
    assert.equal(T[`old-mines/${id}`].kind, kind, id);
  }
  for (const id of ['beastman-scout', 'beastman-raider', 'beastman-brute', 'war-leader', 'fungus-shambler']) assert.deepEqual(T[`old-mines/${id}`].weak, ['fire'], id);
  assert.deepEqual(T['old-mines/blind-eel'].resists, ['lightning']);
  for (const room of Object.keys(w.game.rooms).filter((id) => id.startsWith('old-mines/'))) {
    const here = w.game.combat.monstersIn(room);
    if (here.some((m) => m.flags.includes('aggressive'))) assert.equal(here.length, 1, `a hunter is alone in ${room}`);
  }
  for (const id of ['tunnel-rat', 'rock-grub', 'cave-crawler']) assert.ok(!T[`old-mines/${id}`].flags.includes('aggressive'), `${id} waits`);
  assert.ok(T['old-mines/war-leader'].loot.some((l) => l.item === 'old-mines/war-cleaver' && l.chance === 50));
  const cleaver = w.game.inventory.templates['old-mines/war-cleaver'];
  assert.deepEqual([cleaver.quality, cleaver.level, cleaver.effect], ['rare', 25, 'fire']);
});

test('Bogdan and Radka each offer two jobs at the adit', () => {
  const w = world({ level: 24 });
  assert.match(w.say('look'), /Bogdan Mardelve, foreman of the miners' guild[\s\S]*Engineer Radka Icebreak/);
  assert.match(w.say('talk bogdan'), /1\. Clear the Warrens \(a daily patrol, suggested level 16\)\n {2}2\. The Noises Below \(a story quest, suggested level 24\)/);
  assert.match(w.say('talk radka'), /1\. Old Charges \(a daily patrol, suggested level 19\)\n {2}2\. The Drowned Gallery \(a story quest, suggested level 20\)/);
});

test('Clear the Warrens, played through', () => {
  const w = world({ level: 16 });
  w.say('talk bogdan');
  w.say('accept 1');
  w.ch.room = 'old-mines/rat-warrens';
  for (let i = 0; i < 2; i++) w.killOne('old-mines/tunnel-rat');
  w.ch.room = 'old-mines/upper-gallery';
  w.killOne('old-mines/tunnel-rat');
  w.ch.room = 'old-mines/rat-warrens';
  assert.match(w.killOne('old-mines/tunnel-rat'), /Clear the Warrens: done/);
  w.ch.room = 'old-mines/adit';
  assert.match(w.say('talk bogdan'), /The props'll thank you[\s\S]*You are paid 1 gold tower, 5 silver moons\.[\s\S]*You gain 200 experience\./);
});

test('Old Charges: three charges lying in the middle galleries, handed over', () => {
  const w = world({ level: 19 });
  w.say('talk radka');
  w.say('accept 1');
  for (const room of ['long-gallery', 'fungus-gallery']) {
    w.ch.room = `old-mines/${room}`;
    assert.match(w.say('look'), /An old blasting charge lies on the ground\./);
    w.say('get charge');
  }
  w.ch.room = 'old-mines/collapsed-gallery';
  assert.match(w.say('get charge'), /Old Charges: done\. Go back to Engineer Radka Icebreak/);
  w.ch.room = 'old-mines/adit';
  assert.match(w.say('talk radka'), /Three fewer surprises\.[\s\S]*You are paid 1 gold tower, 5 silver moons\./);
  assert.equal(w.ch.inventory.filter((i) => i.t === 'old-mines/old-charge').length, 0);
});

test('The Drowned Gallery: read the plaque, then kick the pump; a human needs a light to read', () => {
  const h = world({ level: 20, human: true, at: 'old-mines/flooded-gallery' });
  h.ch.quests = { active: { 'drowned-gallery': { step: 0, n: 0 } }, done: {} };
  assert.match(h.say('read plaque'), /It's too dark to read anything\. You need a light\./);
  h.ch.inventory.push({ t: 'common/lantern' });
  assert.match(h.say('read plaque'), /the gate swings shut[\s\S]*\(The sluice is shut\.\)/);

  const w = world({ level: 20 });
  w.say('talk radka');
  w.say('accept 2');
  w.ch.room = 'old-mines/flooded-gallery';
  assert.match(w.say('look'), /The old sluice gate is jammed open/);
  assert.match(w.say('pray'), /heave the gate shut/);
  w.ch.room = 'old-mines/pump-room';
  for (const c of ['prime pump', 'light firebox', 'open valve']) w.say(c);
  assert.match(w.say('kick pump'), /kick it twice\.[\s\S]*The Drowned Gallery: done/);
  w.ch.room = 'old-mines/adit';
  const out = w.say('talk radka');
  assert.match(out, /Proper engineer's gloves\.[\s\S]*You are paid 9 gold towers\.\nYou receive the engineer's gloves \(rare\)\.[\s\S]*You gain 2700 experience\./);
});

test('The Noises Below: the claw marks, then the breach; every way through', () => {
  const at = (step, room) => {
    const w = world({ level: 24, at: room });
    w.ch.quests = { active: { 'noises-below': { step, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(0, 'old-mines/claw-gallery').say('read marks'), /beastman tally-cuts[\s\S]*\(They came from the east, towards the breach\.\)/);
  assert.match(at(0, 'old-mines/claw-gallery').say('sneak'), /follow fresh tracks east/);
  assert.match(at(0, 'old-mines/claw-gallery').say('pray'), /Grond and Krakatal/);
  assert.match(at(0, 'old-mines/claw-gallery').killOne('old-mines/beastman-scout'), /towards the breach/);
  assert.match(at(1, 'old-mines/breach').say('read map'), /never shored[\s\S]*\(The breach is closed\. For now\.\)/);
  assert.match(at(1, 'old-mines/breach').say('sneak'), /wedge Bogdan's blasting charge/);
  assert.match(at(1, 'old-mines/breach').say('pray'), /fire fills the tunnel mouth/);
  assert.match(at(1, 'old-mines/breach').killOne('old-mines/war-leader'), /The Noises Below: done/);

  const w = at(2, 'old-mines/adit');
  const out = w.say('talk bogdan');
  assert.match(out, /Beastmen\. Under the city\.[\s\S]*You are paid 12 gold towers\.\nYou receive Bogdan's foreman's ring \(rare\)\.[\s\S]*You gain 3800 experience\./);
});

test('the rewards are the approved numbers', () => {
  assert.deepEqual(S.quests['clear-warrens'].reward, { coins: 150, xp: 200 });
  assert.deepEqual(S.quests['old-charges'].reward, { coins: 150, xp: 350 });
  assert.deepEqual(S.quests['drowned-gallery'].reward, { coins: 900, xp: 2700, items: ['old-mines/engineers-gloves'] });
  assert.deepEqual(S.quests['noises-below'].reward, { coins: 1200, xp: 3800, items: ['old-mines/foremans-ring'] });
});
