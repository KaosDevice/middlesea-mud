// Step 9, the near tundra (approved by the user on 26 November 2026,
// design/near-tundra-draft.md): journeys ("travel"), the 15 rooms, the
// 9 monsters, Urza's two daily hunts, Kesh's story "The Stolen Post", and
// the enraged mastodon.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const S = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world({ level = 13, at = 'west-road/watchtower' } = {}) {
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
    dice.pcts.push(true, false, false); dice.ranges.push(30);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, player, ch, say, killOne, seen };
}

test('journeys: "travel tundra" from the watchtower, "travel city" back; look shows them', () => {
  const w = world();
  assert.match(w.say('look'), /From here you can travel: tundra\. \(Type "travel tundra"\.\)/);
  assert.match(w.say('travel'), /From here you can travel: tundra\./);
  assert.match(w.say('travel moon'), /You can't travel to "moon" from here\. You can travel: tundra\./);
  const out = w.say('travel tundra');
  assert.match(out, /You leave the road where it fades out and strike west[\s\S]*The Tundra's Edge/);
  assert.equal(w.ch.room, 'near-tundra/tundra-edge');
  assert.match(w.say('travel c'), /You walk east until the ground hardens[\s\S]*The Old Watchtower/, 'the start of a word is enough');
  assert.equal(w.ch.room, 'west-road/watchtower');
  w.ch.room = 'west-square/west-square';
  assert.match(w.say('travel tundra'), /There's nowhere to travel to from here\./);
});

test('journeys in area files: "to:" and a description are needed, and must lead somewhere', () => {
  const area = (j) => buildWorld({ 'x.txt': `area: x\nroom: a\nname: A\ndescription:\n  A.\n${j}\nroom: b\nname: B\ndescription:\n  B.` }, null);
  const ok = area('journey: far\nto: b\ndescription:\n  You go far.');
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.rooms['x/a'].journeys, [{ word: 'far', to: 'x/b', text: 'You go far.' }]);
  assert.match(area('journey: far\ndescription:\n  You go.').errors[0].msg, /needs a "to:"/);
  assert.match(area('journey: far\nto: nowhere\ndescription:\n  You go.').errors[0].msg, /goes to "nowhere", which doesn't exist/);
  assert.match(area('journey: far\nto: b').errors[0].msg, /needs a description of the trip/);
  assert.match(area('journey: far\nto: b\ndescription:\n  You go.\nlight: dim').errors[0].msg, /a journey comes last in its room/);
});

test('the map: 15 rooms, every way back; the menhir apart from the campsite, and empty', () => {
  const w = world();
  const rooms = Object.keys(w.game.rooms).filter((id) => id.startsWith('near-tundra/'));
  assert.equal(rooms.length, 15);
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
  for (const id of rooms) {
    for (const [dir, to] of Object.entries(w.game.rooms[id].exits)) assert.equal(w.game.rooms[to].exits[OPP[dir]], id, `${id} ${dir}`);
  }
  assert.equal(w.game.rooms['near-tundra/grey-stone'].menhir, true);
  assert.equal(w.game.rooms['near-tundra/winter-camp'].rest, 'campsite');
  assert.ok(!Object.values(w.game.rooms['near-tundra/winter-camp'].exits).includes('near-tundra/grey-stone'), 'not next door');
  assert.equal(w.game.combat.monstersIn('near-tundra/grey-stone').length, 0, 'nothing lives at the menhir');
});

test('the monsters: levels, kinds and habits as approved; hunters always alone', () => {
  const w = world();
  const T = w.game.combat.templates;
  const want = {
    'white-wolf': [10, 'ordinary'], 'great-burrower': [11, 'ordinary'], 'musk-ox': [12, 'ordinary'], 'cultist-scout': [12, 'ordinary'],
    'blood-cultist': [13, 'ordinary'], 'cult-priest': [13, 'ordinary'], 'frost-web-spider': [14, 'ordinary'], 'tundra-bear': [10, 'tough'], mastodon: [12, 'named'],
  };
  for (const [id, [level, kind]] of Object.entries(want)) {
    assert.equal(T[`near-tundra/${id}`].level, level, id);
    assert.equal(T[`near-tundra/${id}`].kind, kind, id);
  }
  assert.deepEqual(T['near-tundra/white-wolf'].weak, ['fire']);
  assert.deepEqual(T['near-tundra/frost-web-spider'].resists, ['frost']);
  for (const room of Object.keys(w.game.rooms).filter((id) => id.startsWith('near-tundra/'))) {
    const here = w.game.combat.monstersIn(room);
    if (here.some((m) => m.flags.includes('aggressive'))) assert.equal(here.length, 1, `a hunter is alone in ${room}`);
  }
  assert.ok(T['near-tundra/mastodon'].loot.some((l) => l.item === 'near-tundra/ivory-charm' && l.chance === 50));
});

// The user, 29 November 2026: "enraged mastodon should always attack".
test('the enraged mastodon attacks on sight; the beast wastes\' mastodon still waits', () => {
  const w = world({ at: 'near-tundra/bone-field' });
  assert.ok(w.game.combat.templates['near-tundra/mastodon'].flags.includes('aggressive'));
  assert.ok(!w.game.combat.templates['beast-wastes/mastodon'].flags.includes('aggressive'));
  assert.match(w.say('west'), /The enraged mastodon attacks you!/);
  assert.ok(w.game.combat.inFight(w.player));
});

test('Urza\'s hunts: offered in the city; Wolves on the Ridge played through', () => {
  const w = world({ level: 11, at: 'west-square/two-rivers-yard' });
  const offer = w.say('talk urza');
  assert.match(offer, /1\. Wolves on the Ridge \(a daily patrol, suggested level 11\)\n {2}2\. Hides for the Winter \(a daily patrol, suggested level 12\)/);
  w.say('accept 1');
  w.ch.room = 'near-tundra/wolf-ridge';
  w.killOne('near-tundra/white-wolf');
  w.ch.room = 'near-tundra/frozen-lake';
  assert.match(w.killOne('near-tundra/white-wolf'), /Wolves on the Ridge: done\. Go back to Urza Two-Rivers/);
  w.ch.room = 'west-square/two-rivers-yard';
  assert.match(w.say('talk urza'), /Two fewer\. The camp will sleep\."[\s\S]*You are paid 1 gold tower, 2 silver moons\.[\s\S]*You gain 400 experience\./);
});

test('Hides for the Winter: three hides, handed over at the end', () => {
  const w = world({ level: 12, at: 'west-square/two-rivers-yard' });
  w.say('talk urza');
  w.say('accept 2');
  for (let i = 0; i < 3; i++) w.ch.inventory.push({ t: 'near-tundra/musk-ox-hide' });
  assert.match(w.say('talk urza'), /Good hides\. Kesh will be pleased; so am I\."[\s\S]*You are paid 2 gold towers\./);
  assert.equal(w.ch.inventory.filter((i) => i.t === 'near-tundra/musk-ox-hide').length, 0);
});

test('The Stolen Post: the herder only during the quest; talk, then read; the rare charm', () => {
  const w = world({ level: 13, at: 'near-tundra/abandoned-camp' });
  assert.doesNotMatch(w.say('look'), /herder sits chained/, 'no herder before the quest');
  w.ch.room = 'near-tundra/winter-camp';
  assert.match(w.say('talk kesh'), /Our ancestor post\./);
  w.say('accept');
  w.ch.room = 'near-tundra/abandoned-camp';
  const look = w.say('look');
  assert.match(look, /A herder sits chained to a stake/);
  assert.match(look, /Daubed marks on the stones point west\./);
  assert.match(w.say('say Where did they take it?'), /They took it to the ruin, west, below the stones\.[\s\S]*\(They took it to the Serpent ruin\.\)/);
  w.ch.room = 'near-tundra/sunken-hall';
  assert.match(w.say('read rite'), /You read the rite aloud, backwards[\s\S]*You have the ancestor post[\s\S]*The Stolen Post: done/);
  w.ch.room = 'near-tundra/winter-camp';
  const out = w.say('talk kesh');
  assert.match(out, /Every family will hear of this[\s\S]*You are paid 6 gold towers\.\nYou receive the spirit-post charm \(rare\)\.[\s\S]*You gain 1200 experience\./);
  assert.match(w.say('examine spirit'), /While worn: \+2 Health\.[\s\S]*Item level 13, rare\./);
});

test('The Stolen Post, other ways: sneak, pray, or fight at each step', () => {
  const at = (step, room) => {
    const w = world({ level: 13, at: room });
    w.ch.quests = { active: { 'stolen-post': { step, n: 0 } }, done: {} };
    return w;
  };
  assert.match(at(0, 'near-tundra/abandoned-camp').say('sneak'), /You creep close enough to hear them/);
  assert.match(at(0, 'near-tundra/abandoned-camp').say('pray'), /a cold wind blows the fire's smoke west/);
  assert.match(at(0, 'near-tundra/abandoned-camp').say('read marks'), /the cult's road signs/);
  assert.match(at(0, 'near-tundra/abandoned-camp').killOne('near-tundra/blood-cultist'), /\(They took it to the Serpent ruin\.\)/);
  assert.match(at(1, 'near-tundra/sunken-hall').say('sneak'), /you lift the post off the altar/);
  assert.match(at(1, 'near-tundra/sunken-hall').say('pray'), /The blood on it dries and flakes away/);
  assert.match(at(1, 'near-tundra/sunken-hall').say('say I speak for the dead.'), /the post is only wood again/);
  assert.match(at(1, 'near-tundra/sunken-hall').killOne('near-tundra/cult-priest'), /The Stolen Post: done/);
});

test('the rewards are the approved numbers', () => {
  assert.deepEqual(S.quests['wolves-on-ridge'].reward, { coins: 120, xp: 400 });
  assert.deepEqual(S.quests['hides-for-winter'].reward, { coins: 200, xp: 450 });
  assert.deepEqual(S.quests['stolen-post'].reward, { coins: 600, xp: 1200, items: ['near-tundra/spirit-post-charm'] });
});
